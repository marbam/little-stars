// Make it up: "Teddy wants five. There are three on the plate. How many more do we need?" Early number bonds.
// Rounds 1–2 show dotted outlines of the empty spaces, so she can count the gaps; round 3's are faint;
// round 4 has none. The target goes up from 3 to 10, and round 5 uses a ten-frame tray.
// A wrong answer shows what her choice would make ("that makes 4, not 5").
(function () {
    const { el, pick, randInt, capitalise, NUMBER_WORDS } = LS.ui;
    const { THINGS, plural, choiceRow, FRIENDS } = LS.bigsteps;

    // Each round: [smallest target, largest target, how the plate looks]
    const ROUNDS = [[3, 4, 'outlines'], [4, 5, 'outlines'], [5, 6, 'faint'], [6, 8, 'none'], [10, 10, 'tenframe']];

    // A number with its dots underneath, for the answer buttons.
    const numberWithDots = (n) => el('span', { class: 'make-answer' },
        el('span', { class: 'make-numeral' }, String(n)),
        el('span', { class: 'make-dots' }, Array.from({ length: n }, () => el('i'))));

    LS.registerGame({
        id: 'makeit',
        title: 'Make it up',
        icon: '🥕',
        colour: '#f77f00',
        stars: 5,
        start(stage, api) {
            let round = 0;
            let lastFriend = null;
            let lastThing = null;
            let lastHave = null;

            async function next() {
                const [minTarget, maxTarget, look] = ROUNDS[Math.min(round, ROUNDS.length - 1)];
                round++;
                const target = randInt(minTarget, maxTarget);
                let have;
                do { have = look === 'tenframe' ? randInt(4, 8) : randInt(1, target - 1); } while (have === lastHave && target > 3);
                lastHave = have;
                const answer = target - have;

                let friend, thing;
                do { friend = pick(FRIENDS); } while (friend === lastFriend);
                do { thing = pick(THINGS); } while (thing === lastThing);
                lastFriend = friend;
                lastThing = thing;

                // The plate is a row of spaces. Empty spaces show as dotted outlines (or not at all, later on).
                const plate = el('div', { class: `make-plate look-${look}` });
                const filled = (cls = '') => el('span', { class: 'make-space full ' + cls }, thing.e);
                const empty = () => el('span', { class: 'make-space empty' });
                for (let i = 0; i < have; i++) plate.append(filled());
                const showGaps = look !== 'none';
                if (showGaps) for (let i = have; i < (look === 'tenframe' ? 10 : target); i++) plate.append(empty());

                const bubble = el('div', { class: 'make-bubble' }, el('span', { class: 'make-target' }, String(target)), el('span', { class: 'make-thing' }, thing.e));
                const answers = el('div', { class: 'answer-slot' });
                stage.replaceChildren(el('div', { class: 'friend-scene' },
                    el('div', { class: 'make-friend' }, bubble, el('div', { class: 'friend' }, friend.e)), plate), answers);

                // Put n things on the plate (into the empty spaces first). Returns the new ones.
                function addThings(n, cls) {
                    const added = [];
                    for (let i = 0; i < n; i++) {
                        const gap = plate.querySelector('.make-space.empty');
                        const item = filled(cls);
                        if (gap) gap.replaceWith(item); else plate.append(item);
                        added.push({ item, wasGap: !!gap });
                    }
                    return added;
                }
                const takeBack = (added) => added.forEach(({ item, wasGap }) => (wasGap ? item.replaceWith(empty()) : item.remove()));

                let showing = null; // the things a wrong answer put on the plate for a moment
                let token = 0;
                const options = new Set([answer]);
                while (options.size < 3) {
                    const n = answer + randInt(-2, 2);
                    if (n >= 1 && n <= Math.max(target - 1, 3)) options.add(n);
                }

                const row = choiceRow([...options].sort((a, b) => a - b), {
                    className: 'choice make-choice',
                    render: numberWithDots,
                    say: (n) => NUMBER_WORDS[n],
                    isRight: (n) => n === answer,
                    onRight: async (n) => {
                        token++;
                        if (showing) { takeBack(showing); showing = null; }
                        addThings(n, 'arrive');
                        LS.sound.splash();
                        await api.wait(900);
                        // Count everything on the plate out loud.
                        const all = [...plate.querySelectorAll('.make-space.full')];
                        for (let i = 0; i < all.length; i++) {
                            all[i].dataset.n = i + 1;
                            all[i].classList.add('counted');
                            LS.sound.ding(i);
                            api.say(NUMBER_WORDS[i + 1]);
                            await api.wait(750);
                        }
                        if (!api.correct(`${NUMBER_WORDS[have]} and ${NUMBER_WORDS[n]} more makes ${NUMBER_WORDS[target]}!`)) api.later(next, 3000);
                    },
                    onWrong: async (n) => {
                        const mine = ++token;
                        if (showing) takeBack(showing);
                        showing = addThings(n, 'ghost');
                        await api.tryAgain(`${capitalise(NUMBER_WORDS[have])} and ${NUMBER_WORDS[n]} more makes ${NUMBER_WORDS[have + n]}, not ${NUMBER_WORDS[target]}. Have another go.`);
                        await api.wait(500);
                        if (mine === token && showing) { takeBack(showing); showing = null; }
                    },
                });

                const want = `${NUMBER_WORDS[target]} ${plural(thing, target)}`;
                await api.prompt(`${friend.name} wants ${want}. There ${have === 1 ? 'is' : 'are'} ${NUMBER_WORDS[have]} on the plate.`);
                await api.wait(300);
                answers.replaceChildren(row);
                api.prompt(`${friend.name} wants ${want}. How many more do we need to make ${NUMBER_WORDS[target]}?`);
            }

            next();
        },
    });
})();
