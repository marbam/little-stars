// Missing number: a number track like 1 2 _ 4 5. Which number is hiding? Follows Find the number.
// Rounds 1–2: 1 to 5. Rounds 3–4: five numbers from somewhere between 1 and 10. Round 5: in the teens (11 to 20).
// After the right answer the track is counted aloud, lighting up each number.
(function () {
    const { el, randInt, capitalise } = LS.ui;
    const { choiceRow } = LS.bigsteps;

    const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
        'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

    // Each round: [lowest first number, highest first number]. The track is always five numbers long.
    const ROUNDS = [[1, 1], [1, 1], [2, 6], [3, 6], [11, 16]];

    LS.registerGame({
        id: 'missingnumber',
        title: 'Missing number',
        icon: '🔢',
        colour: '#06a77d',
        stars: 5,
        start(stage, api) {
            let round = 0;
            let lastGap = null;

            function next() {
                const [lo, hi] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                const first = randInt(lo, hi);
                const track = Array.from({ length: 5 }, (_, i) => first + i);
                let gap;
                // Never the first number in the early rounds: counting up to the gap is the point.
                do { gap = track[randInt(round <= 2 ? 1 : 0, 4)]; } while (gap === lastGap);
                lastGap = gap;

                const slots = track.map((n) => el('span', { class: 'sound-slot number-slot' + (n === gap ? ' gap-slot' : ' filled') }, n === gap ? '?' : String(n)));
                const options = new Set([gap]);
                while (options.size < 3) {
                    const n = gap + randInt(-2, 2);
                    if (n >= 1 && n <= 20) options.add(n);
                }

                let token = 0;
                const row = choiceRow([...options].sort((a, b) => a - b), {
                    className: 'choice number',
                    render: (n) => String(n),
                    say: (n) => WORDS[n],
                    isRight: (n) => n === gap,
                    onRight: async () => {
                        const mine = ++token;
                        const slot = slots[track.indexOf(gap)];
                        slot.textContent = String(gap);
                        slot.classList.remove('gap-slot');
                        slot.classList.add('filled');
                        for (let i = 0; i < slots.length; i++) {
                            if (mine !== token) return;
                            slots.forEach((s, j) => s.classList.toggle('lit', i === j));
                            api.say(WORDS[track[i]]);
                            await api.wait(700);
                        }
                        slots.forEach((s) => s.classList.remove('lit'));
                        if (!api.correct(`${capitalise(WORDS[gap])} was hiding!`)) api.later(next, 2600);
                    },
                    onWrong: (n) => {
                        token++;
                        const before = track[track.indexOf(gap) - 1];
                        api.tryAgain(before
                            ? `Not ${WORDS[n]}. What comes after ${WORDS[before]}?`
                            : `Not ${WORDS[n]}. What comes before ${WORDS[track[1]]}?`);
                    },
                });

                stage.replaceChildren(el('div', { class: 'sound-word number-track' }, slots), row);
                api.prompt('Which number is hiding? Point to the missing number!');
            }

            next();
        },
    });
})();
