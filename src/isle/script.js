// A small JavaScript of the islands' own: what one types into a terminal there (terminal.js) is read and carried out
// here, a step at a time — so that a loop that never ends can be stopped, a machine can be seen doing what each line
// says, and nothing typed gets at anything but what it is given. It is the real language, as far as it goes: let,
// const, functions and arrows, if, while, for, for…of, arrays, objects, strings and templates, Math, Map and Set. Not:
// classes, regular expressions, try, switch, promises — it says so, by the line. Rules only: no screen here.
//
//   const p = program(text, { name: fn, … })    text read; throws a Fault if it cannot be
//       the functions are the world's. One with .acts = true is something seen: after it the program waits (yields { line, name })
//   p.run()              a generator: the whole of it carried out
//   p.has(name) · p.call(name, args)   a function of its own, once run — a generator too, that returns what it returns
//   drain(gen)           → what it returns, all at once
//   Fault                an Error with .line: what is wrong, in words
export class Fault extends Error { constructor(message, line = null) { super(message); this.line = line; } }
const STEPS = 400000, LONG = 60000;   // how much one run may do; how long a string or a list may grow

// ---------- the words ----------
const KEY = new Set(['let', 'const', 'var', 'function', 'return', 'if', 'else', 'while', 'do', 'for', 'of', 'in', 'break', 'continue', 'true', 'false', 'null', 'undefined', 'typeof', 'new']);
const NOT_HERE = { class: 'Classes', switch: 'switch', try: 'try', throw: 'throw', async: 'async', await: 'await', import: 'import', export: 'export', this: 'this', delete: 'delete', yield: 'yield' };
const SIGNS = ['>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**', '<<', '>>', '{', '}', '(', ')', '[', ']', ';', ',', '<', '>', '+', '-', '*', '/', '%', '&', '|', '^', '!', '~', '?', ':', '=', '.'];
const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', 0: '\0' };
function words(text, line = 1) {
    const out = []; let i = 0, fresh = false;
    const put = (t, v, extra) => { out.push({ t, v, line, fresh, ...extra }); fresh = false; };
    const escape = () => { i++; const c = text[i++]; if (c === 'u' && /^[0-9a-fA-F]{4}/.test(text.slice(i))) { const h = text.slice(i, i + 4); i += 4; return String.fromCharCode(parseInt(h, 16)); } if (c === '\n') { line++; return ''; } return ESC[c] ?? c; };
    while (i < text.length) {
        const c = text[i];
        if (c === '\n') { line++; fresh = true; i++; continue; }
        if (/\s/.test(c)) { i++; continue; }
        if (c === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
        if (c === '/' && text[i + 1] === '*') { const e = text.indexOf('*/', i + 2); if (e < 0) throw new Fault('A comment that begins with /* is never ended with */.', line); for (; i < e + 2; i++) if (text[i] === '\n') { line++; fresh = true; } continue; }
        const num = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|(\d[\d_]*\.?\d*|\.\d+)([eE][+-]?\d+)?)/.exec(text.slice(i, i + 40));
        if (num && /[\d.]/.test(c) && num[0]) { i += num[0].length; put('num', Number(num[0].replace(/_/g, ''))); continue; }
        if (/[A-Za-z_$]/.test(c)) { let w = ''; while (i < text.length && /[\w$]/.test(text[i])) w += text[i++]; put(KEY.has(w) ? 'key' : 'name', w); continue; }
        if (c === '"' || c === "'") { const at = line; let s = ''; i++; for (;;) { if (i >= text.length || text[i] === '\n') throw new Fault(`A piece of text begins with ${c} and is never ended.`, at); if (text[i] === c) { i++; break; } if (text[i] === '\\') s += escape(); else s += text[i++]; } put('str', s); continue; }
        if (c === '`') {
            const at = line, parts = ['']; i++;
            for (;;) {
                if (i >= text.length) throw new Fault('A piece of text begins with ` and is never ended.', at);
                if (text[i] === '`') { i++; break; }
                if (text[i] === '\\') { parts[parts.length - 1] += escape(); continue; }
                if (text[i] === '$' && text[i + 1] === '{') { let deep = 1, e = i + 2; while (e < text.length && deep) { if (text[e] === '{') deep++; if (text[e] === '}') deep--; e++; } if (deep) throw new Fault('A ${ in the text is never closed with }.', line); parts.push({ text: text.slice(i + 2, e - 1), line }, ''); for (; i < e; i++) if (text[i] === '\n') line++; continue; }
                if (text[i] === '\n') line++;
                parts[parts.length - 1] += text[i++];
            }
            put('tpl', parts); continue;
        }
        const s = SIGNS.find(o => text.startsWith(o, i)); if (!s) throw new Fault(`This machine does not know the sign ${c}`, line);
        i += s.length; put('sign', s);
    }
    out.push({ t: 'end', v: 'the end', line, fresh: true });
    return out;
}

