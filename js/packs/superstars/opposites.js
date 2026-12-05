// Opposites: two pictures, "Which one is empty?" After the right answer: "Full and empty are opposites!"
// Rounds 1–2: easy pairs (big and little, happy and sad, hot and cold).
// Rounds 3–4: trickier pairs (full and empty, open and closed, up and down, fast and slow).
// Round 5: "This one is hot. Point to its opposite!" from three pictures.
(function () {
    const { el, svg, pick, shuffle, sample } = LS.ui;
    const { choiceRow } = LS.bigsteps;

    const emoji = (e, cls = '') => () => el('span', { class: 'pic ' + cls }, e);

    function glass(level) {
        // The glass narrows from 22–78 at the top (y 22) to 31–69 at the bottom (y 90).
        const top = 90 - level * 60;
        const inset = ((top - 22) * 9) / 68 + 2;
        return () => svg('svg', { viewBox: '0 0 100 100', class: 'opp-svg' },
            level ? svg('polygon', { points: `${22 + inset},${top} ${78 - inset},${top} 67,88 33,88`, fill: '#8ecae6' }) : null,
            svg('polygon', { points: '22,22 78,22 69,90 31,90', fill: 'none', stroke: '#2b2d42', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    }

    const balloon = (where) => () => el('span', { class: 'opp-balloon ' + where }, el('span', { class: 'pic' }, '🎈'));

    // [word, picture] pairs. Easy pairs come first in the game.
    const EASY = [
        [['big', emoji('🐶', 'opp-big')], ['little', emoji('🐶', 'opp-little')]],
        [['happy', emoji('😀')], ['sad', emoji('😢')]],
        [['hot', emoji('🔥')], ['cold', emoji('⛄')]],
        [['day', emoji('☀️')], ['night', emoji('🌙')]],
    ];
    const HARD = [
        [['full', glass(1)], ['empty', glass(0)]],
        [['open', emoji('📖')], ['closed', emoji('📕')]],
        [['up', balloon('up')], ['down', balloon('down')]],
        [['fast', emoji('🐇')], ['slow', emoji('🐢')]],
    ];
    const side = ([word, draw]) => ({ word, draw });

    LS.registerGame({
        id: 'opposites',
        title: 'Opposites',
        icon: '🔄',
        colour: '#d62828',
        stars: 5,
        start(stage, api) {
            let round = 0;
            const used = new Set();

            function next() {
                round++;
                const pool = (round <= 2 ? EASY : round <= 4 ? HARD : [...EASY, ...HARD]).filter((p) => !used.has(p));
                const pair = pick(pool);
                used.add(pair);
                const [a, b] = shuffle(pair.map(side));
                const together = `${pair[0][0]} and ${pair[1][0]}`;
                const capital = together.charAt(0).toUpperCase() + together.slice(1);

                if (round < 5) {
                    // Which one is <a.word>?
                    const row = choiceRow(shuffle([a, b]), {
                        className: 'pic-choice opp-choice',
                        render: (s) => s.draw(),
                        isRight: (s) => s === a,
                        onRight: () => { if (!api.correct(`That one is ${a.word}. The other one is ${b.word}. ${capital} are opposites!`)) api.later(next, 3600); },
                        onWrong: () => api.tryAgain(`That one is ${b.word}. Which one is ${a.word}?`),
                    });
                    stage.replaceChildren(row);
                    api.prompt(`Which one is ${a.word}?`);
                    return;
                }

                // Round 5: this one is <a.word>; find its opposite among three.
                const others = sample([...EASY, ...HARD].filter((p) => p !== pair), 2).map((p) => side(pick(p)));
                const card = el('div', { class: 'picture-card opp-card' }, a.draw());
                const row = choiceRow(shuffle([b, ...others]), {
                    className: 'pic-choice opp-choice',
                    render: (s) => s.draw(),
                    isRight: (s) => s === b,
                    onRight: () => { if (!api.correct(`The opposite of ${a.word} is ${b.word}!`)) api.later(next, 3200); },
                    onWrong: (s) => api.tryAgain(`That one is ${s.word}. What's the opposite of ${a.word}?`),
                });
                stage.replaceChildren(card, row);
                api.prompt(`This one is ${a.word}. Point to its opposite!`);
            }

            next();
        },
    });
})();
