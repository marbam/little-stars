// Shared bits for the Bright Sparks pack. It also uses the Big Steps helpers (LS.bigsteps), so it loads after them.
window.LS = window.LS || {};

LS.brightsparks = (function () {
    const { el } = LS.ui;

    /**
     * Like LS.bigsteps.choiceRow, but there are several right answers to find.
     * Each find gets a tick and stays; a wrong pick fades out.
     *   options:   the things to choose between
     *   render:    option -> button contents
     *   isRight:   option -> boolean
     *   onFound:   (option, left) -> void, where left is how many are still to find (0 = all found)
     *   onWrong:   option -> void
     *   say:       option -> text read aloud on hover (optional)
     * Every right button carries data-right so the smoke test can find them.
     */
    function findAllRow(options, { render, isRight, onFound, onWrong, say, className = 'pic-choice' }) {
        let left = options.filter(isRight).length;
        return el('div', { class: 'choice-row find-row' }, options.map((option) => {
            const right = isRight(option);
            const btn = el('button', {
                class: className + ' find-btn',
                'data-say': say ? say(option) : null,
                'data-right': right ? '' : null,
                onClick() {
                    if (btn.disabled || left === 0) return;
                    btn.disabled = true;
                    if (right) {
                        left--;
                        btn.classList.add('right', 'found');
                        onFound(option, left);
                    } else {
                        btn.classList.add('wrong');
                        onWrong(option);
                    }
                },
            }, render(option));
            return btn;
        }));
    }

    // "Two more to find!" / "One more to find!"
    const moreToFind = (left) => `${LS.ui.capitalise(LS.ui.NUMBER_WORDS[left])} more to find!`;

    return { findAllRow, moreToFind };
})();
