// Where's Teddy?: position words. "Point to the picture where Teddy is under the table."
// Each picture is the same table or box with Teddy in a different place.
// Round 1: on or under. Round 2 adds next to. Rounds 3–4 add in and behind (with a box). Round 5 has four pictures.
(function () {
    const { svg, pick, shuffle } = LS.ui;
    const { choiceRow } = LS.bigsteps;

    const teddy = (x, y, size = 30) => svg('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: 'scene-teddy' }, '🧸');
    const floor = () => svg('rect', { x: 0, y: 92, width: 130, height: 8, fill: '#e3d6b8' });

    // A table, with Teddy on, under or next to it.
    function table(where) {
        const parts = [floor()];
        const furniture = [
            svg('rect', { x: 14, y: 50, width: 76, height: 8, rx: 2, fill: '#b5835a' }),
            svg('rect', { x: 20, y: 58, width: 7, height: 35, fill: '#8d5524' }),
            svg('rect', { x: 77, y: 58, width: 7, height: 35, fill: '#8d5524' }),
        ];
        if (where === 'on') parts.push(...furniture, teddy(52, 47));
        if (where === 'under') parts.push(...furniture, teddy(52, 90, 28));
        if (where === 'next to') parts.push(...furniture, teddy(110, 90));
        return parts;
    }

    // A cardboard box, with Teddy in, on, next to or behind it.
    function box(where) {
        const inside = svg('polygon', { points: '18,50 30,42 84,42 72,50', fill: '#8a5a2b' });
        const front = [
            svg('rect', { x: 18, y: 50, width: 54, height: 43, fill: '#d9a066' }),
            svg('polygon', { points: '72,50 84,42 84,85 72,93', fill: '#b98048' }),
        ];
        const parts = [floor()];
        if (where === 'in') parts.push(inside, teddy(48, 62, 32), ...front);
        if (where === 'on') parts.push(inside, ...front, teddy(48, 46));
        if (where === 'next to') parts.push(inside, ...front, teddy(108, 90));
        if (where === 'behind') parts.push(teddy(80, 66, 32), inside, ...front);
        return parts;
    }

    const OBJECTS = {
        table: { draw: table, words: ['on', 'under', 'next to'] },
        box: { draw: box, words: ['in', 'on', 'next to', 'behind'] },
    };

    // Each round: [which thing, the position words to choose between (the answer is picked from these)]
    const ROUNDS = [
        ['table', ['on', 'under']],
        ['table', ['on', 'under', 'next to']],
        ['box', ['in', 'on', 'next to']],
        ['box', ['in', 'behind', 'next to']],
        ['box', ['in', 'on', 'next to', 'behind']],
    ];

    LS.registerGame({
        id: 'where',
        title: "Where's Teddy?",
        icon: '🧸',
        colour: '#bc6c25',
        stars: 5,
        start(stage, api) {
            let round = 0;
            let lastAnswer = null;

            function next() {
                const [thing, words] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                const choices = words;
                let answer;
                do { answer = pick(choices); } while (answer === lastAnswer);
                lastAnswer = answer;

                const row = choiceRow(shuffle(choices), {
                    className: 'pic-choice scene-choice',
                    render: (w) => svg('svg', { viewBox: '0 0 130 100', class: 'scene' }, OBJECTS[thing].draw(w)),
                    isRight: (w) => w === answer,
                    onRight: () => { if (!api.correct(`Teddy is ${answer} the ${thing}!`)) api.later(next, 2800); },
                    onWrong: (w) => api.tryAgain(`In that one, Teddy is ${w} the ${thing}. Where is Teddy ${answer} the ${thing}?`),
                });

                stage.replaceChildren(row);
                api.prompt(`Point to the picture where Teddy is ${answer.toUpperCase()} the ${thing}.`, `Point to the picture where Teddy is ${answer} the ${thing}.`);
            }

            next();
        },
    });
})();
