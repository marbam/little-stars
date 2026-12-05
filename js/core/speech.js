// Spoken instructions using the browser's built-in text-to-speech, since the player can't read yet.
window.LS = window.LS || {};

LS.speech = (function () {
    const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
    let voice = null;
    let enabled = true;
    const otherVoices = {}; // language code (e.g. 'es') -> voice, for the odd word in another language

    // Prefer a friendly British voice. Edge's "Natural" voices sound best.
    function chooseVoice() {
        if (!synth) return;
        const voices = synth.getVoices();
        if (!voices.length) return;
        const british = voices.filter((v) => /^en[-_]GB/i.test(v.lang));
        const pool = british.length ? british : voices.filter((v) => /^en/i.test(v.lang));
        const preferences = [/Natural/i, /Google UK English Female/i, /Libby|Sonia|Maisie|Hazel|Susan/i, /Female/i];
        for (const pattern of preferences) {
            const match = pool.find((v) => pattern.test(v.name));
            if (match) { voice = match; return; }
        }
        voice = pool[0] || voices[0];
    }

    // A voice for another language, e.g. voiceFor('es'): Spain's Spanish first, nicest voices first.
    function voiceFor(lang) {
        if (!synth) return null;
        if (otherVoices[lang] !== undefined) return otherVoices[lang];
        const voices = synth.getVoices();
        if (!voices.length) return null; // not loaded yet: don't remember the answer
        const pool = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang + '-') || v.lang.toLowerCase() === lang);
        const order = [(v) => /Natural/i.test(v.name) && /-ES$/i.test(v.lang), (v) => /-ES$/i.test(v.lang), (v) => /Natural/i.test(v.name), () => true];
        let found = null;
        for (const test of order) { found = pool.find(test); if (found) break; }
        otherVoices[lang] = found || null;
        return otherVoices[lang];
    }

    if (synth) {
        chooseVoice();
        synth.onvoiceschanged = () => { chooseVoice(); Object.keys(otherVoices).forEach((k) => delete otherVoices[k]); };
    }

    // Speaks the text, cutting off anything already being said. Resolves when finished.
    // Pass a language (e.g. 'es') to use that language's voice; check hasVoice() first, as there may not be one.
    function say(text, lang) {
        return new Promise((resolve) => {
            if (!synth || !enabled || !text) { resolve(); return; }
            synth.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            const v = lang ? voiceFor(lang) : voice;
            if (v) { utterance.voice = v; utterance.lang = v.lang; } else utterance.lang = lang || 'en-GB';
            utterance.rate = 0.9;
            utterance.pitch = 1.1;
            let finished = false;
            const done = () => { if (!finished) { finished = true; resolve(); } };
            utterance.onend = done;
            utterance.onerror = done;
            setTimeout(done, 1500 + text.length * 120); // safety net if the browser never fires onend
            synth.speak(utterance);
        });
    }

    return {
        say,
        hasVoice: (lang) => !!voiceFor(lang),
        stop() { if (synth) synth.cancel(); },
        setEnabled(value) { enabled = value; if (!value && synth) synth.cancel(); },
    };
})();
