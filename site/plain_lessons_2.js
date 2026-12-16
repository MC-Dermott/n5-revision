/* Plain-English lesson explanations, part 2. See plain_lessons_1.js for the format. */
(function () {
  const P = (id, list) => { window.PLAIN[id] = list; };

  P("numeracy-currency-exchange", [
    [`def The exchange rate tells you how much foreign money you get for £1.
      = Pounds to foreign money: × the rate
      = Foreign money to pounds: ÷ the rate
      eg £1 = €1.15. £100 gives 100 × 1.15 = €115.`,
      "Check: £1 buys more than 1 euro. So you should have more euros than pounds."],
    [`Change your pounds into foreign money (×).
      Take away what you spent.
      Change what is left back into pounds (÷).`,
      "Spending abroad is in foreign money. Take it off the foreign money, not the pounds."],
    [`! Some shops only change back whole notes, like €10 notes.
      Change pounds into foreign money (×).
      Take away what you spent.
      Round DOWN to whole notes.
      Change that amount back into pounds (÷).
      eg €64 left: you can only change €60. €4 is left over.`,
      "Always round down. You cannot change money you do not have."],
    [`! You cannot go straight from one foreign money to another. Go through pounds.
      Change pounds to the first money (×).
      Take away what you spent.
      Change what is left back to pounds (÷).
      Change those pounds to the second money (×).`,
      "Go back to pounds first. Take off the spending for every day."],
    [`! The rate is how much foreign money you get for £1.
      = rate = foreign money ÷ pounds
      eg £50 gives €57.50. Rate = 57.50 ÷ 50 = 1.15`,
      "Divide the foreign money by the pounds, not the other way."]
  ]);

  P("numeracy-appreciation-and-depreciation", [
    [`def A multiplier is one number you times by to make an amount go up or down.
      Going up: add the percentage to 100.
      Then divide by 100.
      eg up 7%: 100 + 7 = 107. 107 ÷ 100 = 1.07`,
      "1.7% is 1.017, not 1.7."],
    [`Going down: take the percentage away from 100.
      Then divide by 100.
      eg down 8%: 100 − 8 = 92. 92 ÷ 100 = 0.92`,
      "Going down always gives a multiplier smaller than 1."],
    [`Find the multiplier.
      Times the starting amount by it. That is the new amount.
      eg £40 up 12%: 40 × 1.12 = £44.80`,
      "Do not stop at 12% of £40. That is only the extra, not the new price."],
    [`def Appreciation means the value goes UP.
      Find the multiplier (more than 1).
      Times by it once for each year.
      = new value = start × multiplier^years
      eg £100 up 10% for 2 years: 100 × 1.1 × 1.1 = £121`,
      "Each year works on the new amount. Round your answer the way the question asks."],
    [`def Depreciation means the value goes DOWN.
      Find the multiplier (less than 1).
      Times by it once for each year.
      eg £100 down 10% for 2 years: 100 × 0.9 × 0.9 = £81`,
      "Your answer must be smaller than the start. Times, do not divide."],
    [`! Appreciation goes up. Depreciation goes down.
      Up: multiplier is more than 1.
      Down: multiplier is less than 1.
      = start × multiplier^years`,
      "The little power number goes on the multiplier, not the percentage."],
    [`! Sometimes the amount goes up one year and down another.
      Find a multiplier for each change.
      Times by each one in turn.
      eg £200 up 10% then down 10%: 200 × 1.1 × 0.9 = £198`,
      "Up 12% then down 12% does NOT get you back to the start."]
  ]);

  const angles = `! A full circle is 360°. Each slice is part of 360.
      = fraction = slice angle ÷ 360`;
  P("numeracy-pie-charts", [
    [`${angles}
      Write the angle over 360.
      Make the fraction simpler.
      eg 90° is 90/360 = 1/4`,
      "If it asks for a fraction, give a fraction, not a number of people."],
    [`= All the angles in a pie chart add up to 360°.
      Add the angles you know.
      Take that away from 360.
      eg 150 + 120 = 270. 360 − 270 = 90°`,
      "Check: all your angles add up to 360."],
    [`${angles}
      Divide the angle by 360.
      Times by the total.
      eg 90° out of 80 people: 90 ÷ 360 × 80 = 20 people`,
      "Do not round in the middle of the sum."],
    [`! If you know one slice, you can find the others.
      Amount ÷ its angle = amount for 1°.
      Times by the other angle.
      ! To draw a pie chart from a table: number ÷ total × 360 = angle.`,
      "Divide the amount by the angle, not the angle by the amount."],
    [`! If the two totals are different, you cannot compare the numbers or angles on their own.
      Turn each one into a percentage of its own total.
      Pie chart: angle ÷ 360 × 100.
      Table: number ÷ total × 100.
      Compare the two percentages and write a sentence.`,
      "Show your working. \"Yes\" on its own gets no marks."]
  ]);

  const niBands = `def National Insurance (NI) is money taken from your pay.
      ! You pay nothing on the first part. The question tells you the bands.`;
  P("finance-and-statistics-income-tax-and-national-insurance", [
    [`${niBands}
      Take the free part away from the pay.
      Find the percentage of what is left.
      eg pay £500, free part £200, rate 10%: 10% of £300 = £30`,
      "Do not take the percentage of all the pay. Take the free part off first."],
    [`${niBands}
      Split the pay into bands.
      Middle band: top of band − bottom of band. Find its percentage.
      Top band: pay − top of the middle band. Find its percentage.
      Add the two amounts.`,
      "Each band has its own percentage. Only charge it on the money in that band."],
    [`def Income tax is also taken from your pay.
      def The first part is tax free. It is called the personal allowance.
      Take off the personal allowance.
      Split the rest into the bands.
      Find the tax for each band. Add them.`,
      "Do not tax all of the pay. The first part is free."],
    [`def Gross pay is pay before anything is taken off. Net pay is what you take home.
      Pension: a percentage of the gross pay.
      = Net pay = gross pay − NI − pension − tax`,
      "Work out the pension from the gross pay, before taking anything off."]
  ]);

  P("finance-and-statistics-comparing-data-sets", [
    [`def The median is the middle number. Quartiles cut the list into quarters.
      Write the numbers in order, smallest first.
      Find the middle number. This is the median.
      Find the middle of the bottom half. This is Q1.
      Find the middle of the top half. This is Q3.
      ! Two middle numbers? Go half way between them.`,
      "Put the numbers in order FIRST."],
    [`def A boxplot is a drawing of 5 numbers: lowest, Q1, median, Q3, highest.
      Draw a number line.
      Draw a box from Q1 to Q3.
      Draw a line in the box at the median.
      Draw lines out to the lowest and highest numbers.`,
      "Crosses or dots alone get no marks. Draw the box and the lines."],
    [`def The interquartile range (IQR) shows how spread out the middle numbers are.
      = IQR = Q3 − Q1
      = A bigger IQR means more spread out.`,
      "Say whose numbers are more spread out. For example: \"The times for Boat A are more spread out than for Boat B.\""],
    [`def The mean is the average. The standard deviation shows how spread out the numbers are.
      Add the numbers. Divide by how many. This is the mean.
      Take the mean from each number. Square each answer.
      Add the squares.
      Divide by (how many − 1).
      Press √ (square root).`,
      "Divide by one LESS than how many. Do not forget the square root."],
    [`! Write 2 sentences.
      = On average, the ___ for ___ are bigger than for ___.
      = The ___ for ___ are more spread out than for ___.
      The mean tells you about the first one.
      The standard deviation tells you about the second one.`,
      "Do not mix the two sentences. Say what the numbers are, such as bag weights."],
    [`! A line graph shows how something changes over time.
      To read it: go up to the line, then across to the side.
      Check what one small square is worth.
      To draw it: mark each point with a small cross. Join them with a ruler.`,
      "Check the value of one small square before you plot."],
    [`def A scatter graph shows if two things are linked. Each pair is one cross. Do not join them.
      = Positive: both go up together. Negative: one goes up, the other goes down.
      Draw one straight line through the middle of the crosses.
      Keep some crosses above and some below.
      To estimate: go up to your line, then across.`,
      "Do not join the crosses. The line does not have to start at 0."],
    [`def A stem and leaf diagram shows every number. The stem is the tens. The leaf is the units.
      ! Read the key first. 2 | 1 means 21.
      The leaves are already in order. Count the leaves, not the stems.
      The middle leaf is the median.
      Q1 is the middle of the first half. Q3 is the middle of the second half.
      Two diagrams back to back? Read the left side from the middle outwards.
      Write one sentence about the average (median) and one about the spread (IQR).`,
      "Count the leaves, not the stems. Read the key first."]
  ]);

  P("finance-and-statistics-probability-and-expected-frequency", [
    [`def Probability is the chance of something happening.
      = chance = number you want ÷ total number
      eg 3 red balls out of 10 balls: 3/10 = 0.3 = 30%`,
      "Do not write it as a ratio like 3 : 10. If something was taken out, the total is smaller."],
    [`! Read who is being picked from.
      Find the total for that group only.
      eg "An S4 pupil is picked": the total is the S4 pupils, not the whole school.
      Write the number you want over that total.`,
      "A probability is a fraction, not a number of people."],
    [`! Two things happen, such as two spinners.
      Draw a table. One spinner along the top, one down the side.
      Fill in every box.
      Count the boxes you want. Put this over the total number of boxes.`,
      "Count the boxes in YOUR table. Not every game has 36."],
    [`def Expected means how many times you think it will happen.
      = expected = chance × number of tries
      eg chance 1/5, 100 tries: 100 ÷ 5 = 20 times`,
      "Times the chance by the number of tries. Do not divide the tries by something else."],
    [`Work out how many you would expect.
      Compare with what really happened.
      Write MORE or LESS than expected.
      ! A fair sample is picked at random. A bigger sample gives a better result.`,
      "\"More\" or \"less\" with no working gets no marks."]
  ]);

  P("geometry-and-measure-pythagoras-theorem", [
    [`! This works for triangles with a square corner (a right angle).
      def The longest side is opposite the square corner. It is called the hypotenuse.
      Square the two short sides (times each by itself).
      ADD them.
      Press √.
      eg sides 3 and 4: 9 + 16 = 25. √25 = 5`,
      "ADD to find the longest side. Do not forget √. 10² is 100, not 20."],
    [`! Use this when you already know the longest side.
      Square the longest side.
      Square the other side.
      TAKE AWAY. Longest squared goes first.
      Press √.
      eg 25 − 9 = 16. √16 = 4`,
      "Take away, and put the longest side first."],
    [`def An isosceles triangle has 2 sides the same length.
      Draw a line straight down the middle. Now you have a right-angled triangle.
      Use HALF the base.
      Take away to find the height.
      Area = half × whole base × height.`,
      "The sloping side is not the height. Find the height first."],
    [`Use Pythagoras to find the missing side.
      Read the question again.
      Use that side: perhaps for the distance round the shape, a number of rolls, or a cost.`,
      "Do not stop after Pythagoras. Round UP when buying things."],
    [`! There are two triangles that share a side.
      Find the shared side using the first triangle.
      Use it in the second triangle.
      Each time ask: longest side? ADD. Short side? TAKE AWAY.`,
      "Check which side lengths belong to which triangle."]
  ]);
})();
