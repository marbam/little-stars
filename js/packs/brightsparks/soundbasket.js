// Sound basket: find ALL the pictures that start with a sound. Follows First letters and I spy.
// Round 1: 2 to find among 4. Round 2: 2 among 5. Rounds 3–4: 6 pictures, with a lookalike sound (buh / puh).
// Round 5 shows no letter: "Which two pictures start with the same sound?"
(function () {
    const { el, pick, shuffle, sample, article, capitalise } = LS.ui;
    const { SPY_WORDS, SIMILAR } = LS.bigsteps;
    const { findAllRow, moreToFind } = LS.brightsparks;

    // I spy's words (all checked to start with their letter's short sound). The k words are left out,
    // so c and k, which sound the same, are never offered together.
    const WORDS = SPY_WORDS.filter((w) => w.word[0] !== 'k');
    const byLetter = {};
    WORDS.forEach((w) => (byLetter[w.word[0]] ||= []).push(w));

    // Each round: [pictures, how many to find, add a lookalike sound?, show the letter?]
    const ROUNDS = [[4, 2, false, true], [5, 2, false, true], [6, 2, true, true], [6, 3, true, true], [5, 2, false, false]];

    LS.registerGame({
        id: 'soundbasket',
        title: 'Sound basket',
        icon: '🧺',
        colour: '#8ac926',
        stars: 5,
        start(stage, api) {
            let round = 0;
            let lastLetter = null;

            function next() {
                const [size, count, tricky, showLetter] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                const letters = Object.keys(byLetter).filter((l) => byLetter[l].length >= count && l !== lastLetter
                    && (!tricky || (SIMILAR[l] || '').split('').some((s) => byLetter[s])));
                const letter = pick(letters);
                lastLetter = letter;
                const targets = sample(byLetter[letter], count);
                const sound = targets[0].sound;

                // Everything else starts with a different sound, and no two of them share one.
                const used = new Set([sound]);
                const others = [];
                const addFrom = (pool) => {
                    const w = shuffle(pool).find((x) => !used.has(x.sound));
                    if (w) { used.add(w.sound); others.push(w); }
                };
                if (tricky) addFrom(WORDS.filter((w) => (SIMILAR[letter] || '').includes(w.word[0])));
                while (others.length < size - count) addFrom(WORDS);

                const isRight = (w) => targets.includes(w);
                const found = [];
                const row = findAllRow(shuffle([...targets, ...others]), {
                    render: (w) => el('span', { class: 'pic' }, w.e),
                    say: (w) => w.word,
                    isRight,
                    onFound: (w, left) => {
                        found.push(w);
                        if (left > 0) {
                            LS.sound.pop();
                            api.say(showLetter
                                ? `${capitalise(w.word)}! ${sound}, ${w.word}. ${moreToFind(left)}`
                                : `${capitalise(w.word)} starts with ${sound}. Which other one starts with ${sound}?`);
                            return;
                        }
                        const words = found.map((f) => f.word);
                        const list = words.length > 2 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words.join(' and ');
                        if (!api.correct(`${capitalise(list)} ${words.length === 2 ? 'both' : 'all'} start with ${sound}!`)) api.later(next, 3200);
                    },
                    onWrong: (w) => api.tryAgain(showLetter
                        ? `That's ${article(w.word)} ${w.word}. ${capitalise(w.word)} starts with ${w.sound}. Can you find things beginning with ${sound}?`
                        : `${capitalise(w.word)} starts with ${w.sound}. No other picture starts with ${w.sound}. Have another go.`),
                });

                if (showLetter) {
                    const card = el('div', { class: 'picture-card letter-card basket-card' },
                        el('span', { class: 'basket' }, '🧺'), el('div', { class: 'big-letter' }, letter));
                    stage.replaceChildren(card, row);
                    api.prompt(`Find all the things that start with “${letter}”! There are ${count} to find.`,
                        `Find all the things that start with ${sound}! There are ${count} to find.`);
                } else {
                    stage.replaceChildren(row);
                    api.prompt('Which two pictures start with the same sound? Say their names out loud!');
                }
            }

            next();
        },
    });
})();