// ---------- read into a tree ----------
const POWER = { '??': 1, '||': 2, '&&': 3, '|': 4, '^': 5, '&': 6, '==': 7, '!=': 7, '===': 7, '!==': 7, '<': 8, '>': 8, '<=': 8, '>=': 8, in: 8, '<<': 9, '>>': 9, '>>>': 9, '+': 10, '-': 10, '*': 11, '/': 11, '%': 11, '**': 12 };
const SETS = new Set(['=', '+=', '-=', '*=', '/=', '%=', '**=', '<<=', '>>=', '>>>=', '&=', '|=', '^=', '&&=', '||=', '??=']);
function read(W) {
    let i = 0;
    const now = () => W[i], is = (v) => W[i].v === v && (W[i].t === 'sign' || W[i].t === 'key'), take = (v) => (is(v) ? W[i++] : null);
    const named = (t) => (t.t === 'end' ? 'the program ends' : t.t === 'str' || t.t === 'tpl' ? 'there is a piece of text' : `there is ${t.v}`);
    const want = (v, why = '') => take(v) ?? (() => { const t = now(), late = t.fresh && i ? W[i - 1].line : t.line; throw new Fault(`Here should be a ${v}${why}, and ${named(t)}.`, late); })();
    const ended = () => { if (take(';') || is('}') || now().t === 'end' || now().fresh) return; throw new Fault(`This line goes on where it should end: ${named(now())}.`, now().line); };
    const barred = () => { const t = now(); if (t.t === 'name' && Object.hasOwn(NOT_HERE, t.v)) throw new Fault(`${NOT_HERE[t.v]} does not work on this machine.`.replace('Classes does', 'Classes do'), t.line); };
    const name = () => { const t = now(); barred(); if (t.t !== 'name') throw new Fault(t.t === 'key' ? `${t.v} is a word of the language, and cannot be a name.` : `Here should be a name, and ${named(t)}.`, t.line); i++; return t.v; };
    const block = () => { const line = want('{').line, list = []; while (!is('}')) { if (now().t === 'end') throw new Fault('A { is never closed with }.', line); list.push(statement()); } i++; return { k: 'block', list, line }; };
    // what a value is taken apart into
    function pattern() {
        const line = now().line;
        if (take('[')) { const list = []; while (!is(']')) { if (take(',')) { list.push(null); continue; } const rest = !!take('...'); list.push({ to: withElse(), rest }); if (!is(']')) want(','); } i++; return { k: 'parr', list, line }; }
        if (take('{')) { const list = []; while (!is('}')) { const key = name(); let to = { k: 'name', v: key, line }; if (take(':')) to = pattern(); if (take('=')) to = { k: 'else', to, value: assign(), line }; list.push({ key, to }); if (!is('}')) want(','); } i++; return { k: 'pobj', list, line }; }
        return { k: 'name', v: name(), line };
    }
    const withElse = () => { const to = pattern(); return take('=') ? { k: 'else', to, value: assign(), line: to.line } : to; };
    const params = () => { want('('); const list = []; while (!is(')')) { const rest = !!take('...'); list.push({ to: withElse(), rest }); if (!is(')')) want(','); } i++; return list; };
    function declare() { const how = W[i++].v, line = W[i - 1].line, list = []; do { const to = pattern(); list.push({ to, value: take('=') ? assign() : null }); } while (take(',')); return { k: 'let', how, list, line }; }
    function statement() {
        const t = now(), line = t.line; barred();
        if (is('{')) return block();
        if (take(';')) return { k: 'block', list: [], line };
        if (t.t === 'key') switch (t.v) {
            case 'let': case 'const': case 'var': { const d = declare(); ended(); return d; }
            case 'function': if (W[i + 1].t === 'name') { i++; const v = name(), ps = params(); return { k: 'fun', v, fn: { k: 'fn', name: v, params: ps, body: block(), line }, line }; } break;
            case 'return': { i++; const value = is(';') || is('}') || now().fresh || now().t === 'end' ? null : expression(); ended(); return { k: 'return', value, line }; }
            case 'if': { i++; want('(', ' after if'); const test = expression(); want(')'); const then = statement(); return { k: 'if', test, then, other: take('else') ? statement() : null, line }; }
            case 'while': { i++; want('(', ' after while'); const test = expression(); want(')'); return { k: 'while', test, body: statement(), line }; }
            case 'do': { i++; const body = statement(); want('while'); want('('); const test = expression(); want(')'); take(';'); return { k: 'do', test, body, line }; }
            case 'break': case 'continue': i++; ended(); return { k: t.v, line };
            case 'for': {
                i++; want('(', ' after for'); let first = null;
                if (['let', 'const', 'var'].includes(now().v) && now().t === 'key') {
                    const from = i; i++; const to = pattern();
                    if (is('of') || is('in')) { const over = W[i++].v, list = expression(); want(')'); return { k: 'each', to, over, list, body: statement(), line }; }
                    i = from; first = declare();
                } else if (!is(';')) first = { k: 'do it', value: expression(), line };
                want(';'); const test = is(';') ? null : expression(); want(';'); const next = is(')') ? null : expression(); want(')');
                return { k: 'for', first, test, next, body: statement(), line };
            }
        }
        const value = expression(); ended(); return { k: 'do it', value, line };
    }
    const expression = () => { let e = assign(); while (is(',')) { const line = W[i++].line; e = { k: 'comma', a: e, b: assign(), line }; } return e; };
    const arrowAhead = () => { if (now().t === 'name') return W[i + 1].v === '=>' && W[i + 1].t === 'sign'; if (!is('(')) return false; let d = 0; for (let j = i; j < W.length; j++) { if (W[j].t !== 'sign') continue; if ('([{'.includes(W[j].v)) d++; else if (')]}'.includes(W[j].v) && !--d) return W[j + 1].v === '=>' && W[j + 1].t === 'sign'; } return false; };
    function assign() {
        const line = now().line;
        if (arrowAhead()) { const ps = is('(') ? params() : [{ to: { k: 'name', v: name(), line } }]; want('=>'); return { k: 'fn', name: '', params: ps, body: is('{') ? block() : { k: 'return', value: assign(), line: now().line }, line }; }
        const left = choice();
        if (now().t === 'sign' && SETS.has(now().v)) { const op = W[i++].v; return { k: 'set', op, to: op === '=' ? target(left) : place(left), value: assign(), line }; }
        return left;
    }
    const place = (e) => { if (e.k === 'name' || (e.k === 'member' && !e.maybe)) return e; throw new Fault('Only a name, or a place in a list, can be given a value. (To compare two things, use ===.)', e.line); };
    const target = (e) => e.k === 'arr' ? { k: 'parr', line: e.line, list: e.list.map(x => ({ to: target(x.value), rest: x.spread })) } : place(e);
    function choice() { const test = binary(0); if (!is('?')) return test; const line = W[i++].line, a = assign(); want(':', ' and what it is otherwise'); return { k: 'choice', test, a, b: assign(), line }; }
    function binary(least) {
        let left = unary();
        for (;;) { const t = now(), p = t.t === 'sign' || t.v === 'in' && t.t === 'key' ? POWER[t.v] : 0; if (!p || p <= least) return left; i++; left = { k: ['&&', '||', '??'].includes(t.v) ? 'logic' : 'bin', op: t.v, a: left, b: binary(t.v === '**' ? p - 1 : p), line: t.line }; }
    }
    function unary() {
        const t = now();
        for (const op of ['!', '-', '+', '~', 'typeof']) if (take(op)) return { k: 'un', op, a: unary(), line: t.line };
        for (const op of ['++', '--']) if (take(op)) return { k: 'step', by: op === '++' ? 1 : -1, first: true, to: place(unary()), line: t.line };
        const e = calls(primary());
        if ((is('++') || is('--')) && !now().fresh) return { k: 'step', by: W[i++].v === '++' ? 1 : -1, first: false, to: place(e), line: t.line };
        return e;
    }
    const args = () => { const list = []; while (!is(')')) { if (now().t === 'end') throw new Fault('A ( is never closed with ).', W[i - 1].line); const spread = !!take('...'); list.push({ value: assign(), spread }); if (!is(')')) want(',', ' or a )'); } i++; return list; };
    function calls(e) {
        for (;;) {
            const line = now().line;
            if (take('.')) { const t = now(); if (t.t !== 'name' && t.t !== 'key') throw new Fault(`After a dot there should be a name, and ${named(t)}.`, t.line); i++; e = { k: 'member', of: e, key: { k: 'val', v: t.v }, line: t.line }; }
            else if (take('?.')) { if (take('(')) e = { k: 'call', fn: e, args: args(), maybe: true, line }; else if (take('[')) { const key = expression(); want(']'); e = { k: 'member', of: e, key, maybe: true, line }; } else e = { k: 'member', of: e, key: { k: 'val', v: W[i++].v }, maybe: true, line }; }
            else if (is('[') ) { i++; const key = expression(); want(']'); e = { k: 'member', of: e, key, line }; }
            else if (take('(')) e = { k: 'call', fn: e, args: args(), line };
            else return e;
        }
    }
    function primary() {
        const t = now(), line = t.line; barred();
        if (t.t === 'num' || t.t === 'str') { i++; return { k: 'val', v: t.v, line }; }
        if (t.t === 'tpl') { i++; return { k: 'tpl', parts: t.v.map(p => { if (typeof p === 'string') return p; const r = read(words(p.text, p.line)); return r.only(); }), line }; }
        if (t.t === 'name') { i++; return { k: 'name', v: t.v, line }; }
        if (t.t === 'key') {
            const V = { true: true, false: false, null: null, undefined: undefined }; if (Object.hasOwn(V, t.v)) { i++; return { k: 'val', v: V[t.v], line }; }
            if (take('function')) { const v = now().t === 'name' ? name() : '', ps = params(); return { k: 'fn', name: v, params: ps, body: block(), line }; }
            if (take('new')) { const v = name(); return { k: 'new', v, args: take('(') ? args() : [], line }; }
        }
        if (take('(')) { const e = expression(); want(')'); return e.k === 'arr' ? { ...e } : e; }
        if (take('[')) { const list = []; while (!is(']')) { if (now().t === 'end') throw new Fault('A [ is never closed with ].', line); const spread = !!take('...'); list.push({ value: assign(), spread }); if (!is(']')) want(',', ' or a ]'); } i++; return { k: 'arr', list, line }; }
        if (take('{')) {
            const list = [];
            while (!is('}')) {
                if (take('...')) list.push({ spread: assign() });
                else { const k = now(); let key; if (take('[')) { key = assign(); want(']'); } else { if (!['name', 'key', 'str', 'num'].includes(k.t)) throw new Fault(`Here should be a name, and ${named(k)}.`, k.line); i++; key = { k: 'val', v: String(k.v) }; } list.push({ key, value: take(':') ? assign() : { k: 'name', v: k.v, line: k.line } }); }
                if (!is('}')) want(',', ' or a }');
            }
            i++; return { k: 'obj', list, line };
        }
        if (is('/')) throw new Fault('Regular expressions do not work on this machine. (split, includes and indexOf do.)', line);
        throw new Fault(t.t === 'end' ? 'The program ends in the middle of something.' : `${t.v} is not expected here.`, t.t === 'end' && i ? W[i - 1].line : line);
    }
    return { all() { const list = []; while (now().t !== 'end') { if (is('}')) throw new Fault('There is a } too many.', now().line); list.push(statement()); } return list; }, only() { const e = expression(); if (now().t !== 'end') throw new Fault('A ${…} should hold one value.', now().line); return e; } };
}

