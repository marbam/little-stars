// Biggest to smallest: put things in order of size by pointing to them one at a time.
// Rounds 1–2: biggest first, with 3 then 4 things. Round 3: smallest first.
// Round 4: towers, tallest first. Round 5: pencils, longest first.
// Each one she gets right gets a number (1, 2, 3...), then the last one is placed for her.
(function () {
    const { el, svg, pick, shuffle, NUMBER_WORDS } = LS.ui;

    const THINGS = [['🐘', 'elephants'], ['🍎', 'apples'], ['🐶', 'dogs'], ['🚗', 'cars'], ['🌳', 'trees'], ['🎈', 'balloons'], ['🐟', 'fish'], ['⭐', 'stars']];
    const SCALES = [1, 0.7, 0.48, 0.3]; // biggest to smallest
    const COLOURS = ['#e63946', '#3a86ff', '#2dc653', '#ffd60a', '#9d4edd'];

    // Each kind draws the thing at position i (0 = biggest / tallest / longest).
    const KINDS = {
        size(count) {
            const [e, name] = pick(THINGS);
            return {
                draw: (i) => el('span', { class: 'size-pic', style: { fontSize: `calc(var(--size-max) * ${SCALES[i]})` } }, e),
                word: ['biggest', 'smallest'], name,
                count,
            };
        },
        tall(count) {
            const colour = pick(COLOURS);
            const heights = [92, 70, 48, 26];
            return {
                draw: (i) => svg('svg', { viewBox: '0 0 60 100', class: 'size-svg' },
                    svg('rect', { x: 14, y: 96 - heights[i], width: 32, height: heights[i], rx: 4, fill: colour, stroke: 'rgba(0,0,0,0.25)', 'stroke-width': 2 }),
                    svg('polygon', { points: `10,${98 - heights[i]} 30,${86 - heights[i]} 50,${98 - heights[i]}`, fill: '#8d5524' })),
                word: ['tallest'], name: 'towers', count,
            };
        },
        long(count) {
            const lengths = [92, 70, 48, 28];
            return {
                draw: (i) => {
                    const end = 4 + lengths[i];
                    const c = COLOURS[i % COLOURS.length];
                    return svg('svg', { viewBox: '0 0 100 40', class: 'size-svg' },
                        svg('rect', { x: 4, y: 13, width: lengths[i] - 12, height: 14, rx: 3, fill: c, stroke: 'rgba(0,0,0,0.25)', 'stroke-width': 1.5 }),
                        svg('polygon', { points: `${end - 12},13 ${end},20 ${end - 12},27`, fill: '#f1c27d', stroke: 'rgba(0,0,0,0.25)', 'stroke-width': 1.5 }));
                },
                word: ['longest'], name: 'pencils', count,
            };
        },
    };

    // Each round: [kind, how many, smallest first?]
    const ROUNDS = [['size', 3, false], ['size', 4, false], ['size', 3, true], ['tall', 3, false], ['long', 4, false]];
    const ORDER_WORDS = ['', 'first', 'second', 'third', 'fourth'];

    LS.registerGame({
        id: 'sizes',
        title: 'Biggest to smallest',
        icon: '📏',
        colour: '#0077b6',
        stars: 5,
        start(stage, api) {
            let round = 0;

            function next() {
                const [kind, count, reverse] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                const puzzle = KINDS[kind](count);
                const ranks = Array.from({ length: count }, (_, i) => i); // 0 = biggest
                const order = reverse ? ranks.slice().reverse() : ranks; // the order she should pick them in
                const word = kind === 'size' ? (reverse ? 'smallest' : 'biggest') : puzzle.word[0];
                const nextWord = (step) => (step === 0 ? `the ${word}` : `the next ${word}`);
                let step = 0;

                const buttons = new Map();
                const row = el('div', { class: 'choice-row size-row' }, shuffle(ranks).map((rank) => {
                    const btn = el('button', {
                        class: 'pic-choice size-choice' + (kind === 'long' ? ' wide' : ''),
                        onClick() {
                            if (btn.disabled || step >= count) return;
                            if (rank !== order[step]) {
                                btn.classList.remove('shake');
                                void btn.offsetWidth;
                                btn.classList.add('shake');
                                api.tryAgain(`Not that one. Look for ${nextWord(step)}.`);
                                return;
                            }
                            place(btn);
                        },
                    }, puzzle.draw(rank), el('span', { class: 'order-badge' }));
                    buttons.set(rank, btn);
                    return btn;
                }));

                function mark() {
                    buttons.forEach((b) => b.removeAttribute('data-right'));
                    if (step < count) buttons.get(order[step]).setAttribute('data-right', '');
                }

                function place(btn) {
                    step++;
                    btn.disabled = true;
                    btn.classList.add('right', 'placed');
                    btn.querySelector('.order-badge').textContent = String(step);
                    if (step === count - 1) {
                        // Only one left, so put it in place too.
                        const last = buttons.get(order[step]);
                        step++;
                        last.disabled = true;
                        last.classList.add('right', 'placed');
                        last.querySelector('.order-badge').textContent = String(step);
                        mark();
                        // Line them up in order so she can see it.
                        api.later(() => order.forEach((r) => row.append(buttons.get(r))), 600);
                        const end = reverse ? 'biggest' : kind === 'size' ? 'smallest' : 'shortest';
                        if (!api.correct(`From the ${word} to the ${end}!`)) api.later(next, 3200);
                        return;
                    }
                    mark();
                    LS.sound.pop();
                    api.say(`Yes! That's ${ORDER_WORDS[step]}. Now point to ${nextWord(step)}.`);
                }

                mark();
                stage.replaceChildren(row);
                
                api.prompt(`Let's put the ${NUMBER_WORDS[count]} ${puzzle.name} in order! Point to the ${word} first.`);
            }

            next();
        },
    });
})();
