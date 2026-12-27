// THE UNDERSTUDY: somebody in one's own clothes, on every adventure island, who goes on if one gives up — and who, asked,
// says what they would do next (Mikko 27.12.2026: "Seikkailuihin vaan lisää erikoisuutta"). It is how a story is helped
// along without a menu for it. `hints`: [[is it still to do, what they say], …], in the order things are best done; the
// first that is still to do is said. `parts`: three of the island's own refusals, which are one's lines.
//   people: { double: understudy({ at: [x, z], yaw, hints, parts }) }        look: 'me' — as one looks oneself
export const hintNow = (hints, s) => (hints.find(([todo]) => todo(s)) ?? hints[hints.length - 1])[1];
export function understudy({ at, yaw = 0, hints, parts }) {
    return {
        name: 'my understudy', at, yaw, voice: { hz: 262, rate: 32 }, color: '#d8c4ff', look: 'me',
        seen: 'The same clothes, the same hands, the same way of standing about. It is a very good likeness. The posture is better.',
        declines: 'I have one. I have one of everything you have. Mine are made of cardboard.',
        talk: {
            hello: (s) => (s.metDouble ? 'double: Are you giving up? No? I only ask.' : [{ metDouble: true }, 'double: Take no notice of me. I am only your understudy.', 'double: If you should give up, I go on. I know all of it by heart.']),
            lines: [
                ['hint', 'What would you do now, if you were me?', (s) => [`double: ${hintNow(hints, s)}`]],
                ['long', 'How long have you been following me?', ['double: Following! I was here before you. I am always on the boat before yours.', 'That is why the seat was warm.']],
                ['part', 'Say one of my lines, then.', [`double: “${parts[0]}”`, 'I do not talk like that.', `double: “${parts[1]}”`, 'I shall have to think about how I talk.']],
                ['up', 'I give up.', ['My understudy straightens the coat, steps forward, and takes a deep breath.', `double: “${parts[2]}”`, 'We wait. Nothing happens.', 'double: Is it always like this?', 'Mostly.', 'double: I think you had better do it.']],
            ],
            leave: 'Stay where you are.',
            bye: 'double: That is what it says in my part, too.',
        },
    };
}
