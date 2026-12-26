// The islands' own small JavaScript (isle/script.js): the same answers as the real one, and nothing got at that was not given.
import test from 'node:test';
import assert from 'node:assert/strict';
import { program, drain, say, Fault } from '../src/isle/script.js';

const ran = (text) => { const out = []; drain(program(text, { print: (...a) => { out.push(a.map(v => say(v)).join(' ')); } }).run()); return out; };
const real = (text) => { const out = []; new Function('print', text)((...a) => out.push(a.map(v => say(v)).join(' '))); return out; };
const SAME = [
    'let a = 1; a += 2; a **= 2; print(a, a % 4, -a ** 1 === -9, 7 / 2 | 0, 1 + 2 * 3 - 4, 2 ** 3 ** 2)'.replace('-a ** 1 === -9', '(-a) ** 1'),
    'let s = ""\nfor (let i = 0; i < 5; i++) { if (i === 1) continue; if (i > 3) break; s += i }\nprint(s)',
    'const f = (n) => n < 2 ? n : f(n - 1) + f(n - 2); print(f(12))',
    'function g(a, b = 2, ...c) { return [a, b, c] }\nprint(g(1), g(1, 3, 4, 5))',
    'let [x, , y = 9, ...z] = [1, 2, undefined, 4, 5]; const { p, q: { r } } = { p: 1, q: { r: 7 } }; print(x, y, z, p, r); [x, y] = [y, x]; print(x, y)',
    'print([5, 1, 10].sort(), [5, 1, 10].sort((a, b) => a - b), [1, 2, 3].map(n => n * 2).filter(n => n > 2).reduce((a, b) => a + b, 0))',
    'print("abc".split("").reverse().join(""), "a-b-c".split("-"), "Hey".toUpperCase().charCodeAt(0), String.fromCharCode(65, 66), `x${1 + 1}y${[1, 2].length}`)',
    'const m = new Map(); for (const c of "banana") m.set(c, (m.get(c) || 0) + 1); let best = ""; for (const [k, v] of m) if (v > (m.get(best) ?? 0)) best = k; print(best, m.get(best), new Set("banana").size)',
    'const fs = []; for (let i = 0; i < 3; i++) fs.push(() => i); print(fs.map(f => f()))',
    'let n = 0; while (true) { n++; if (n > 9) break }\ndo { n-- } while (n > 5)\nprint(n, n++ + ++n, n)',
    'const o = { a: 1, "b c": 2, ["d" + 1]: 3 }; o.e = 4; o["f"] = [5]; for (const k in o) print(k, o[k]); print(Object.keys(o).length, "a" in o, o.zz === undefined, o?.f?.[0], o.zz?.q)',
    'const count = {}; for (const c of ["a", "b", "a"]) count[c] = (count[c] ?? 0) + 1; print(Object.entries(count).sort((a, b) => b[1] - a[1])[0][0])',
    'print(typeof 1, typeof "", typeof zork, typeof print, typeof {}, 1 == "1", null == undefined, NaN === NaN, !0, ~5, 5 & 3, 5 ^ 1, 1 << 4)',
    'print(Array.from({ length: 4 }, (_, i) => i * i), Array.from("ab"), Math.max(...[3, 9, 2]), Math.floor(-1.5), parseInt("12px"), (3.14159).toFixed(2))',
    'let t = 0\nouter()\nfunction outer() { t = inner(4)\nfunction inner(k) { return k * 2 } }\nprint(t)',
    'const a = [1, 2, 3, 4]; a.splice(1, 2, 9); a.push(7); print(a, a.indexOf(9), a.at(-1), a.includes(3), a.slice(-2), [[1], [2, 3]].flat(), a.findIndex(v => v > 8), a.some(v => v > 8), a.every(v => v > 8))',
    'let u; u ??= 5; u ||= 6; u &&= 7; print(u, u > 5 && u < 9 ? "in" : "out", "b" > "a", "10" < 9)',
];
test('it gives the answers JavaScript gives', () => { for (const t of SAME) assert.deepEqual(ran(t), real(t), t); });
test('what is wrong is said in words, by its line', () => {
    const wrong = (text, line, re) => assert.throws(() => ran(text), (e) => { assert.ok(e instanceof Fault, String(e.stack)); assert.match(e.message, re); assert.equal(e.line, line, text + ' → ' + e.message); return true; });
    wrong('let a = 1\npritn(a)', 2, /pritn is not known here\. Did you mean print\?/); wrong('while (true) {}', 1, /never ends/); wrong('if (true) {\nprint(1)', 1, /never closed/);
    wrong('print(1\nprint(2)', 1, /should be a ,/); wrong('const a = 1\na = 2', 2, /const/); wrong('b = 2', 1, /made with let/); wrong('let s = "abc', 1, /never ended/);
    wrong('const f = () => f()\nf()', 1, /calling itself/); wrong('let s = "a"\nwhile (true) s += s', 2, /too long/); wrong('class A {}', 1, /Classes do not work/); wrong('print("a".match(/a/))', 1, /no match|Regular/);
    wrong('let a\nprint(a.b)', 2, /undefined/); wrong('print(1) }', 1, /too many/); wrong('if (a = ) 1', 1, /not expected/);
});
test('nothing typed gets at anything outside', () => {
    for (const t of ['print([].constructor)', 'print("".constructor("return 1")())', 'print((() => 1).constructor)', 'print(print.constructor)', 'print(window)', 'print(globalThis)', 'print([].__proto__)', 'print(Math.constructor)', 'print(eval)', 'print([].map.call)', 'print(Array.prototype)']) {
        let out; try { out = ran(t); } catch (e) { assert.ok(e instanceof Fault, t + ' ' + e); continue; }
        assert.deepEqual(out, ['undefined'], t);
    }
    const o = drain((function* () { const p = program('function f() { const o = { __proto__: 1, constructor: 2 }; o.__proto__ = { hit: 1 }; return o }', {}); yield* p.run(); return yield* p.call('f', []); })());
    assert.equal(Object.getPrototypeOf(o), null); assert.equal({}.hit, undefined);
});
test('it waits after what is seen, and says at which line', () => {
    const go = () => {}; go.acts = true; go.called = 'go'; const p = program('go()\n\nfor (const i of [1, 2]) go()', { go });
    assert.deepEqual([...p.run()], [{ line: 1, name: 'go' }, { line: 3, name: 'go' }, { line: 3, name: 'go' }]);
});
