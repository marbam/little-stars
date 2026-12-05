// Ice-cream shop: "It costs three pounds. Which coins make exactly three pounds?" Counting and early adding with money.
// Rounds 1–2: only £1 coins (2, then 3 pounds). From round 3 there are £2 coins too (3, 4, then 5 pounds).
// A wrong answer says whether it's too much or not enough.
(function () {
    const { el, svg, pick, shuffle, randInt, capitalise, NUMBER_WORDS } = LS.ui;
    const { choiceRow, FRIENDS } = LS.bigsteps;

    function polygon(sides, r) {
        return Array.from({ length: sides }, (_, i) => {
            const a = (2 * Math.PI * i) / sides - Math.PI / 2;
            return (50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1);
        }).join(' ');
    }
    const label = (text, size) => svg('text', { x: 50, y: 50, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': size, 'font-weight': 700, fill: '#5c3d00' }, text);

    // A £1 coin is gold and twelve-sided; a £2 coin is bigger, silver outside and gold inside.
    const COINS = {
        1: () => svg('svg', { viewBox: '0 0 100 100', class: 'coin one' },
            svg('polygon', { points: polygon(12, 46), fill: '#e0b23a', stroke: '#a07a10', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
            label('£1', 34)),
        2: () => svg('svg', { viewBox: '0 0 100 100', class: 'coin two' },
            svg('circle', { cx: 50, cy: 50, r: 46, fill: '#c9ccd1', stroke: '#8b9096', 'stroke-width': 4 }),
            svg('circle', { cx: 50, cy: 50, r: 30, fill: '#e0b23a', stroke: '#a07a10', 'stroke-width': 3 }),
            label('£2', 26)),
    };

    const pounds = (n) => `${NUMBER_WORDS[n]} ${n === 1 ? 'pound' : 'pounds'}`;
    const sum = (coins) => coins.reduce((a, b) => a + b, 0);

    // Some coins adding up to `total`: only £1s, or a mix with at least one £2.
    function makeCoins(total, mixed) {
        if (!mixed || total < 2) return Array(total).fill(1);
        const twos = randInt(1, Math.floor(total / 2));
        return [...Array(twos).fill(2), ...Array(total - twos * 2).fill(1)];
    }

    const TREATS = ['🍦', '🍨', '🍧'];
    // Each round: [price, can use £2 coins?]
    const ROUNDS = [[2, false], [3, false], [3, true], [4, true], [5, true]];

    LS.registerGame({
        id: 'icecream',
        title: 'Ice-cream shop',
        icon: '🍦',
        colour: '#ff8fab',
        stars: 5,
        start(stage, api) {
            let round = 0;
            let lastFriend = null;

            function next() {
                const [price, mixed] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                let friend;
                do { friend = pick(FRIENDS); } while (friend === lastFriend);
                lastFriend = friend;
                const treat = pick(TREATS);

                // The right coins, plus one handful that's too little and one that's too much.
                const right = makeCoins(price, mixed);
                const wrongTotals = shuffle([price - 1, price + 1, price + 2].filter((n) => n >= 1)).slice(0, 2);
                const options = shuffle([right, ...wrongTotals.map((n) => makeCoins(n, mixed && n >= 2))]);

                const tray = el('div', { class: 'shop-counter' },
                    el('div', { class: 'friend small' }, friend.e),
                    el('div', { class: 'shop-treat' }, el('span', { class: 'pic' }, treat), el('span', { class: 'price-tag' }, `£${price}`)));

                const row = choiceRow(options, {
                    className: 'pic-choice coin-choice',
                    render: (coins) => el('span', { class: 'coin-pile' }, coins.map((c) => COINS[c]())),
                    isRight: (coins) => coins === right,
                    onRight: (coins) => {
                        const parts = coins.length > 1 && mixed
                            ? `${[...coins].sort((a, b) => b - a).map(pounds).join(' and ')} make ${pounds(price)}!`
                            : `${capitalise(NUMBER_WORDS[coins.length])} one-pound coins make ${pounds(price)}!`;
                        tray.querySelector('.shop-treat').classList.add('sold');
                        if (!api.correct(`${parts} Here's your ice cream, ${friend.name}!`)) api.later(next, 3600);
                    },
                    onWrong: (coins) => {
                        const total = sum(coins);
                        api.tryAgain(total > price
                            ? `Those make ${pounds(total)}. That's too much! Which coins make ${pounds(price)}?`
                            : `That's only ${pounds(total)}. Not enough! Which coins make ${pounds(price)}?`);
                    },
                });

                stage.replaceChildren(tray, row);
                const intro = round === 3 ? 'Look, a two-pound coin! It is silver and gold. ' : '';
                api.prompt(`${intro}${friend.name} wants an ice cream. It costs ${pounds(price)}. Which coins make exactly ${pounds(price)}?`);
            }

            next();
        },
    });
})();