// ---------- what things can do ----------
const TEXT = new Set(['at', 'charAt', 'charCodeAt', 'codePointAt', 'concat', 'endsWith', 'includes', 'indexOf', 'lastIndexOf', 'padEnd', 'padStart', 'repeat', 'replace', 'replaceAll', 'slice', 'split', 'startsWith', 'substring', 'toLowerCase', 'toUpperCase', 'toString', 'trim', 'trimEnd', 'trimStart']);
const LIST = new Set(['at', 'concat', 'fill', 'flat', 'includes', 'indexOf', 'join', 'lastIndexOf', 'pop', 'push', 'reverse', 'shift', 'slice', 'splice', 'toReversed', 'unshift', 'toString']);
const EACH = new Set(['every', 'filter', 'find', 'findIndex', 'findLast', 'findLastIndex', 'flatMap', 'forEach', 'map', 'reduce', 'reduceRight', 'some', 'sort', 'toSorted']);   // (these are given a function)
const KEPT = new Set(['add', 'clear', 'delete', 'get', 'has', 'set']), NUMBER = new Set(['toFixed', 'toString']);
const MATHS = ['abs', 'ceil', 'floor', 'round', 'trunc', 'sign', 'min', 'max', 'sqrt', 'cbrt', 'hypot', 'pow', 'sin', 'cos', 'tan', 'atan2', 'atan', 'log', 'log2', 'log10', 'exp', 'random'];
const plain = (fn) => ({ native: fn });
const words2 = (v) => typeof v === 'string' ? v : say(v);
// A value as it is written, for being read.
export function say(v, deep = 0) {
    if (typeof v === 'string') return deep ? `'${v}'` : v;
    if (Array.isArray(v)) return deep > 3 ? '[…]' : `[${v.slice(0, 60).map(x => say(x, deep + 1)).join(', ')}${v.length > 60 ? ', …' : ''}]`;
    if (v instanceof Map) return `Map(${v.size})`; if (v instanceof Set) return `Set {${[...v].slice(0, 60).map(x => say(x, deep + 1)).join(', ')}}`;
    if (v && (v.fn || v.native)) return 'a function';
    if (v && typeof v === 'object') return deep > 3 ? '{…}' : `{${Object.entries(v).slice(0, 40).map(([k, x]) => `${k}: ${say(x, deep + 1)}`).join(', ')}}`;
    return String(v);
}
function far(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }

