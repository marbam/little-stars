// ¡Hola! Simple Spanish: a few words for a holiday. Each round teaches a word (or counting to three); a grown-up
// presses Next when she's ready, then it asks "Which picture means gracias?". There's no listening: she just says it. Rounds 3–4 ask about a word from earlier ("Do you remember...?").
// Round 5 is a little scene: "The lady gives you your ice cream. What do you say?"
//
// Spanish words are spoken in a Spanish voice when the browser has one (Windows: Settings > Time & Language >
// Speech > Add voices > Español (España); Edge and Chrome have online ones). Otherwise the English voice reads
// a sound-alike spelling instead, so it still works everywhere.
(function () {
    const { el, pick, shuffle, sample } = LS.ui;
    const { choiceRow } = LS.bigsteps;

    // es: the Spanish word, show: how it's written, en: the English, e: the picture, sound: the English-voice spelling.
    const PHRASES = [
        { es: 'hola', show: '¡Hola!', en: 'hello', e: '👋', sound: 'oh-la' },
        { es: 'adiós', show: '¡Adiós!', en: 'goodbye', e: '🚪', sound: 'ad-ee-oss' },
        { es: 'por favor', show: 'Por favor', en: 'please', e: '🙏', sound: 'por fa-vor' },
        { es: 'gracias', show: 'Gracias', en: 'thank you', e: '🎁', sound: 'grath-ee-ass' },
        { es: 'sí', show: 'Sí', en: 'yes', e: '👍', sound: 'see' },
        { es: 'no', show: 'No', en: 'no', e: '🙅', sound: 'no' },
        { es: 'agua', show: 'Agua', en: 'water', e: '💧', sound: 'ah-gwa' },
        { es: 'helado', show: 'Helado', en: 'ice cream', e: '🍦', sound: 'eh-lah-doh' },
    ];
    const NUMBERS = [
        { es: 'uno', show: 'Uno', en: 'one', e: '1', sound: 'oo-no' },
        { es: 'dos', show: 'Dos', en: 'two', e: '2', sound: 'doss' },
        { es: 'tres', show: 'Tres', en: 'three', e: '3', sound: 'tress' },
    ];
    const isNumber = (w) => NUMBERS.includes(w);
    const word = (es) => PHRASES.find((p) => p.es === es);

    // The last round: a little holiday scene, and the word to say.
    const SCENES = [
        { es: 'gracias', e: '🍦', text: 'The lady at the shop gives you your ice cream. What do you say?' },
        { es: 'hola', e: '🏖️', text: 'You meet a new friend at the beach. What do you say?' },
        { es: 'adiós', e: '🏠', text: "It's time to go home. What do you say to your new friend?" },
        { es: 'agua', e: '☀️', text: "It's very hot and you're thirsty. What do you ask for?" },
        { es: 'helado', e: '😋', text: 'You want a cold treat from the shop. What do you ask for?' },
        { es: 'por favor', e: '🍦', text: '"Helado..." What do you say to ask nicely?' },
    ];

    LS.registerGame({
        id: 'spanish',
        title: '¡Hola! Spanish',
        icon: '💬',
        colour: '#c1121f',
        stars: 5,
        start(stage, api) {
            // Pick today's words: the scene's word plus three more (sometimes counting to three instead).
            const scene = pick(SCENES);
            const others = sample(PHRASES.filter((p) => p.es !== scene.es), 3);
            if (Math.random() < 0.5) others[2] = 'numbers';
            const lessons = shuffle([word(scene.es), ...others]);
            let round = 0;
            let token = 0;

            // Say a Spanish word in a Spanish voice if there is one, or the sound-alike spelling if not.
            const spanishVoice = () => LS.speech.hasVoice('es');
            const sayEs = (w) => (spanishVoice() ? api.say(w.es, 'es') : api.say(w.sound));
            const sayAttrs = (w) => (spanishVoice() ? { 'data-say': w.es, 'data-say-lang': 'es' } : { 'data-say': w.sound });

            async function sayAll(words) {
                for (const w of words) { await sayEs(w); await api.wait(250); }
            }

            const englishOption = (w) => el('span', { class: 'es-option' },
                el('span', { class: isNumber(w) ? 'pic es-number' : 'pic' }, w.e),
                isNumber(w) ? null : el('span', { class: 'es-label' }, w.en));

            function teach(lesson) {
                const words = lesson === 'numbers' ? NUMBERS : [lesson];
                const hear = el('button', {
                    class: 'big-btn listen-btn', 'data-say': 'Hear it again',
                    onClick: () => { token++; sayAll(words); },
                }, '👂 Hear it again');
                const card = el('div', { class: 'picture-card es-card' },
                    el('div', { class: 'es-pictures' }, words.map((w) => el('span', { class: 'es-teach' },
                        el('span', { class: isNumber(w) ? 'pic es-number' : 'pic' }, w.e),
                        el('span', { class: 'es-word', ...sayAttrs(w) }, w.show),
                        el('span', { class: 'es-label' }, w.en)))));
                return { card, hear, words };
            }

            // "Which picture means gracias?"
            function quiz(target, card, hear, intro) {
                const pool = isNumber(target) ? NUMBERS : PHRASES;
                const learnt = lessons.slice(0, round).filter((l) => l !== 'numbers' && l !== target);
                const fillers = shuffle(pool.filter((w) => w !== target && !learnt.includes(w)));
                const choices = isNumber(target) ? NUMBERS : [target, ...shuffle([...learnt, ...fillers]).slice(0, 2)];
                const row = choiceRow(shuffle(choices), {
                    className: 'pic-choice es-choice',
                    render: englishOption,
                    say: (w) => w.en,
                    isRight: (w) => w === target,
                    onRight: async () => {
                        token++;
                        LS.sound.pop();
                        await sayEs(target);
                        if (!api.correct(`That means ${target.en}!`)) api.later(next, 3200);
                    },
                    onWrong: (w) => { token++; api.tryAgain(`That's ${w.en}. Listen again!`).then(() => sayEs(target)); },
                });
                stage.replaceChildren(card, row, hear);
                const question = isNumber(target) ? 'Which number is' : 'Which picture means';
                const mine = ++token;
                api.prompt(`${intro}${question} “${target.show}”?`, spanishVoice() ? `${intro}${question}` : `${intro}${question} ${target.sound}?`)
                    .then(() => (mine === token && spanishVoice() ? sayEs(target) : null));
            }

            async function next() {
                round++;
                const mine = ++token;
                if (round === 5) return showScene();
                const lesson = lessons[round - 1];
                const { card, hear, words } = teach(lesson);

                // A grown-up presses Next when she's ready, so moving on never depends on the speech finishing.
                const nextBtn = el('button', {
                    class: 'big-btn step-btn', 'data-say': 'Next',
                    onClick() {
                        nextBtn.disabled = true;
                        token++;
                        // From round 3, ask about a word from earlier instead.
                        if (round >= 3) {
                            const earlier = lessons[round - 3];
                            const { card: oldCard, hear: oldHear } = teach(earlier);
                            oldCard.classList.add('es-recall');
                            quiz(earlier === 'numbers' ? pick(NUMBERS) : earlier, oldCard, oldHear, 'Do you remember? ');
                        } else {
                            card.classList.add('es-recall');
                            quiz(lesson === 'numbers' ? pick(NUMBERS) : lesson, card, hear, '');
                        }
                    },
                }, 'Next ▶');
                stage.replaceChildren(card, el('div', { class: 'btn-row' }, hear, nextBtn));

                await api.prompt(lesson === 'numbers' ? "Let's count to three in Spanish!" : `In Spanish, ${lesson.en} is...`);
                await api.wait(200);
                if (mine !== token) return;
                await sayAll(words);
                if (mine !== token) return;
                await api.say(words.length > 1 ? 'Can you count with me?' : 'Can you say it?');
                await api.wait(300);
                if (mine !== token) return;
                await sayAll(words);
            }
            // Round 5: the answers are Spanish words, and she picks what to say.
            function showScene() {
                const target = word(scene.es);
                const learnt = lessons.filter((l) => l !== 'numbers' && l !== target);
                let choices = [target, ...learnt.slice(0, 2)];
                while (choices.length < 3) choices.push(pick(PHRASES.filter((p) => !choices.includes(p))));
                choices = shuffle(choices);
                const card = el('div', { class: 'picture-card es-card' }, el('span', { class: 'picture' }, scene.e));
                const row = choiceRow(choices, {
                    className: 'pic-choice es-choice',
                    render: (w) => el('span', { class: 'es-option' }, el('span', { class: 'pic' }, w.e), el('span', { class: 'es-word small' }, w.show)),
                    isRight: (w) => w === target,
                    onRight: async () => {
                        LS.sound.pop();
                        await sayEs(target);
                        api.correct(`That means ${target.en}. Now you can say it on holiday!`);
                    },
                    onWrong: (w) => { api.tryAgain(`That means ${w.en}. Have another go.`); },
                });
                row.querySelectorAll('button').forEach((b, i) => Object.entries(sayAttrs(choices[i])).forEach(([k, v]) => b.setAttribute(k, v)));
                stage.replaceChildren(card, row);
                api.prompt(scene.text);
            }

            next();
        },
    });
})();
