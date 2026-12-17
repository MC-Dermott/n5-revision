/* Lesson explanations in plain English, for pupils with a low reading age. These replace the worksheet notes on the site.
   One [explanation, warning] pair per lesson section, in order. In an explanation, each line is a numbered step, except:
   "! " a plain sentence, "def " a definition, "= " a key rule, "eg " an example (the last three kinds and the steps are boxed). A warning of "" means none. */
(function () {
  window.PLAIN = window.PLAIN || {};
  const P = (id, list) => { window.PLAIN[id] = list; };

  P("numeracy-non-calculator-skills", [
    [`Write the numbers in columns. Units under units. Tens under tens.
      Start on the right.
      Add one column at a time.
      Got 10 or more? Write the last digit. Carry the 1 to the next column.
      eg 47 + 38: 7 + 8 = 15. Write 5, carry 1. Then 4 + 3 + 1 = 8. Answer: 85`,
      "Keep your columns straight. Write down every number you carry."],
    [`Write the numbers in columns with the dots (decimal points) in a line.
      Put a 0 in any gap.
      Add as normal.
      Put the dot in your answer under the other dots.
      eg 3.5 + 2.25 is 3.50 + 2.25 = 5.75`,
      "Line up the dots, not the last numbers."],
    [`= You can only add fractions when the bottom numbers are the same.
      Times the top and bottom of the first fraction by the other bottom number.
      Do the same to the second fraction.
      Add the top numbers. Keep the bottom number.
      Make the answer simpler if you can.
      eg 1/2 + 1/3 = 3/6 + 2/6 = 5/6`,
      "Do not add the bottom numbers."],
    [`Write the bigger number on top. Line up the columns.
      Start on the right.
      Take the bottom number from the top number.
      Top number too small? Borrow a ten from the column on the left.
      eg 52 − 27: you cannot do 2 − 7, so borrow. 12 − 7 = 5. Then 4 − 2 = 2. Answer: 25`,
      "Do not swap the numbers round in a column. Borrow instead. Check by adding your answer back on."],
    ["", "Put 0 in any gap before you take away. Money needs 2 numbers after the dot: £3.50, not £3.5."],
    ["", "Taking a big number from a small number gives a minus answer. 6 − 34 = −28, not 28."],
    [`= You can only take away fractions when the bottom numbers are the same.
      Times the top and bottom of the first fraction by the other bottom number.
      Do the same to the second fraction.
      Take away the top numbers. Keep the bottom number.
      Make the answer simpler if you can.
      eg 3/4 − 1/3 = 9/12 − 4/12 = 5/12`,
      "A whole one can be written as a fraction. For example, 1 = 12/12."],
    [`Draw a grid. One column for each digit of the first number. One row for each digit of the second number.
      Draw a slanted line across each box.
      Write one number along the top and the other down the side.
      Times each pair. Write tens above the line and units below it.
      Add along each slanted strip. Start at the bottom right. Carry if you need to.
      Read the answer down the left side, then along the bottom.`,
      "Write a number in every half box, even 0. Do not forget the carries."],
    [`Take out the dot.
      Times the whole numbers.
      Put the dot back. Keep the same count of numbers after the dot.
      eg 2.5 × 3: work out 25 × 3 = 75. Put the dot back: 7.5
      ! To times by 200: times by 2, then times by 100.`,
      "Guess the size first. 12.75 × 3.6 is about 13 × 4 = 52. So 4.59 or 459 must be wrong."],
    ["", "Check which way the digits move. Times makes the number bigger. Divide makes it smaller."],
    [`def The circumference is the distance round a circle.
      def The diameter goes all the way across. The radius goes half way across.
      = Circumference = π × diameter
      Got the radius? Double it first.
      eg diameter 10 cm: 3.14 × 10 = 31.4 cm`,
      "Use the whole way across (diameter), not half way."],
    [`def Area is the space inside a shape.
      = Area of a circle = π × radius × radius
      Got the diameter? Halve it first.
      For a cost, times the area by the price of 1 square metre.`,
      "10² means 10 × 10 = 100. It does not mean 10 × 2."],
    [`Write the number inside the "bus stop". Write the number you divide by outside.
      Start on the left. See how many times it goes in. Write that on top.
      Carry the left-over to the next digit.
      Still a left-over at the end? Add a dot and a 0, and keep going.`,
      "Finish the sum. If a digit will not divide, write 0 above it."],
    ["", "Do not stop at a left-over. Do not round early."],
    ["", "Hard number to divide by? Split it. To divide by 35, divide by 5, then by 7."],
    [`= Fractions, decimals and percentages are 3 ways to write the same amount.
      Fraction to decimal: top ÷ bottom.
      Decimal to percentage: × 100.
      Percentage to decimal: ÷ 100.
      Percentage to fraction: write it over 100, then make it simpler.
      eg 3/4 = 3 ÷ 4 = 0.75 = 75%`,
      "It is top ÷ bottom, not bottom ÷ top."],
    ["", "To compare decimals, keep 3 numbers after the dot. Rounding early can make two amounts look the same."],
    ["", "Do not just work from left to right. Do × and ÷ before + and −."]
  ]);

  P("numeracy-ratio", [
    [`def A ratio like 3 : 5 means "for every 3 of one, there are 5 of the other".
      Add the numbers in the ratio. This is the number of shares.
      Total ÷ number of shares = 1 share.
      Times 1 share by the number you need.
      eg share £40 as 3 : 5. 3 + 5 = 8. £40 ÷ 8 = £5. The shares are £15 and £25.`,
      "Divide by all the shares added together (3 + 5 = 8), not by just one number. Check: your shares add back to the total."],
    [`Find the amount you know. Find its number in the ratio.
      Amount ÷ that number = 1 share.
      Add the numbers in the ratio.
      Times 1 share by this to get the total.
      eg ratio 3 : 4, the "3" part is £45. 1 share = £15. Total = 7 × £15 = £105.`,
      "Divide by that part's own number, not by the total. If £45 is the 3 part, do 45 ÷ 3."],
    [`! "12 more" means the gap between the two amounts is 12.
      Take away the ratio numbers to find the gap in shares.
      The real gap ÷ the gap in shares = 1 share.
      Times 1 share by the number you need.
      eg ratio 5 : 2, there are 12 more. 5 − 2 = 3 shares. 12 ÷ 3 = 4.`,
      "Read what is asked at the end. For a money total, find how many of each kind, times each by its price, then add."]
  ]);

  P("numeracy-direct-proportion", [
    [`def Direct proportion: when one amount goes up, the other goes up too. Twice the cakes needs twice the eggs.
      Draw a table with 2 columns.
      Put what you want to find in the right column.
      Find the amount for 1.
      Times by the amount you want.
      eg 4 pens cost £2. 1 pen costs £0.50. 7 pens cost £3.50.`,
      "Divide the right way to find 1. Check both amounts use the same units."],
    [`Make the units match first.
      = 1 litre = 1000 ml    1 kg = 1000 g
      = 1 m = 100 cm    1 km = 1000 m
      Then draw a table.
      Find the amount for 1, then times.`,
      "Do not just guess a number to times by. Find the amount for 1 first."],
    [`! To find the better buy, compare the price of the same amount.
      Price ÷ how many = price of 1.
      Do this for both deals.
      The lower price is better value. Say which one, in a sentence.
      eg 6 for £3 is 50p each. 10 for £4 is 40p each. The 10 pack is better.`,
      "Show the working. A choice with no working gets no marks."]
  ]);

  P("numeracy-indirect-proportion", [
    [`def Indirect proportion: when one amount goes up, the other goes down. More people means the job takes less time.
      Find the time for 1 person: people × time.
      Divide by the new number of people.
      eg 4 people take 6 hours. 1 person takes 24 hours. 8 people take 3 hours.`,
      "More people must take LESS time. Divide by the new total number of people, not just the extra ones."],
    [`! It also works for food and animals, or speed and time.
      Times the two numbers to get the amount for 1.
      Divide by the new number.
      eg food lasts 5 sheep for 8 days. 5 × 8 = 40. For 10 sheep: 40 ÷ 10 = 4 days.`,
      "Only use the two things that change. 3.75 hours is 3 hours 45 minutes."]
  ]);

  P("numeracy-converting-minutes-and-hours", [
    [`= There are 60 minutes in 1 hour.
      = hours = minutes ÷ 60
      eg 45 minutes: 45 ÷ 60 = 0.75 hours`,
      "33 minutes is NOT 0.33 hours. Divide by 60."],
    [`Keep the whole number. That is the hours.
      Take the part after the dot. Times it by 60. That is the minutes.
      eg 2.8 hours: 0.8 × 60 = 48. So 2 hours 48 minutes.`,
      "2.8 hours is not 2 hours 8 minutes."],
    [`Find the time for 1: times the two numbers.
      Divide by the new number. You get hours as a decimal.
      Change the part after the dot to minutes (× 60).`,
      "Do not round the time. Write hours and minutes."]
  ]);

  P("numeracy-speed-distance-and-time", [
    [`= D is distance (how far). S is speed (how fast). T is time (how long).
      = D = S × T    S = D ÷ T    T = D ÷ S
      Write down what you know.
      Write down what you want to find.
      Pick the formula for what you want.`,
      "Units must match. If speed is in metres per second, the time must be in seconds."],
    [`= Time must be a decimal number of hours in the formula.
      Minutes to hours: ÷ 60.
      Hours back to minutes: part after the dot × 60.
      eg 45 minutes = 0.75 hours. 0.4 hours = 24 minutes.`,
      "1 hour 45 minutes is 1.75 hours, not 1.45."],
    [`= 1 km = 1000 m    1 m = 100 cm    1 cm = 10 mm
      Make the distance unit match the speed. Speed in m/s needs metres.
      Big unit to small unit: times.
      Small unit to big unit: divide.`,
      "Check your answer. Changing to a smaller unit gives a bigger number."],
    [`! Draw a time line from the start time to the end time.
      Count the minutes to the next o'clock.
      Count the whole hours.
      Count the last few minutes.
      Add them all up.`,
      "Write am or pm for 12-hour times. For time zones, check if you add or take away."],
    [`Find the time: T = D ÷ S.
      Change it to hours and minutes.
      Add it to the leaving time to get the arrival time.
      ! To find a speed: use the time line to get the time, change it to a decimal, then S = D ÷ T.`,
      "Do every step. Match the units, change the time, use the formula, then change the answer back."],
    [`! A delay or a stop makes you arrive later.
      To find the arrival time, add the delay or stop on.
      To find a speed, take the stops away first. Only count time spent moving.`,
      ""]
  ]);
})();
