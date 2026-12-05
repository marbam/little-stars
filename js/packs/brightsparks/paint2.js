// Colour in more: the same colouring as Colour in (Starter pack), with bigger pictures of about 22–25 parts each.
// Uses the colouring engine from starter/paint.js.
(function () {
    const { starPoints } = LS.ui;
    const { R } = LS.colourIn;

    // A flower's petals as one shape: n rounded petals around (cx, cy).
    function petals(cx, cy, size, n = 6) {
        const at = (r, a) => (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
        const step = (2 * Math.PI) / n;
        let d = 'M' + at(size * 0.4, -Math.PI / 2);
        for (let i = 0; i < n; i++) {
            const a = -Math.PI / 2 + i * step;
            d += ` C${at(size * 1.25, a + step * 0.1)} ${at(size * 1.25, a + step * 0.9)} ${at(size * 0.4, a + step)}`;
        }
        return d + ' Z';
    }

    // An octopus arm: from under the head at x `from` down to a curled tip at x `to`.
    function arm(from, to, bend) {
        return `M${from - 13} 165 C${from - 13 + bend} 210 ${to - 12 - bend} 232 ${to - 7} 266 Q${to} 284 ${to + 7} 266`
            + ` C${to + 12 - bend} 232 ${from + 13 + bend} 210 ${from + 13} 165 Z`;
    }

    // Regions are drawn in order, so later ones sit on top. Every region is its own paintable area.
    const PICTURES = [
        {
            name: 'castle',
            regions: [
                R('rect', { x: 0, y: 0, width: 400, height: 300 }), // sky
                R('circle', { cx: 32, cy: 38, r: 22 }), // sun
                R('path', { d: 'M150 62 C132 62 132 40 150 40 C152 22 180 20 186 36 C196 20 224 26 222 44 C238 44 238 62 222 62 Z' }), // cloud
                R('path', { d: 'M0 236 Q200 214 400 236 V300 H0 Z' }), // grass
                R('rect', { x: 30, y: 262, width: 340, height: 24, rx: 12 }), // moat
                R('rect', { x: 120, y: 150, width: 160, height: 100 }), // castle wall
                R('rect', { x: 140, y: 132, width: 26, height: 20 }), // battlements
                R('rect', { x: 187, y: 132, width: 26, height: 20 }),
                R('rect', { x: 234, y: 132, width: 26, height: 20 }),
                R('rect', { x: 60, y: 110, width: 70, height: 140 }), // left tower
                R('rect', { x: 270, y: 110, width: 70, height: 140 }), // right tower
                R('rect', { x: 93, y: 18, width: 5, height: 40 }), // flagpole
                R('polygon', { points: '98,18 130,27 98,36' }), // flag
                R('rect', { x: 303, y: 18, width: 5, height: 40 }), // flagpole
                R('polygon', { points: '308,18 340,27 308,36' }), // flag
                R('polygon', { points: '50,112 95,48 140,112' }), // left roof
                R('polygon', { points: '260,112 305,48 350,112' }), // right roof
                R('path', { d: 'M85 175 V152 Q95 136 105 152 V175 Z' }), // tower window
                R('path', { d: 'M295 175 V152 Q305 136 315 152 V175 Z' }), // tower window
                R('circle', { cx: 200, cy: 178, r: 13 }), // round window
                R('path', { d: 'M172 250 V208 Q200 174 228 208 V250 Z' }), // door
                R('polygon', { points: '172,250 228,250 246,290 154,290' }), // drawbridge
                R('circle', { cx: 22, cy: 250, r: 15 }), // bush
                R('circle', { cx: 380, cy: 250, r: 15 }), // bush
            ],
        },
        {
            name: 'farm',
            regions: [
                R('rect', { x: 0, y: 0, width: 400, height: 300 }), // sky
                R('circle', { cx: 52, cy: 46, r: 26 }), // sun
                R('path', { d: 'M110 70 C92 70 92 48 110 48 C112 30 140 28 146 44 C156 28 184 34 182 52 C198 52 198 70 182 70 Z' }), // cloud
                R('path', { d: 'M0 172 Q100 122 200 166 Q300 116 400 160 V300 H0 Z' }), // hill
                R('path', { d: 'M0 214 Q200 194 400 214 V300 H0 Z' }), // field
                R('rect', { x: 168, y: 128, width: 14, height: 52 }), // tree trunk
                R('circle', { cx: 175, cy: 116, r: 28 }), // tree leaves
                R('rect', { x: 236, y: 110, width: 118, height: 100 }), // barn
                R('polygon', { points: '224,112 295,58 366,112' }), // barn roof
                R('rect', { x: 283, y: 118, width: 24, height: 22 }), // hayloft window
                R('rect', { x: 272, y: 152, width: 46, height: 58 }), // barn door
                R('rect', { x: 78, y: 186, width: 9, height: 26 }), // exhaust pipe
                R('rect', { x: 110, y: 166, width: 52, height: 48, rx: 4 }), // tractor cab
                R('rect', { x: 118, y: 174, width: 36, height: 26, rx: 3 }), // cab window
                R('rect', { x: 56, y: 210, width: 108, height: 40, rx: 8 }), // tractor body
                R('circle', { cx: 140, cy: 254, r: 30 }), // big wheel
                R('circle', { cx: 140, cy: 254, r: 11 }), // hub
                R('circle', { cx: 76, cy: 262, r: 21 }), // small wheel
                R('circle', { cx: 76, cy: 262, r: 8 }), // hub
                R('rect', { x: 290, y: 258, width: 9, height: 28, rx: 3 }), // sheep legs
                R('rect', { x: 326, y: 258, width: 9, height: 28, rx: 3 }),
                R('path', { d: 'M280 250 Q274 230 293 228 Q301 214 318 222 Q335 214 343 230 Q359 236 351 252 Q355 270 335 268 Q321 278 305 268 Q285 274 280 250 Z' }), // wool
                R('ellipse', { cx: 272, cy: 240, rx: 14, ry: 18 }), // sheep's head
                R('ellipse', { cx: 260, cy: 232, rx: 9, ry: 5 }), // ear
            ],
        },
        {
            name: 'garden',
            regions: [
                R('rect', { x: 0, y: 0, width: 400, height: 300 }), // sky
                R('circle', { cx: 350, cy: 48, r: 26 }), // sun
                R('path', { d: 'M60 66 C42 66 42 44 60 44 C62 26 90 24 96 40 C106 24 134 30 132 48 C148 48 148 66 132 66 Z' }), // cloud
                R('path', { d: 'M0 210 Q200 192 400 210 V300 H0 Z' }), // grass
                R('rect', { x: 86, y: 160, width: 7, height: 112 }), // stem
                R('path', { d: 'M90 236 Q62 210 50 226 Q66 246 90 236 Z' }), // leaf
                R('path', { d: petals(90, 150, 34) }), // petals
                R('circle', { cx: 90, cy: 150, r: 13 }), // middle
                R('rect', { x: 176, y: 200, width: 7, height: 74 }), // stem
                R('path', { d: petals(180, 194, 24, 5) }), // petals
                R('circle', { cx: 180, cy: 194, r: 9 }), // middle
                R('rect', { x: 316, y: 168, width: 7, height: 104 }), // stem
                R('path', { d: 'M320 240 Q348 214 360 230 Q344 250 320 240 Z' }), // leaf
                R('path', { d: petals(320, 160, 30, 8) }), // petals
                R('circle', { cx: 320, cy: 160, r: 12 }), // middle
                R('ellipse', { cx: 222, cy: 92, rx: 26, ry: 20, transform: 'rotate(-30 222 92)' }), // wings
                R('ellipse', { cx: 268, cy: 92, rx: 26, ry: 20, transform: 'rotate(30 268 92)' }),
                R('ellipse', { cx: 230, cy: 124, rx: 17, ry: 13, transform: 'rotate(30 230 124)' }),
                R('ellipse', { cx: 260, cy: 124, rx: 17, ry: 13, transform: 'rotate(-30 260 124)' }),
                R('circle', { cx: 220, cy: 90, r: 7 }), // wing spots
                R('circle', { cx: 270, cy: 90, r: 7 }),
                R('ellipse', { cx: 245, cy: 108, rx: 6, ry: 26 }), // butterfly body
                R('circle', { cx: 245, cy: 280, r: 9 }), // pebbles
                R('circle', { cx: 30, cy: 282, r: 9 }),
            ],
        },
        {
            name: 'octopus',
            regions: [
                R('rect', { x: 0, y: 0, width: 400, height: 300 }), // water
                R('path', { d: 'M0 262 Q100 240 200 262 T400 258 V300 H0 Z' }), // sand
                R('path', { d: 'M24 268 Q4 220 26 178 Q38 150 30 118 Q56 148 46 182 Q32 220 48 268 Z' }), // seaweed
                R('path', { d: 'M368 266 Q350 226 368 196 Q378 176 372 150 Q394 176 386 200 Q374 230 390 266 Z' }), // seaweed
                R('ellipse', { cx: 76, cy: 272, rx: 26, ry: 14 }), // rock
                R('polygon', { points: starPoints(330, 274, 20, 8) }), // starfish
                R('ellipse', { cx: 330, cy: 58, rx: 22, ry: 13 }), // little fish
                R('polygon', { points: '350,58 372,46 372,70' }), // its tail
                R('path', { d: arm(160, 82, 30) }), // arms
                R('path', { d: arm(176, 132, 16) }),
                R('path', { d: arm(192, 178, 6) }),
                R('path', { d: arm(208, 224, -6) }),
                R('path', { d: arm(224, 270, -16) }),
                R('path', { d: arm(240, 318, -30) }),
                R('ellipse', { cx: 200, cy: 112, rx: 80, ry: 74 }), // head
                R('circle', { cx: 158, cy: 78, r: 9 }), // spots
                R('circle', { cx: 238, cy: 70, r: 11 }),
                R('circle', { cx: 210, cy: 52, r: 7 }),
                R('circle', { cx: 174, cy: 122, r: 17 }), // eyes
                R('circle', { cx: 226, cy: 122, r: 17 }),
                R('circle', { cx: 177, cy: 125, r: 7 }), // pupils
                R('circle', { cx: 229, cy: 125, r: 7 }),
                R('circle', { cx: 300, cy: 112, r: 9 }), // bubbles
                R('circle', { cx: 312, cy: 84, r: 6 }),
            ],
        },
    ];

    LS.registerGame({
        id: 'paint2',
        title: 'Colour in more',
        icon: '🖍️',
        colour: '#c77dff',
        stars: 0,
        start: (stage, api) => LS.colourIn.start(stage, api, PICTURES),
    });
})();
