/* Exam tips shown on lesson pages: lesson id -> section title -> tip. Plain words for a low reading age.
   Luke's perimeter tip comes first; the rest target the mistakes in COMMON-ERRORS.md. tests/test_site.js checks the titles. */
(function () {
  const PEN = "Take your pen and draw around the shape. Add each side as you go.";
  const UNITS = "Write the units. Area is squared (cm²). Volume is cubed (cm³).";
  const CIRCLE = "Check the line across the circle. All the way across is the diameter. Half way is the radius.";
  const BACKWARDS = "Ask yourself: with more people, should the job take more time or less? Check your answer makes sense.";
  const MONEY = "Money has 2 numbers after the dot. Write £3.50, not £3.5.";
  window.EXAM_TIPS = {
    "numeracy-adding-and-subtracting": {"Adding decimals and money": MONEY},
    "numeracy-fractions-add-subtract-and-convert": {
      "Adding fractions": "Make the bottom numbers the same first. Never add the bottom numbers.",
      "Subtracting fractions": "“The rest” means take away from one whole. 1 = 8/8, or 40/40."},
    "numeracy-ratio": {"Finding a total given the ratio and one amount": "Write the names above the ratio. Put the number you know under the right name."},
    "numeracy-direct-proportion": {
      "Direct Proportion": "Find the amount for 1 first. Then times up.",
      "Comparing Value": "Compare the same amount of both. Show your working, then say which one is better."},
    "numeracy-indirect-proportion": {"Indirect Proportion (People and Time)": BACKWARDS},
    "numeracy-converting-minutes-and-hours": {"Hours to Hours and Minutes": "1.45 hours is not 1 hour 45 minutes. Times the part after the dot by 60."},
    "numeracy-speed-distance-and-time": {
      "Working with Hours and Minutes": "Change the minutes into part of an hour before you use the formula. 30 minutes = 0.5 hours.",
      "Time Intervals": "Using the 12-hour clock? Write am or pm."},
    "numeracy-currency-exchange": {"Currency Exchange": "From pounds: times. Back to pounds: divide."},
    "numeracy-appreciation-and-depreciation": {"Appreciation": "Use the multiplier and a power. Then round the way the question asks."},
    "numeracy-pie-charts": {"Finding the Missing Angle": "All the angles add up to 360°. Check yours do."},
    "finance-and-statistics-income-tax-and-national-insurance": {
      "National Insurance in one band": "The first band is charged at 0%. Take it off before you find any percentage.",
      "Pension and net pay": "Work out the pension from the gross pay, before you take anything off."},
    "finance-and-statistics-comparing-data-sets": {
      "Median and quartiles": "Write the numbers in order first. Count them to check none are missing.",
      "Comparing the mean and standard deviation": "Make two sentences. Use the words from the story. A bigger spread means less consistent."},
    "finance-and-statistics-probability-and-expected-frequency": {"Combined events": "List every possible result first. Read the question again: does it say NOT?"},
    "finance-and-statistics-statistical-graphs": {"Comparative Bar Charts": "Check what one small line on the scale is worth."},
    "finance-and-statistics-commission": {"Commission": "Check what the percentage is “of”. It may only be the sales over a set amount."},
    "geometry-and-measure-pythagoras-theorem": {
      "Finding the hypotenuse": "Looking for the longest side? Add. Then square root.",
      "Finding a shorter side": "Looking for a shorter side? Take away. Then square root."},
    "geometry-and-measure-perimeter": {
      "Perimeter of rectangles and squares": PEN,
      "Perimeter of L-shapes with missing sides": PEN,
      "Circumference of circles": CIRCLE,
      "Arc length of semi-circles": PEN + " The curve is only half a circle.",
      "Arc length of quarter circles": PEN + " The curve is only a quarter of a circle.",
      "Perimeter of composite shapes": PEN + " Do not count lines inside the shape.",
      "How many do I need?": PEN + " Then work out how many you need."},
    "geometry-and-measure-area": {
      "Area of rectangles and triangles": UNITS,
      "Area of circles": CIRCLE,
      "Area of composite shapes": "Draw lines to split the shape. Label each part A, B, C. Then add the parts.",
      "How many do I need?": "You cannot buy part of a tin or packet. Round up."},
    "geometry-and-measure-volume": {
      "Prisms (V = Ah) and litres": "1 litre = 1000 cm³.",
      "Cylinders": CIRCLE,
      "Composite solids": UNITS},
    "geometry-and-measure-gradient": {"Changing to the same units": "Height and distance must be in the same units before you divide."},
    "geometry-and-measure-container-packing": {"Trying both ways round": "Try the box both ways round. Round down each time. Then times."},
    "geometry-and-measure-scale-drawings-and-bearings": {"Scale Drawings and Bearings": "A bearing has 3 numbers, like 045°. Measure from North, clockwise."},
    "geometry-and-measure-tolerance": {"Tolerance": "Write down the biggest and smallest allowed. Then check each value."}
  };
})();
