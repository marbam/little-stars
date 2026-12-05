// Shape sort: find ALL the matching shapes on a board. Follows Find the shape, with more shapes and colours.
// Rounds 1–2: same shape, different colours ("find all the diamonds").
// Rounds 3–4: same colour, different shapes ("find all the pink shapes").
// Round 5: both at once, with near-misses (an oval among circles, a light blue among blues).
(function () {
    const { el, svg, pick, shuffle, sample, article, starPoints, COLOURS } = LS.ui;
    const { findAllRow, moreToFind } = LS.brightsparks;

    function hexagonPoints() {
        return Array.from({ length: 6 }, (_, i) => {
            const a = (Math.PI / 3) * i;
            return (50 + 46 * Math.cos(a)).toFixed(1) + ',' + (50 + 46 * Math.sin(a)).toFixed(1);
        }).join(' ');
    }

    const SHAPES = {
        circle: () => svg('circle', { cx: 50, cy: 50, r: 42 }),
        square: () => svg('rect', { x: 10, y: 10, width: 80, height: 80, rx: 4 }),
        triangle: () => svg('polygon', { points: '50,8 94,88 6,88' }),
        rectangle: () => svg('rect', { x: 4, y: 24, width: 92, height: 52, rx: 4 }),
        star: () => svg('polygon', { points: starPoints(50, 54, 46, 19) }),
        heart: () => svg('path', { d: 'M50 90 C 22 68 4 50 12 28 C 20 8 44 8 50 28 C 56 8 80 8 88 28 C 96 50 78 68 50 90 Z' }),
        oval: () => svg('ellipse', { cx: 50, cy: 50, rx: 46, ry: 28 }),
        diamond: () => svg('polygon', { points: '50,4 86,50 50,96 14,50' }),
        'half-moon': () => svg('path', { d: 'M6 72 A44 44 0 0 1 94 72 Z' }),
        hexagon: () => svg('polygon', { points: hexagonPoints() }),
        cross: () => svg('polygon', { points: '36,8 64,8 64,36 92,36 92,64 64,64 64,92 36,92 36,64 8,64 8,36 36,36' }),
    };
    const SHAPE_NAMES = Object.keys(SHAPES);
    const plural = (shape) => (shape === 'cross' ? 'crosses' : shape + 's');

    const ALL_COLOURS = [...COLOURS,
        { name: 'pink', hex: '#ff70a6' }, { name: 'brown', hex: '#8d5524' },
        { name: 'black', hex: '#2b2d42' }, { name: 'light blue', hex: '#8ecae6' }];
    const colour = (name) => ALL_COLOURS.find((c) => c.name === name);

    // Lookalikes for the last round.
    const NEAR_SHAPE = { circle: 'oval', oval: 'circle', square: 'rectangle', rectangle: 'square', hexagon: 'circle', diamond: 'square' };
    const NEAR_COLOUR = { blue: 'light blue', 'light blue': 'blue', red: 'pink', pink: 'red', orange: 'yellow', yellow: 'orange', brown: 'orange' };

    // Each round: [what matches, board size, how many to find]
    const ROUNDS = [['shape', 6, 2], ['shape', 7, 3], ['colour', 7, 3], ['colour', 8, 3], ['both', 9, 3]];

    function drawShape({ shape, colour: c }) {
        const s = SHAPES[shape]();
        s.setAttribute('fill', c.hex);
        s.setAttribute('stroke', 'rgba(0,0,0,0.25)');
        s.setAttribute('stroke-width', '3');
        s.setAttribute('stroke-linejoin', 'round');
        return svg('svg', { viewBox: '0 0 100 100', class: 'sort-shape' }, s);
    }

    // A board where `count` pieces match and the rest don't.
    function makeBoard(kind, size, count) {
        const pieces = [];
        let target, label, isMatch, describe;
        if (kind === 'shape') {
            const shape = pick(SHAPE_NAMES);
            target = { shape };
            for (const c of sample(ALL_COLOURS, count)) pieces.push({ shape, colour: c });
            // Keep lookalike shapes out until the last round.
            const others = SHAPE_NAMES.filter((s) => s !== shape && NEAR_SHAPE[shape] !== s && NEAR_SHAPE[s] !== shape);
            while (pieces.length < size) pieces.push({ shape: pick(others), colour: pick(ALL_COLOURS) });
            label = plural(shape);
            isMatch = (p) => p.shape === shape;
            describe = (p) => `That's ${article(p.shape)} ${p.shape}, not ${article(shape)} ${shape}.`;
        } else if (kind === 'colour') {
            const c = pick(ALL_COLOURS);
            target = { colour: c };
            for (const s of sample(SHAPE_NAMES, count)) pieces.push({ shape: s, colour: c });
            // Keep near-miss colours out until the last round.
            const others = ALL_COLOURS.filter((x) => x !== c && NEAR_COLOUR[c.name] !== x.name && NEAR_COLOUR[x.name] !== c.name);
            while (pieces.length < size) pieces.push({ shape: pick(SHAPE_NAMES), colour: pick(others) });
            label = `${c.name} shapes`;
            isMatch = (p) => p.colour === c;
            describe = (p) => `That one's ${p.colour.name}, not ${c.name}.`;
        } else {
            const shape = pick(Object.keys(NEAR_SHAPE));
            const c = colour(pick(Object.keys(NEAR_COLOUR)));
            const nearShape = NEAR_SHAPE[shape];
            const nearColour = colour(NEAR_COLOUR[c.name]);
            target = { shape, colour: c };
            for (let i = 0; i < count; i++) pieces.push({ shape, colour: c });
            pieces.push({ shape: nearShape, colour: c }, { shape: nearShape, colour: c });
            pieces.push({ shape, colour: nearColour }, { shape, colour: nearColour });
            const otherShapes = SHAPE_NAMES.filter((s) => s !== shape);
            while (pieces.length < size) pieces.push({ shape: pick(otherShapes), colour: pick(ALL_COLOURS.filter((x) => x !== c)) });
            label = `${c.name} ${plural(shape)}`;
            isMatch = (p) => p.shape === shape && p.colour === c;
            describe = (p) => `That's ${article(p.colour.name)} ${p.colour.name} ${p.shape}. We want ${label}.`;
        }
        return { pieces: shuffle(pieces), target, label, isMatch, describe };
    }

    LS.registerGame({
        id: 'shapesort',
        title: 'Shape sort',
        icon: '🔷',
        colour: '#4361ee',
        stars: 5,
        start(stage, api) {
            let round = 0;
            let lastLabel = null;

            function next() {
                const [kind, size, count] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                let board;
                do { board = makeBoard(kind, size, count); } while (board.label === lastLabel);
                lastLabel = board.label;

                const row = findAllRow(board.pieces, {
                    className: 'pic-choice sort-btn',
                    render: drawShape,
                    isRight: board.isMatch,
                    onFound: (p, left) => {
                        if (left > 0) { LS.sound.pop(); api.say(`Yes! ${moreToFind(left)}`); return; }
                        if (!api.correct(`You found all the ${board.label}!`)) api.later(next, 2800);
                    },
                    onWrong: (p) => api.tryAgain(`${board.describe(p)} Have another go.`),
                });

                stage.replaceChildren(row);
                api.prompt(`Find all the ${board.label}! There are ${count} to find.`);
            }

            next();
        },
    });
})();
