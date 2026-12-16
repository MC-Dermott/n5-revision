/* Plain-English lesson explanations, part 3. See plain_lessons_1.js for the format. */
(function () {
  const P = (id, list) => { window.PLAIN[id] = list; };

  const circle = `def The circumference is the distance round a circle.
      def The diameter goes all the way across. The radius goes half way.
      = circumference = π × diameter`;
  P("geometry-and-measure-perimeter", [
    [`def Perimeter is the distance all the way round the outside.
      Write down all 4 sides.
      Add them.
      Write the units.
      eg 5 m by 3 m: 5 + 3 + 5 + 3 = 16 m`,
      "Add all 4 sides, not just 2."],
    [`Find the missing sides first.
      The flat sides at the top add up to the flat side at the bottom.
      The upright sides on one side add up to the upright side on the other.
      Add all 6 sides.`,
      "Tick each side as you add it. An L-shape has 6."],
    [`${circle}
      Got the radius? Double it first.
      eg radius 5 cm: diameter 10 cm. 3.14 × 10 = 31.4 cm`,
      "Do not use π × r × r. That is area."],
    [`${circle}
      Half circle: find the circumference, then ÷ 2.
      For all the way round, add the straight edge (the diameter).`,
      "Do not forget the straight edge."],
    [`${circle}
      Quarter circle: find the circumference, then ÷ 4.
      For all the way round, add the 2 straight edges (2 × radius).`,
      "Double the radius to get the diameter before you start."],
    [`! Walk round the outside of the shape in your head.
      Work out each curved edge.
      Add the curved edges and the straight edges.
      ! Lines inside the shape do not count.`,
      "Find the distance round, not the area. Tick each edge as you add it."],
    [`Find the distance round.
      Divide by the length of one piece.
      Round UP. You cannot buy part of a piece.
      Times by the price.
      eg 81 ÷ 5 = 16.2, so buy 17.`,
      "Round up before you work out the cost."]
  ]);

  const circleArea = `def Area is the space inside.
      = area of a circle = π × radius × radius
      Got the diameter? Halve it first.`;
  P("geometry-and-measure-area", [
    [`def Area is the space inside a shape. It is measured in squares, like m².
      = rectangle: length × breadth
      = triangle: half × base × height
      = The height goes straight up from the base.`,
      "Halve it for a triangle. The sloping side is not the height."],
    [circleArea, "Use the radius, not the diameter."],
    [`${circleArea}
      Half circle: then ÷ 2.
      For a cost, times by the price of 1 m².`,
      "Halve the diameter first, then halve the area."],
    [`${circleArea}
      Quarter circle: then ÷ 4.
      For a cost, times by the price of 1 m².`,
      "Divide by 4, not 2."],
    [`Split the shape into shapes you know.
      Find the area of each one.
      Add the parts. Take away any holes, such as windows.
      For a cost, times by the price of 1 m².`,
      "Think: is this part added on, or cut out?"],
    [`Find the area.
      Divide by what one bag or tin covers.
      Round UP. You cannot buy part of a bag.
      Times by the price.`,
      "81 ÷ 5 = 16.2, so you need 17 bags, not 16."]
  ]);

  P("geometry-and-measure-volume", [
    [`def Volume is the space inside a solid.
      def A prism has the same shape all the way along.
      Find the area of the end.
      Times by the length.
      = 1 litre = 1000 cm³    1 m³ = 1000 litres`,
      "cm³ to litres: ÷ 1000. m³ to litres: × 1000."],
    [`! A cylinder is shaped like a tin can.
      = volume = π × radius × radius × height
      Got the diameter? Halve it first.
      Round to 2 numbers after the dot.`,
      "Use the radius. If it is not full, use the height of the liquid."],
    [`! A sphere is a ball. A cone is shaped like an ice cream cone.
      = ball: 4 ÷ 3 × π × r × r × r
      = cone: 1 ÷ 3 × π × r × r × height
      = r is the radius: half the diameter.
      = A hemisphere is half a ball, so ÷ 2.`,
      "Use r three times for a ball. Write the units."],
    [`Split the solid into shapes you know.
      Find the volume of each.
      Add the parts. Take away any empty space or holes.
      Write the units.`,
      "Check the height of each part. The total height may include a ball on top."],
    [`Change the volume to litres.
      Divide by the size of one bottle.
      Need enough bottles? Round UP.
      How many FULL bottles? Round DOWN.`,
      "cm³ ÷ 1000 gives litres. m³ × 1000 gives litres."]
  ]);

  P("geometry-and-measure-gradient", [
    [`def Gradient tells you how steep a slope is. Bigger number means steeper.
      = gradient = height up ÷ distance along
      Write it as a fraction.
      Make the fraction as simple as you can.
      eg up 3, along 4: gradient 3/4`,
      "Up goes on TOP. Along goes on the bottom."],
    [`Make both lengths the same unit first.
      = 1 m = 100 cm    1 cm = 10 mm    1 km = 1000 m
      Write the change down. It gets a mark.
      Then height ÷ distance along.`,
      "12 m and 180 cm cannot be used together. Change one first."],
    [`! Sometimes you get two heights above the sea.
      Take the lower one from the higher one. That is the height up.
      Draw a sketch.
      Then height up ÷ distance along.`,
      "Use the difference between the heights, not one height on its own."],
    [`Change each gradient to a decimal (top ÷ bottom).
      Compare the two numbers.
      Write a sentence saying which is steeper, or if it is allowed.`,
      "Show both numbers. An answer with no working gets no mark."],
    [`! If you are given the sloping length, you need Pythagoras first.
      The sloping length is the longest side.
      TAKE AWAY the squares to find the missing side.
      Then height ÷ distance along.`,
      "Do not use the sloping length as the distance along."]
  ]);

  P("geometry-and-measure-container-packing", [
    [`Divide the length of the container by the length of a box.
      Round DOWN. Part of a box does not fit.
      Do the same for the width and the height.
      TIMES the three numbers.`,
      "Do not divide one volume by the other. There are gaps. Do not add the three numbers."],
    [`! You can turn a box round on the floor. "This way up" means the height stays the same.
      Work it out one way.
      Turn the box and work it out again.
      Pick the bigger answer.`,
      "Always try both ways."],
    [`Make all lengths the same unit first.
      = 1 m = 100 cm    1 cm = 10 mm
      Work out each container.
      Compare them.`,
      "Do not add the two containers together."],
    [`! A round tin needs a square space as wide as the tin.
      Divide the length and width by the distance across the tin.
      Divide the height by the height of the tin.
      ! Flat things in one layer: try both ways, and times two numbers.`,
      "Do not divide volumes. Round tins leave big gaps."],
    [`Divide the total by how many fit in one.
      Round UP. A part-full box still has to be sent.
      eg 20.64 boxes means 21 boxes.`,
      "Round up before you work out the cost."]
  ]);

  P("numeracy-probability", [
    [`def Probability is the chance of something happening.
      = It goes from 0 (cannot happen) to 1 (must happen).
      = chance = number you want ÷ total number
      Make the fraction simpler.
      = For both of two separate things to happen, times the two chances.
      ! For two dice, draw a table of all the totals.`, ""]
  ]);
  P("finance-and-statistics-simple-interest", [
    [`def Interest is extra money the bank pays you, or that you pay back on a loan.
      = interest = start money × rate × years ÷ 100
      eg £200 at 3% for 2 years: 200 × 3 × 2 ÷ 100 = £12`, ""]
  ]);
  P("finance-and-statistics-hire-purchase", [
    [`def Hire purchase means paying for something bit by bit.
      ! You pay a deposit first, then the same amount each month.
      Times the monthly payment by the number of months.
      Add the deposit.
      Add any last payment.
      ! This is the total. It costs more than paying all at once.
      ! To find a missing payment, take the parts you know away from the total.`, ""]
  ]);
  P("finance-and-statistics-wages", [
    [`def Overtime means extra hours. They are often paid at a higher rate.
      = time and a half = pay for 1 hour × 1.5
      = double time = pay for 1 hour × 2
      Normal pay = hourly pay × normal hours.
      Overtime pay = overtime rate × extra hours.
      Add them. This is gross pay.
      ! Net pay is what is left after tax, NI and pension are taken off.`, ""]
  ]);
  P("finance-and-statistics-commission", [
    [`def Commission is extra pay for selling things. It is a percentage of the sales.
      Take the target away from the sales.
      Find the percentage of what is left.
      Add it to the normal pay.
      eg sales £5000, target £3000, rate 2%: 2% of £2000 = £40`, ""]
  ]);

  P("finance-and-statistics-statistical-graphs", [
    [`! These charts have 2 bars side by side.
      First, work out what one small square is worth.
      Read the bars you need.
      Then add, take away or compare.`, ""],
    [`! In a stacked bar, one part sits on top of another.
      = part = top of the part − bottom of the part
      eg a part goes from 10 to 30. It is worth 20.`,
      "Do not just read the top number for an upper part."],
    [`def A conversion graph changes one unit into another.
      Start at the number you know.
      Go to the line.
      Then go across or down to read the answer.
      ! Number too big for the graph? Read a smaller one and times it up.`, ""],
    [`! The stem is the tens. The leaf is the units. So 2 | 5 means 25.
      Put the leaves in order, smallest first.
      Add a key.
      Count the leaves to find how many numbers there are.`, ""]
  ]);
  P("geometry-and-measure-area-of-a-circle", [
    [`${circleArea}
      eg radius 3 cm: 3.14 × 3 × 3 = 28.26 cm²`, ""]
  ]);
  P("geometry-and-measure-time-zones", [
    [`def GMT is the time in the UK in winter.
      ! GMT+3 means 3 hours later than GMT. GMT−5 means 5 hours earlier.
      Change the time you know into GMT first (do the opposite).
      Then add or take away for the new place.`, ""]
  ]);
  P("geometry-and-measure-tolerance", [
    [`def Tolerance is how far a size is allowed to be wrong.
      = smallest = target − tolerance
      = biggest = target + tolerance
      ! For a percentage tolerance, find that percentage of the target first.
      ! Make the units match.
      Count how many are between the smallest and biggest. Sizes right on the limit count.`, ""]
  ]);
  P("core-skills-rounding", [
    [`Find the digit you are rounding to.
      Look at the digit on its right.
      5 or more: round up. 4 or less: leave it.
      Whole numbers: put zeros after. Decimals: remove the rest.
      eg 347 to the nearest ten is 350`, ""]
  ]);
  P("core-skills-simplifying-fractions", [
    [`Find the biggest number that divides into the top and the bottom.
      Divide the top by it.
      Divide the bottom by it.
      eg 8/12: divide both by 4 to get 2/3`, ""]
  ]);
  P("core-skills-mixed-fractions", [
    [`def A mixed number has a whole number and a fraction, like 3 and 1/2.
      To make it top-heavy: whole number × bottom, then add the top.
      Write that over the bottom number.
      eg 3 and 1/2: 3 × 2 + 1 = 7, so 7/2
      ! To go back: top ÷ bottom. The left-over goes on top.`, ""]
  ]);
  P("core-skills-fractions-and-percentages-of-shapes", [
    [`Count all the equal parts.
      Count the shaded parts.
      = fraction = shaded ÷ all
      Percentage: change the fraction to a decimal, then × 100.
      ! For a shaded area: find the area of 1 part, then times by how many are shaded.`, ""]
  ]);
  P("core-skills-reading-scales", [
    [`Find two numbers next to each other on the scale.
      Find the difference between them.
      Count the gaps between them.
      Difference ÷ gaps = what 1 small gap is worth.
      Count on from a number to the arrow.`, ""],
    [`! Some instruments have two scales, one for each unit. A thermometer can show °C and °F.
      Find the scale for the unit you are given.
      Find the scale for the unit you are asked for.
      On that scale, work out what 1 small gap is worth.
      Follow the needle (or the red line) across to that scale.
      Count on from the nearest number. Write the reading with its unit.`,
      "Do not read the scale you were given. A reading very close to yours is accepted."]
  ]);
  const places = last => `Find the digit you are rounding to.
      Look at the digit on its right.
      5 or more: round up. 4 or less: leave it.
      ${last}`;
  P("rounding-decimal-places", [
    [`! Decimal places are the digits after the dot.\n${places("Remove all the digits after it.")}\neg 3.476 to 2 decimal places is 3.48`, ""]
  ]);
  P("rounding-rounding-money", [
    [`! Money has 2 digits after the dot: pounds and pence.\n${places("Remove the rest.")}\neg £4.1267 is £4.13`, ""]
  ]);
  P("rounding-significant-figures", [
    [`! Significant figures are counted from the first digit that is not 0.\nCount along as many digits as you are asked for.\nLook at the digit on its right.\n5 or more: round up.\nPut zeros in front of the dot to keep the number the same size.\neg 4567 to 2 significant figures is 4600`, ""]
  ]);

  /* Turn the plain text into the site's HTML. Definitions, key rules and methods (the numbered steps) each get a
     coloured box, as on the S3 Physics site. Lines of one kind that follow each other share a box. */
  const box = (kind, name, inner) => `<div class="keybox ${kind}"><span class="keytag">${name}</span>${inner}</div>`;
  const html = text => {
    let out = "", items = [], kind = "";
    const flush = () => {
      const paras = items.map(x => `<p>${x}</p>`).join(""), list = `<ol>${items.map(x => `<li>${x}</li>`).join("")}</ol>`;
      if (kind === "def") out += box("def", items.length > 1 ? "Definitions" : "Definition", paras);
      else if (kind === "rule") out += box("rule", "Key rule", paras);
      else if (kind === "how") out += items.length > 1 ? box("how", "Method", list) : paras;   // one line is not a method
      items = []; kind = "";
    };
    const add = (k, line) => { if (k !== kind) flush(); kind = k; items.push(line); };
    for (const line of text.split("\n").map(s => s.trim()).filter(Boolean)) {
      if (line.startsWith("def ")) add("def", line.slice(4));
      else if (line.startsWith("= ")) add("rule", line.slice(2));
      else if (line.startsWith("! ")) { flush(); out += `<p>${line.slice(2)}</p>`; }
      else if (line.startsWith("eg ")) { flush(); out += `<p class="eg"><em>For example:</em> ${line.slice(3)}</p>`; }
      else add("how", line);
    }
    flush();
    return out;
  };

  P("numeracy-calculations-and-formulae", [
    [`! Some sums have more than one step. Do them in the right order.
      Brackets first.
      Then multiply and divide.
      Then add and subtract. Go from left to right.
      eg 27.2 − 4.6 × 3 + 4.7. Do 4.6 × 3 = 13.8 first. Then 27.2 − 13.8 + 4.7 = 18.1
      ! Using a formula? Use the same order.
      Write the formula.
      Check the units. Change them first if they do not match.
      = cm to m: ÷ 100
      = minutes to seconds: × 60
      Put the numbers in. Work it out. Write the unit.
      ! Lines and gaps: 5 lines have only 4 gaps between them.
      = length = lines × line length + gaps × gap length`,
      "Do not work from left to right only. Multiply and divide first."]
  ]);

  P("finance-and-statistics-budgeting-saving-and-costs", [
    [`! Write down every cost. Some costs repeat. 4 nights at £90 is 4 × £90.
      Add up all the costs.
      ! A fee in % is a % of the price. 1.5% of £85,800 is 0.015 × 85,800.
      ! Saving up: weeks = total cost ÷ saved each week.
      Always round UP to a whole week.
      ! Cheapest choice: work out the total for each one. Then compare.
      Leave out any choice that does not fit what is asked.
      ! Special offers: work out the price with the offer for the number you need.
      ! Profit: money needed = cost + profit. Price of one = money needed ÷ number sold.
      Round UP so you do make the profit.`,
      "Count things that come twice, like 2 wheels. Show the total for each choice."]
  ]);

  P("geometry-and-measure-scale-drawings-and-bearings", [
    [`def A scale of 1 cm : 10 km means 1 cm on the drawing is 10 km for real.
      = Real to drawing: ÷ the scale
      = Drawing to real: × the scale
      def A bearing is an angle from North. Turn clockwise. Write 3 figures. 45° is 045°.
      = To go back, turn round. The bearing changes by 180°.
      Less than 180°? Add 180°.
      180° or more? Take away 180°.
      eg 065° back is 245°.
      ! Drawing a journey: draw a North line at every corner. Measure from that line.`,
      "Measure the bearing from North at the right corner. Write 3 figures."]
  ]);

  P("geometry-and-measure-task-precedence-diagrams", [
    [`def A job is split into tasks. Some tasks cannot start until others finish.
      In the table, the preceding task is the one that must finish first.
      None means the task can start straight away.
      ! In the diagram each task is a box. The letter is on top. The time is below.
      An arrow goes from a task to the next task that needs it.
      ! To find the minimum time:
      Find every route through the diagram.
      Add up the times on each route.
      Pick the LONGEST total.
      eg A 4, B 6, C 3, D 2. A, B, D is 12. A, C, D is 9. Minimum time is 12.`,
      "Use the longest route, not the shortest. The job is not done until the slowest route is done.",
    ]
  ]);

  P("geometry-and-measure-reading-scales-and-tables", [
    [`! A dial or thermometer can have 2 scales. Read the one you are asked for.
      Find two numbers next to each other on that scale.
      Work out what one small gap is worth. Take one from the other, then ÷ the number of gaps.
      Follow the needle across. Count the gaps from the nearest number.
      Write the reading with its unit.`,
      "Do not read the scale you were already given."],
    [`! To read a table, find the right row and the right column.
      The answer is where they meet.
      Use every number you need. Then work out the answer.
      ! A table of points: find the highest row you reach.
      A smaller time is better. A bigger distance is better.`,
      "Check the row and the column. Check the units."]
  ]);

  /* Swap the lesson notes on the page for the plain ones. Examples (the actual questions) are not changed. */
    /* One lesson each for fractions and rounding (see restructure.py): join the notes of the lessons that were merged, and drop the shapes lesson. */
  const join = (into, from) => { window.PLAIN[into] = [].concat(window.PLAIN[into] || [], ...from.map(id => window.PLAIN[id] || [])); from.forEach(id => delete window.PLAIN[id]); };
  join("core-skills-rounding", ["rounding-decimal-places", "rounding-rounding-money", "rounding-significant-figures"]);
  join("core-skills-simplifying-fractions", ["core-skills-mixed-fractions"]);
  delete window.PLAIN["core-skills-fractions-and-percentages-of-shapes"];

  /* A lesson cut out of a longer one (restructure.py SPLIT_LESSONS) takes its notes from the sections it kept. */
  for (const l of (window.BANK || {}).lessons || []) {
    if (l.from && window.PLAIN[l.from]) window.PLAIN[l.id] = l.fromIdx.map(i => window.PLAIN[l.from][i] || []);
  }
  for (const l of (window.BANK || {}).lessons || []) if (l.from) delete window.PLAIN[l.from];

  window.usePlainLessons = bank => {
    for (const lesson of bank.lessons) {
      const plain = window.PLAIN[lesson.id];
      if (!plain) continue;
      lesson.sections.forEach((section, i) => {
        const [teach, warning] = plain[i] || [];
        if (teach !== undefined) section.teach = teach ? html(teach) : "";
        if (warning !== undefined) section.warnings = warning ? [`<p>${warning}</p>`] : [];
      });
    }
  };
  if (window.BANK) window.usePlainLessons(window.BANK);
})();
