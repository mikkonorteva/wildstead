// COMPLETE: a button that does the island one is on, there and then (Mikko 28.12.2026: "vois samalla laittaa adminille complete
// napin, jotta voi helpommin testata"). One is given what one would have been, and it ends as it does. In a fight it wins the
// fight. What a story remembers of HOW it went is not made up: that is only had by playing it.
//
// Kuukan does not tell a game who runs the space. So it is a word: `admin`, typed with the sea chart open (seachart.js). It
// is kept on one's own sheet, so it is there on one's telephone too; typed again it is out of the way till the next time.
//
//   const button = completeButton({ allowed(), land(), done(mark), fighting(), busy(), win(), finish(land) }) · button.frame()
export const ADMIN = 'admin';
export const givenFor = (l, { trials, riddles, code, parcel, lost, stories }) => (l.set === 'adventure' ? stories.find(a => a.id === l.id).gift
    : l.set === 'trial' ? trials[l.mark] : l.set === 'curious' ? riddles[l.id][1] : l.set === 'code' ? code[l.id][1] : l.set === 'story' ? lost
    : l.mark === 'pat.door' ? parcel : l.set === 'patience' ? {} : { coins: 60, things: { bandage: 2 } });   // (the other two of Patience: a moment later, puzzleview.js giftFrame · else a fight out in the open, main.js fightOver)

export function completeButton({ allowed, land, done, fighting, busy, win, finish }) {
    const b = Object.assign(document.createElement('button'), { type: 'button', id: 'complete' }); let was = '', at = false;
    b.style.cssText = 'position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:33;display:none;min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #d9b45a;background:rgba(12,10,20,.92);color:#ffe08a;font:700 14px/1.2 var(--read);cursor:pointer'; document.body.append(b);
    b.addEventListener('click', async (e) => { e.stopPropagation(); if (at) return; if (fighting()) { win(); return; } at = true; try { await finish(land()); } finally { at = false; } });
    return { frame() {
        const l = allowed() ? land() : null, says = !l || at || busy() ? '' : fighting() ? 'Win the fight' : l.mark && !done(l.mark) ? 'Complete' : '';
        if (says === was) return; was = says; b.style.display = says ? '' : 'none'; if (says) b.textContent = says;
    } };
}
