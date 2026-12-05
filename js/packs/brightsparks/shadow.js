// Shadow match: a black shadow is shown. Which picture made it?
// Rounds 1–2: three pictures with very different outlines (giraffe, fish, tree).
// Rounds 3–5: four pictures, including one with a similar outline (cat and dog, apple and orange).
(function () {
    const { el, pick, shuffle, sample } = LS.ui;
    const { choiceRow } = LS.bigsteps;

    const thing = ([e, name]) => ({ e, name });
    // Very different outlines. Emoji chosen to render on Windows 10.
    const DIFFERENT = [
        ['🦒', 'giraffe'], ['🐟', 'fish'], ['🌳', 'tree'], ['🚲', 'bike'], ['✈️', 'aeroplane'], ['🎈', 'balloon'],
        ['🍌', 'banana'], ['🐌', 'snail'], ['🦋', 'butterfly'], ['🏠', 'house'], ['⭐', 'star'], ['🌙', 'moon'],
        ['🔑', 'key'], ['🐍', 'snake'], ['🦀', 'crab'], ['🐘', 'elephant'],
    ].map(thing);
    // Pairs whose shadows look alike.
    const ALIKE = [
        [['🐈', 'cat'], ['🐕', 'dog']],
        [['🍎', 'apple'], ['🍊', 'orange']],
        [['🐄', 'cow'], ['🐖', 'pig']],
        [['☂️', 'umbrella'], ['🍄', 'mushroom']],
        [['🐎', 'horse'], ['🦌', 'deer']],
        [['🦆', 'duck'], ['🐓', 'cockerel']],
    ].map((pair) => pair.map(thing));

    LS.registerGame({
        id: 'shadow',
        title: 'Shadow match',
        icon: '🌑',
        colour: '#5a189a',
        stars: 5,
        start(stage, api) {
            let round = 0;
            let lastPair = null;
            let lastTarget = null;

            function next() {
                round++;
                let target, choices;
                if (round <= 2) {
                    do { target = pick(DIFFERENT); } while (target === lastTarget);
                    choices = [target, ...sample(DIFFERENT.filter((t) => t !== target), 2)];
                } else {
                    let pair;
                    do { pair = pick(ALIKE); } while (pair === lastPair);
                    lastPair = pair;
                    const [a, b] = shuffle(pair);
                    target = a;
                    choices = [a, b, ...sample(DIFFERENT, 2)];
                }
                lastTarget = target;

                const shadow = el('span', { class: 'picture shadow-pic' }, target.e);
                const card = el('div', { class: 'picture-card shadow-card' }, shadow);
                const row = choiceRow(shuffle(choices), {
                    render: (t) => el('span', { class: 'pic' }, t.e),
                    say: (t) => t.name,
                    isRight: (t) => t === target,
                    onRight: () => {
                        shadow.classList.add('lit');
                        if (!api.correct(`It's the ${target.name}'s shadow!`)) api.later(next, 3000);
                    },
                    onWrong: (t) => api.tryAgain(`The ${t.name}'s shadow would look different. Look at the shape again!`),
                });

                stage.replaceChildren(card, row);
                api.prompt('Whose shadow is this? Point to the picture that makes this shadow!');
            }

            next();
        },
    });
})();
