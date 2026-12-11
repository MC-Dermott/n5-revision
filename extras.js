/* Hand-written lesson material that sits on top of the notes exported from the app.
   One entry per topic id; `parts` follow the order of that topic's lesson parts and are matched
   by `skill`. A topic with no entry still gets the full lesson layout, just without these. */
(function () {
  const svg = (box, label, body) =>
    `<svg viewBox="${box}" role="img" aria-label="${label}" class="drawing">${body}</svg>`;
  const line = (x1, y1, x2, y2, cls = "ink") => `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const text = (x, y, t, anchor = "middle", cls = "") => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${t}</text>`;
  const path = (d, cls = "ink") => `<path class="${cls}" d="${d}"/>`;

  window.EXTRAS = {
    "geometry-and-measure-pythagoras-theorem": {
      summary: "Some triangles have a square corner. If you know 2 sides, you can find the third side.",
      realWorld: "Builders use it to check a corner is square. You can use it to find how long a ramp or ladder needs to be.",
      art: svg("0 0 240 150", "A right-angled triangle", path("M30 120 H200 V30 Z", "fill") + path("M186 120 V106 H200") +
        text(115, 140, "a") + text(212, 80, "b", "start") + text(102, 66, "c = ?", "middle", "hi")),
      canDo: [
        "Find the longest side (the hypotenuse).",
        "Work out a missing side.",
        "Find the height and area of a triangle with 2 equal sides.",
        "Use this as one step in a bigger question."
      ],
      glossary: {
        "hypotenuse": "The longest side. It is across from the square corner.",
        "right angle": "A square corner (90°).",
        "isosceles": "A triangle with 2 sides the same length.",
        "perimeter": "The distance all the way round the outside."
      },
      parts: [
        {
          skill: "Finding the Hypotenuse",
          big: "The two small squares add up to the big square.",
          sim: "squares",
          keyIdea: "Square, add, square root. Your answer is the longest side.",
          why: ["Should my answer be the biggest?",
            "Yes. The side across from the square corner is always the longest. If your answer is smaller than another side, check your sum."],
          predict: [{q: "The path goes corner to corner. What do you do with 80² and 45²?",
            options: ["Add them", "Subtract them", "Multiply them"], answer: 0,
            note: "The path is across from the square corner. So it is the longest side."}]
        },
        {
          skill: "Finding a Shorter Side",
          big: "If you know the longest side, take away to find a short side.",
          figure: svg("0 0 260 170", "A ladder leaning against a wall",
            line(190, 15, 190, 140, "ink thick") + line(20, 140, 235, 140, "ink thick") + line(125, 140, 190, 30, "accent thick") +
            path("M176 140 V126 H190") + text(135, 75, "6.5 m", "end") + text(157, 158, "1.8 m") + text(200, 85, "h = ?", "start", "hi")),
          caption: "The ladder is the longest side. The square corner is between the wall and the ground.",
          keyIdea: "Longest side squared goes first. Then take away.",
          why: ["Which number goes first?",
            "The bigger one: the longest side squared. The other way gives a minus number, and √ will not work."],
          predict: [{q: "Which one is the longest side?",
            options: ["6.5 m, the ladder", "1.8 m, along the ground", "The height up the wall"], answer: 0,
            note: "So you take away: 6.5² − 1.8²."}]
        },
        {
          skill: "Isosceles Triangles: Height and Area",
          big: "Cut this triangle down the middle. You get 2 triangles with square corners.",
          figure: svg("0 0 260 170", "An isosceles triangle split by its height",
            path("M40 135 L130 20 L220 135 Z", "fill") + line(130, 20, 130, 135, "accent dash") + path("M130 121 H144 V135") +
            text(75, 70, "10 m") + text(188, 70, "10 m") + text(85, 155, "6 m") + text(175, 155, "6 m") + text(125, 100, "h", "end", "hi")),
          caption: "Use half the base to find the height. Use the whole base for the area.",
          keyIdea: "Half the base. Find the height. Then half × base × height.",
          why: ["Why not use the sloping side as the height?",
            "The height goes straight up. The sloping side leans, so it is longer than the height."],
          predict: [{q: "Which 2 lengths give you the height?",
            options: ["10 m and 6 m", "10 m and 12 m", "12 m and 6 m"], answer: 0,
            note: "The sloping side (10 m) and half the base (6 m)."}]
        },
        {
          skill: "Pythagoras in a Problem",
          big: "Finding the side is often only step 1. Read what the question wants next.",
          figure: svg("0 0 260 160", "A triangular paddock",
            path("M35 125 H210 V25 Z", "fill") + path("M196 125 V111 H210") + text(122, 145, "40 m") + text(218, 80, "25 m", "start") +
            text(105, 65, "?", "middle", "hi")),
          caption: "A fence goes all the way round. So you need all 3 sides.",
          keyIdea: "Check what the question asks at the end. Round up when buying rolls.",
          why: ["Why 12 rolls and not 11?",
            "11 rolls give only 110 m. The fence needs 112.17 m. So you need 12."],
          predict: [{q: "You found the third side. What is next?",
            options: ["Find the perimeter", "Find the area", "Multiply the side by £34.50"], answer: 0,
            note: "A fence goes round the edge, so add all 3 sides."}]
        },
        {
          skill: "Two Right-angled Triangles",
          big: "Do the triangle you know most about first. Use its answer in the other one.",
          figure: svg("0 0 300 165", "A harbour, a lighthouse and two boat positions",
            path("M35 130 H270 M35 130 V30 L170 130 M35 30 L270 130") + path("M35 116 H49 V130") +
            text(25, 145, "H") + text(35, 20, "Lighthouse") + text(170, 148, "A") + text(272, 148, "B") +
            text(28, 85, "450 m", "end") + text(105, 75, "750 m", "start") + text(222, 148, "300 m") + text(180, 85, "?", "middle", "hi")),
          caption: "Both triangles share the side from the lighthouse down to H.",
          keyIdea: "For each triangle ask: is the missing side the longest? Yes: add. No: take away.",
          why: ["Why not use 750 and 300 together?",
            "They are not 2 sides of the same square-cornered triangle. First find H to A. Then add 300 m."],
          predict: [{q: "What do you find first?",
            options: ["The distance from H to A", "The distance from B to the lighthouse", "750² + 300²"], answer: 0,
            note: "Then add 300 m and use the big triangle."}]
        }
      ]
    }
  };

  /* Interactive: squares drawn on the three sides of a triangle the pupil can resize. */
  window.SIMS = {
    squares(box) {
      box.innerHTML = `<h3>Try it: squares on the sides</h3>
        <label class="slider">Side a <input type="range" min="3" max="12" value="4" data-k="a"> <b></b></label>
        <label class="slider">Side b <input type="range" min="3" max="12" value="3" data-k="b"> <b></b></label>
        <div class="stage"></div><p class="sum" aria-live="polite"></p>
        <p class="soft small">Move the sliders. The 2 small squares always add up to the big one.</p>`;
      const [ia, ib] = box.querySelectorAll("input");
      const draw = () => {
        const a = +ia.value, b = +ib.value, s = 10, A = a * s, B = b * s;
        const c2 = a * a + b * b, c = Math.sqrt(c2), shown = Number.isInteger(c) ? c : c.toFixed(2);
        ia.nextElementSibling.textContent = a;
        ib.nextElementSibling.textContent = b;
        box.querySelector(".stage").innerHTML = svg(`${-B - 12} ${-(A + B) - 12} ${A + 2 * B + 24} ${2 * A + B + 24}`, `Right-angled triangle with sides ${a}, ${b} and ${shown}`,
          `<rect class="sqa" x="0" y="0" width="${A}" height="${A}"/><rect class="sqb" x="${-B}" y="${-B}" width="${B}" height="${B}"/>` +
          path(`M${A} 0 L0 ${-B} L${B} ${-B - A} L${A + B} ${-A} Z`, "sqc") + path(`M0 0 H${A} L0 ${-B} Z`, "fill") +
          text(A / 2, A / 2 + 5, `${a}² = ${a * a}`) + text(-B / 2, -B / 2 + 5, `${b}² = ${b * b}`) +
          text((A + B) / 2, -(A + B) / 2 + 5, `c² = ${c2}`, "middle", "hi"));
        // the drawing is zoomed to fit, so size the labels to the zoom
        box.querySelectorAll(".stage text").forEach(t => { t.style.fontSize = `${(A + 2 * B + 24) * 0.036}px`; });
        box.querySelector(".sum").innerHTML = `${a}² + ${b}² = ${a * a} + ${b * b} = <strong>${c2}</strong>, so c = √${c2} = <strong>${shown}</strong>`;
      };
      ia.addEventListener("input", draw);
      ib.addEventListener("input", draw);
      draw();
    }
  };
})();