const BREAK = { stop: 'break' }, NEXT = { stop: 'continue' };
export function program(text, world = {}) {
    const tree = read(words(text)).all(); let steps = 0, line = 1;
    const bare = () => Object.create(null);
    const fault = (m, at = line) => { throw new Fault(m, at); };
    const grown = (v) => { if ((typeof v === 'string' || Array.isArray(v)) && v.length > LONG) fault('That has grown too long for this machine.'); return v; };
    const tick = (n) => { if (n.line) line = n.line; if (++steps > STEPS) fault('This has gone on for a very long time. Is there a loop that never ends?'); };
    const scope = (up) => ({ up, vars: new Map() });
    const whose = (s, n) => { for (let o = s; o; o = o.up) if (o.vars.has(n)) return o; return null; };
    const known = (s) => { const out = []; for (let o = s; o; o = o.up) out.push(...o.vars.keys()); return out; };
    const lost = (s, n) => { const near = known(s).map(k => [far(n.toLowerCase(), k.toLowerCase()), k]).sort((a, b) => a[0] - b[0])[0]; fault(`${n} is not known here.${near && near[0] <= Math.max(1, n.length / 2.5) ? ` Did you mean ${near[1]}?` : ''}`); };
    const look = (s, n) => { const o = whose(s, n); if (!o) lost(s, n); return o.vars.get(n).v; };
    const put = (s, n, v) => { const o = whose(s, n); if (!o) fault(`${n} is not known here. A new name is made with let: let ${n} = …`); const b = o.vars.get(n); if (b.how === 'const') fault(`${n} was made with const, and cannot be changed. (let can.)`); b.v = v; return v; };
    const make = (s, n, v, how) => { if (s.vars.has(n) && how !== 'var') fault(`There already is a ${n} here.`); s.vars.set(n, { v, how }); };

    const top = scope(null);
    const give = (n, v) => top.vars.set(n, { v, how: 'const' });
    for (const [n, fn] of Object.entries(world)) give(n, plain(fn));
    const maths = bare(); for (const m of MATHS) maths[m] = plain(Math[m]); maths.PI = Math.PI; give('Math', maths);
    give('String', Object.assign(plain(v => words2(v)), { kids: { fromCharCode: plain((...a) => String.fromCharCode(...a)) } })); give('Number', Object.assign(plain(v => Number(typeof v === 'object' ? NaN : v)), { kids: { isInteger: plain(Number.isInteger), parseInt: plain((a, b) => parseInt(a, b)), parseFloat: plain(a => parseFloat(a)) } }));
    give('Boolean', plain(v => !!v)); give('parseInt', plain((a, b) => parseInt(a, b))); give('parseFloat', plain(a => parseFloat(a))); give('isNaN', plain(v => Number.isNaN(Number(v)))); give('Infinity', Infinity); give('NaN', NaN);
    give('Array', Object.assign(plain((n) => grown(n > LONG ? fault('That is too long a list for this machine.') : new Array(n ?? 0).fill(undefined))), { kids: { isArray: plain(Array.isArray), of: plain((...a) => a), from: { from: true } } }));
    give('Object', { native: () => bare(), kids: { keys: plain(o => Object.keys(o ?? {})), values: plain(o => Object.values(o ?? {})), entries: plain(o => Object.entries(o ?? {})) } });
    give('JSON', Object.assign(bare(), { stringify: plain(v => say(v, 1)) }));
    if (world.print) give('console', Object.assign(bare(), { log: plain(world.print) }));

    const isFn = (v) => !!v && typeof v === 'object' && (v.fn || v.native || v.from || v.bound) && !Array.isArray(v);
    const items = (v, what = 'gone through') => { if (typeof v === 'string' || Array.isArray(v) || v instanceof Map || v instanceof Set) return [...v]; return fault(`${say(v, 1)} is not a list, and cannot be ${what}.`); };
    function* bind(p, v, s, how) {
        if (p.k === 'else') { if (v === undefined) v = yield* ev(p.value, s); p = p.to; }
        if (p.k === 'name') { if (how) make(s, p.v, v, how); else put(s, p.v, v); return; }
        if (p.k === 'member') { yield* store(p, v, s); return; }
        if (p.k === 'parr') { const list = items(v, 'taken apart'); for (const [i, q] of p.list.entries()) if (q) yield* bind(q.to, q.rest ? list.slice(i) : list[i], s, how); return; }
        if (v === null || v === undefined) fault(`${v} cannot be taken apart.`);
        for (const { key, to } of p.list) yield* bind(to, member(v, key), s, how);
    }
    // what is at a place in something
    function member(o, k) {
        if (o === null || o === undefined) fault(`This is ${o}, and has no ${typeof k === 'number' ? `place ${k}` : say(k)}.`);
        if (typeof o === 'string' || Array.isArray(o)) {
            if (k === 'length') return o.length;
            if (typeof k === 'number' || /^\d+$/.test(k)) return o[k];
            if (typeof o === 'string' ? TEXT.has(k) : LIST.has(k) || EACH.has(k)) return { bound: o, name: k };
            return fault(`${typeof o === 'string' ? 'A piece of text' : 'A list'} has no ${say(k)} on this machine.`);
        }
        if (o instanceof Map || o instanceof Set) { if (k === 'size') return o.size; if (KEPT.has(k)) return { bound: o, name: k }; if (['keys', 'values', 'entries'].includes(k)) return plain(() => [...o[k]()]); return fault(`There is no ${say(k)} on this machine.`); }
        if (typeof o === 'number') return NUMBER.has(k) ? { bound: o, name: k } : fault(`A number has no ${say(k)}.`);
        if (isFn(o)) return o.kids && Object.hasOwn(o.kids, k) ? o.kids[k] : fault(`There is no ${say(k)} on this machine.`);
        return typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : undefined;
    }
    function* store(p, v, s) {
        const o = yield* ev(p.of, s), k = yield* ev(p.key, s);
        if (Array.isArray(o)) { if (k === 'length') { o.length = Math.min(o.length, Math.max(0, v | 0)); return v; } if (!Number.isInteger(Number(k)) || k < 0) fault(`A list has no place ${say(k, 1)}.`); if (k > LONG) fault('That has grown too long for this machine.'); o[k] = v; return v; }
        if (typeof o === 'string') fault('A piece of text cannot be changed; a new one can be made of it.');
        if (o === null || typeof o !== 'object' || isFn(o) || o === maths || o instanceof Map || o instanceof Set) fault(`${say(o, 1)} cannot be written into.`);
        o[k] = v; return v;
    }
    function* sorted(list, by) {   // (a merge: the order of equals is kept)
        if (list.length < 2) return list;
        const m = list.length >> 1, a = yield* sorted(list.slice(0, m), by), b = yield* sorted(list.slice(m), by), out = [];
        while (a.length && b.length) { let c; if (by) c = Number(yield* call(by, [b[0], a[0]])); else { const x = words2(b[0]), y = words2(a[0]); c = x < y ? -1 : 0; } out.push(c < 0 ? b.shift() : a.shift()); }
        return [...out, ...a, ...b];
    }
    function* each(o, name, [f, first, ...more], given) {
        if (name === 'sort' || name === 'toSorted') { if (f !== undefined && !isFn(f)) fault('sort should be given a function, or nothing.'); const r = yield* sorted([...o], f); if (name === 'sort') { r.forEach((v, i) => { o[i] = v; }); return o; } return r; }
        if (!isFn(f)) fault(`${name} should be given a function.`);
        const n = o.length;
        if (name.startsWith('reduce')) { const back = name === 'reduceRight', order = o.map((_, i) => (back ? n - 1 - i : i)); let r = first, from = 0; if (given < 2) { if (!n) fault('reduce of an empty list needs something to begin with.'); r = o[order[0]]; from = 1; } for (const i of order.slice(from)) r = yield* call(f, [r, o[i], i, o]); return r; }
        const out = [], last = name.startsWith('findLast');
        for (let j = 0; j < n; j++) {
            const i = last ? n - 1 - j : j, r = yield* call(f, [o[i], i, o]);
            if (name === 'map') out.push(r); else if (name === 'flatMap') { if (Array.isArray(r)) out.push(...r); else out.push(r); grown(out); } else if (name === 'filter' && r) out.push(o[i]);
            else if (name === 'some' && r) return true; else if (name === 'every' && !r) return false; else if ((name === 'find' || name === 'findLast') && r) return o[i]; else if ((name === 'findIndex' || name === 'findLastIndex') && r) return i;
        }
        return { map: out, flatMap: out, filter: out, some: false, every: true, findIndex: -1, findLastIndex: -1 }[name];
    }
    let depth = 0;
    function* call(f, args) {
        if (++steps > STEPS) fault('This has gone on for a very long time. Is there a loop that never ends?');
        if (!isFn(f)) fault(`${say(f, 1)} is not a function, and cannot be called.`);
        if (f.from) { const [v, by] = args, list = v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Map) && !(v instanceof Set) ? Array.from({ length: Math.min(LONG, v.length ?? 0) }) : items(v); return by ? yield* each(list, 'map', [by], 1) : list; }
        if (f.bound !== undefined) {
            const { bound: o, name } = f;
            if (Array.isArray(o) && EACH.has(name)) return yield* each(o, name, args, args.length);
            if ((name === 'repeat' && o.length * args[0] > LONG) || (/^pad/.test(name) && args[0] > LONG)) fault('That has grown too long for this machine.');
            if (typeof o === 'string' && args.some(isFn)) fault(`${name} cannot be given a function on this machine.`);
            if (name === 'join' || (Array.isArray(o) && name === 'toString')) return grown(o.map(v => (v === null || v === undefined ? '' : words2(v))).join(name === 'join' && args.length ? words2(args[0]) : ','));
            if (name === 'replaceAll' && !args[0]) fault('replaceAll should be told what to look for.');
            const r = o[name](...args); if (Array.isArray(o)) grown(o); return grown(r);
        }
        if (f.native) { const at = line; try { const r = f.native(...args); if (f.native.acts) yield { line: at, name: f.native.called }; return r; } catch (e) { if (e instanceof Fault) { e.line ??= at; throw e; } throw new Fault('The machine could not do that.', at); } }
        if (++depth > 400) { depth = 0; fault(`${f.fn.name || 'A function'} keeps calling itself without end.`); }
        const s = scope(f.s); for (const [i, p] of f.fn.params.entries()) yield* bind(p.to, p.rest ? args.slice(i) : args[i], s, 'let');
        const back = line, r = yield* st(f.fn.body, s); depth--; line = back;
        return r && r.stop === 'return' ? r.v : undefined;
    }
    const number = (v) => (typeof v === 'object' && v !== null ? NaN : Number(v));
    function bin(op, a, b) {
        switch (op) {
            case '+': if (typeof a === 'string' || typeof b === 'string' || (a && typeof a === 'object') || (b && typeof b === 'object')) return grown((Array.isArray(a) ? a.join() : words2(a)) + (Array.isArray(b) ? b.join() : words2(b))); return Number(a) + Number(b);
            case '===': return a === b; case '!==': return a !== b;
            case '==': return a === b || (typeof a !== 'object' && typeof b !== 'object' ? a == b : (a ?? null) === (b ?? null)); case '!=': return !bin('==', a, b);
            case '<': case '>': case '<=': case '>=': { if (typeof a !== 'string' || typeof b !== 'string') { a = number(a); b = number(b); } return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b; }
            case 'in': return Array.isArray(b) ? a in b && Number.isInteger(Number(a)) : !!b && typeof b === 'object' && Object.hasOwn(b, a);
        }
        const x = number(a), y = number(b);
        return { '-': x - y, '*': x * y, '/': x / y, '%': x % y, '**': x ** y, '&': x & y, '|': x | y, '^': x ^ y, '<<': x << y, '>>': x >> y, '>>>': x >>> y }[op];
    }
    const args = function* (list, s) { const out = []; for (const a of list) { const v = yield* ev(a.value, s); if (a.spread) out.push(...items(v, 'spread out')); else out.push(v); } return grown(out); };
    function* ev(n, s) {
        tick(n);
        switch (n.k) {
            case 'val': return n.v;
            case 'name': return look(s, n.v);
            case 'tpl': { let out = ''; for (const p of n.parts) out += typeof p === 'string' ? p : words2(yield* ev(p, s)); return grown(out); }
            case 'arr': return yield* args(n.list, s);
            case 'obj': { const o = bare(); for (const e of n.list) { if (e.spread) Object.assign(o, yield* ev(e.spread, s)); else { const k = yield* ev(e.key, s); o[k] = yield* ev(e.value, s); } } return o; }
            case 'fn': return { fn: n, s };
            case 'new': { const a = yield* args(n.args, s); if (n.v === 'Map') return new Map(a[0] ? items(a[0]) : []); if (n.v === 'Set') return new Set(a[0] ? items(a[0]) : []); if (n.v === 'Array') return yield* call(look(top, 'Array'), a); return fault(`new ${n.v} does not work on this machine.`); }
            case 'member': { const o = yield* ev(n.of, s); if (n.maybe && (o === null || o === undefined)) return undefined; const k = yield* ev(n.key, s); line = n.line ?? line; return member(o, k); }
            case 'call': {
                const f = yield* ev(n.fn, s); if (n.maybe && (f === null || f === undefined)) return undefined;
                const a = yield* args(n.args, s); line = n.line; if (!isFn(f)) fault(`${n.fn.k === 'name' ? n.fn.v : n.fn.k === 'member' && n.fn.key.k === 'val' ? n.fn.key.v : 'This'} is not a function, and cannot be called.`);
                return yield* call(f, a);
            }
            case 'comma': yield* ev(n.a, s); return yield* ev(n.b, s);
            case 'choice': return (yield* ev(n.test, s)) ? yield* ev(n.a, s) : yield* ev(n.b, s);
            case 'logic': { const a = yield* ev(n.a, s); if (n.op === '&&' ? !a : n.op === '||' ? a : a !== null && a !== undefined) return a; return yield* ev(n.b, s); }
            case 'bin': { const a = yield* ev(n.a, s), b = yield* ev(n.b, s); return bin(n.op, a, b); }
            case 'un': { if (n.op === 'typeof') { if (n.a.k === 'name' && !whose(s, n.a.v)) return 'undefined'; const v = yield* ev(n.a, s); return isFn(v) ? 'function' : typeof v; } const v = yield* ev(n.a, s); return n.op === '!' ? !v : n.op === '-' ? -number(v) : n.op === '+' ? number(v) : ~number(v); }
            case 'step': { const was = number(yield* ev(n.to, s)); if (n.to.k === 'name') put(s, n.to.v, was + n.by); else yield* store(n.to, was + n.by, s); return n.first ? was + n.by : was; }
            case 'set': {
                if (n.op === '=') { const v = yield* ev(n.value, s); yield* bind(n.to, v, s, null); return v; }
                const was = yield* ev(n.to, s), op = n.op.slice(0, -1);
                if (op === '&&' && !was || op === '||' && was || op === '??' && was !== null && was !== undefined) return was;
                const with_ = yield* ev(n.value, s), v = ['&&', '||', '??'].includes(op) ? with_ : bin(op, was, with_);
                if (n.to.k === 'name') put(s, n.to.v, v); else yield* store(n.to, v, s); return v;
            }
        }
        return fault('This machine does not understand this line.');
    }
    const hoist = (list, s) => { for (const n of list) if (n.k === 'fun') make(s, n.v, { fn: n.fn, s }, 'let'); };
    function* st(n, s) {
        tick(n);
        switch (n.k) {
            case 'block': { const t = scope(s); hoist(n.list, t); for (const x of n.list) { const r = yield* st(x, t); if (r) return r; } return null; }
            case 'let': for (const d of n.list) { const v = d.value ? yield* ev(d.value, s) : undefined; if (isFn(v) && v.fn && !v.fn.name && d.to.k === 'name') v.fn.name = d.to.v; yield* bind(d.to, v, s, n.how); } return null;
            case 'fun': return null;
            case 'do it': yield* ev(n.value, s); return null;
            case 'return': return { stop: 'return', v: n.value ? yield* ev(n.value, s) : undefined };
            case 'if': if (yield* ev(n.test, s)) return yield* st(n.then, scope(s)); return n.other ? yield* st(n.other, scope(s)) : null;
            case 'while': while (yield* ev(n.test, s)) { const r = yield* st(n.body, scope(s)); if (r === BREAK) break; if (r && r !== NEXT) return r; tick(n); } return null;
            case 'do': do { const r = yield* st(n.body, scope(s)); if (r === BREAK) break; if (r && r !== NEXT) return r; tick(n); } while (yield* ev(n.test, s)); return null;
            case 'for': {
                let t = scope(s); if (n.first) yield* st(n.first, t);
                while (!n.test || (yield* ev(n.test, t))) { const r = yield* st(n.body, scope(t)); if (r === BREAK) break; if (r && r !== NEXT) return r; const u = scope(s); for (const [k, b] of t.vars) u.vars.set(k, { ...b }); t = u; if (n.next) yield* ev(n.next, t); tick(n); }   // (each time round has its own)
                return null;
            }
            case 'each': { const v = yield* ev(n.list, s); for (const x of n.over === 'in' ? Object.keys(v ?? {}) : items(v)) { const t = scope(s); yield* bind(n.to, x, t, 'let'); const r = yield* st(n.body, t); if (r === BREAK) break; if (r && r !== NEXT) return r; tick(n); } return null; }
            case 'break': return BREAK;
            case 'continue': return NEXT;
        }
        return fault('This machine does not understand this line.');
    }
    const own = scope(top);
    return {
        *run() { hoist(tree, own); for (const n of tree) { const r = yield* st(n, own); if (r) { if (r.stop !== 'return') fault(`${r.stop} only works inside a loop.`); return; } } },
        has: (n) => !!own.vars.get(n) && isFn(own.vars.get(n).v),
        *call(n, list) { steps = 0; depth = 0; return yield* call(look(own, n), list); },
    };
}
export function drain(gen) { let r; do r = gen.next(); while (!r.done); return r.value; }
