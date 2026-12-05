// What's missing?: look at the tray, a cloth covers it, and one thing disappears. Which one went?
// A grown-up presses "Cover it up" when she's ready, so there's no time limit for remembering.
// Starts with 3 things, then 4, then 5; in the last round the rest are moved about too.
// The answers are the missing thing and some that are still there, so she checks the tray.
(function () {
    const { el, shuffle, sample } = LS.ui;
    const { choiceRow } = LS.bigsteps;

    // Emoji chosen to render on Windows 10.
    const TOYS = [
        ['🧸', 'teddy'], ['⚽', 'ball'], ['🚗', 'car'], ['🍎', 'apple'], ['🦆', 'duck'], ['🔑', 'key'],
        ['🎈', 'balloon'], ['🍌', 'banana'], ['🐟', 'fish'], ['⭐', 'star'], ['🌸', 'flower'], ['🎩', 'hat'],
        ['🧦', 'sock'], ['🚂', 'train'], ['🍪', 'biscuit'], ['🐸', 'frog'], ['🥄', 'spoon'], ['🔔', 'bell'],
    ].map(([e, name]) => ({ e, name }));

    // Each round: [things on the tray, answer buttons, move the rest about?]
    const ROUNDS = [[3, 3, false], [4, 3, false], [4, 4, false], [5, 4, false], [5, 4, true]];

    LS.registerGame({
        id: 'missing',
        title: "What's missing?",
        icon: '🙈',
        colour: '#e63946',
        stars: 5,
        start(stage, api) {
            let round = 0;

            function next() {
                const [size, answerCount, mix] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                const things = sample(TOYS, size);
                const gone = things[Math.floor(Math.random() * size)];

                const spots = new Map(); // thing -> its place on the tray
                const tray = el('div', { class: 'tray-things' }, things.map((t) => {
                    const spot = el('span', { class: 'tray-thing', 'data-say': t.name }, t.e);
                    spots.set(t, spot);
                    return spot;
                }));
                const cloth = el('div', { class: 'cloth' });
                const trayBox = el('div', { class: 'missing-tray' }, tray, cloth);
                const answers = el('div', { class: 'answer-slot' });

                async function cover() {
                    coverBtn.disabled = true;
                    coverBtn.classList.add('hide');
                    trayBox.classList.add('covered');
                    LS.sound.flip();
                    await api.say('Abracadabra!');
                    await api.wait(800);
                    spots.get(gone).remove();
                    if (mix) tray.replaceChildren(...shuffle([...tray.children]));
                    trayBox.classList.remove('covered');
                    LS.sound.flip();
                    await api.wait(700);

                    const left = things.filter((t) => t !== gone);
                    const choices = shuffle([gone, ...sample(left, answerCount - 1)]);
                    answers.replaceChildren(choiceRow(choices, {
                        render: (t) => el('span', { class: 'pic' }, t.e),
                        say: (t) => t.name,
                        isRight: (t) => t === gone,
                        onRight: () => {
                            const back = el('span', { class: 'tray-thing arrive-small' }, gone.e);
                            tray.append(back);
                            if (!api.correct(`The ${gone.name} was missing!`)) api.later(next, 3000);
                        },
                        onWrong: (t) => {
                            const spot = spots.get(t);
                            spot.classList.remove('wiggle');
                            void spot.offsetWidth;
                            spot.classList.add('wiggle');
                            api.tryAgain(`The ${t.name} is still on the tray. Look! What's gone?`);
                        },
                    }));
                    api.prompt(mix ? 'Everything moved about! Which one is missing?' : 'What is missing? Point to the one that went away!');
                }

                const coverBtn = el('button', { class: 'big-btn cover-btn step-btn', 'data-say': 'Cover it up', onClick: cover }, '🙈 Cover it up');
                answers.replaceChildren(coverBtn);
                stage.replaceChildren(trayBox, answers);
                api.prompt(`Look at the ${size} things on the tray. Try to remember them all! Say when you're ready, and we'll cover it up.`);
            }

            next();
        },
    });
})();
