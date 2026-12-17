/* Learning outcomes. Where there is a skill code (F1, P4 …) the wording is from "N5 Apps/Revision/Prelim 2627/
   N5_Prelim_Learning_Outcomes.docx"; the rest are written from the lessons. Each row:
   [past paper code, outcome, lessons, practice].
   code      = the past paper skill code; every question with that code is listed (the tags are in data/papers.js)
   lessons   "percentages 1,2" = sections of that lesson (short names are looked up in the unit first)
   practice  "percentages 0"   = question types (counting from 0) of that topic. The tests check every link. */
window.OUTCOMES = [
{unit: "Numeracy", topics: [
  ["Calculations without a calculator, and rounding", [
    ["", "add and subtract whole numbers, decimals and money, including going below zero", "adding-and-subtracting 1,2,3,4,5", "core-skills-addition 0,1; core-skills-subtraction 0,1; core-skills-decimal-addition-and-subtraction 0,1,2"],
    ["", "multiply and divide whole numbers and decimals without a calculator", "multiplying 1,2,3; dividing 1,2,3", "core-skills-multiplication 0,1,2; core-skills-division 0,1,2; core-skills-decimal-multiplication-and-division 0,1,2"],
    ["P5", "round an answer to a given number of significant figures or decimal places", "core-skills-rounding 1,2,3,4", "core-skills-rounding 1,2,3"],
    ["CAL", "do a calculation in the right order, use a given formula and check whether an answer is correct", "order-of-operations 1; calculations-and-formulae 1", "calculations-and-formulae 0,1,2,3,4"]]],
  ["Fractions", [
    ["F1", "find a fraction of a quantity", "", "numeracy-fractions 0"],
    ["F2", "add and subtract fractions with different denominators, including subtracting from a whole number", "fractions-add-subtract-and-convert 1,2", "numeracy-fractions 1,2,3,7,8,9"],
    ["F3", "change between mixed numbers and improper fractions", "core-skills-simplifying-fractions 2", "core-skills-mixed-fractions 0,1,2; numeracy-fractions 4"],
    ["F4", "simplify fractions, convert between fractions, decimals and percentages, and use this to compare or order them", "fractions-add-subtract-and-convert 3,4; core-skills-simplifying-fractions 1", "numeracy-fractions 5,6; core-skills-fractions-decimals-and-percentages 0,1,2"]]],
  ["Percentages", [
    ["P1", "find a percentage of a quantity, with and without a calculator", "appreciation-and-depreciation 3", "percentages 0,7"],
    ["P2", "write one quantity as a percentage of another (including percentage profit or loss)", "", "percentages 1"],
    ["P3", "use a multiplier to increase or decrease an amount by a percentage", "appreciation-and-depreciation 1,2,3", "percentages 2,3"],
    ["P4", "calculate compound appreciation and depreciation, including rates that change", "appreciation-and-depreciation 4,5,6,7", "percentages 4,5,6"]]],
  ["Ratio", [
    ["R1", "write a ratio and simplify it", "ratio 1", "ratio-and-proportion 0"],
    ["R2", "share an amount in a given ratio", "ratio 1", "ratio-and-proportion 1"],
    ["R3", "find a total, or another share, when I know one share", "ratio 2,3", "ratio-and-proportion 2"],
    ["R4", "solve a ratio problem when I know the difference between two shares", "ratio 2", "ratio-and-proportion 3"]]],
  ["Direct and Indirect Proportion", [
    ["D1", "solve direct proportion problems", "direct-proportion 1,2", "ratio-and-proportion 5"],
    ["D2", "decide which deal is best value, and justify my answer with working", "direct-proportion 3", "ratio-and-proportion 6"],
    ["D3", "use direct proportion when the units need converting", "direct-proportion 1", "ratio-and-proportion 7"],
    ["D4", "decide whether a situation is direct or indirect proportion", "direct-proportion 1; indirect-proportion 1", "ratio-and-proportion 5,8,9"],
    ["D5", "solve indirect proportion problems", "indirect-proportion 1,2", "ratio-and-proportion 8,9"],
    ["D6", "solve indirect proportion problems with times in hours and minutes, including finishing times", "converting-minutes-and-hours 3", "ratio-and-proportion 10,11"]]],
  ["Time, Speed and Distance", [
    ["T1", "convert between minutes, decimal hours, and hours and minutes", "converting-minutes-and-hours 1,2", "numeracy-speed-distance-and-time 0,1,2,3"],
    ["T2", "work out time intervals, departure times and arrival times, including delays, stops and journeys past midnight", "speed-distance-and-time 4,5,6", "numeracy-speed-distance-and-time 6,8,9,10"],
    ["T3", "calculate speed, distance or time, choosing the correct formula", "speed-distance-and-time 1,2", "numeracy-speed-distance-and-time 4,5"],
    ["T4", "convert distance units so that a speed is in the units asked for", "speed-distance-and-time 3", "numeracy-speed-distance-and-time 7"],
    ["TZ", "work out times and journey times across different time zones", "time-zones 1", "time-zones 0,1,2"]]],
  ["Currency Exchange", [
    ["C1", "convert pounds to another currency and back again", "currency-exchange 1", "numeracy-currency-exchange 0"],
    ["C2", "solve multi-stage problems: changing, spending, changing back, and notes that are only sold in certain values", "currency-exchange 2,3", "numeracy-currency-exchange 1,2"],
    ["C3", "convert between two foreign currencies by going through pounds", "currency-exchange 4", "numeracy-currency-exchange 3"],
    ["C4", "calculate an exchange rate and use it to compare offers", "currency-exchange 5", "numeracy-currency-exchange 4"]]]]},
{unit: "Finance and Statistics", topics: [
  ["Pay, Tax and Money", [
    ["WG", "calculate gross pay, including overtime, bonuses and commission", "wages 1; commission 1", "finance-and-statistics-wages 0; commission 0"],
    ["TX", "calculate National Insurance and income tax from given bands", "income-tax-and-national-insurance 1,2,3", "national-insurance 0,1,3"],
    ["TX", "calculate net pay after all deductions, including pension contributions", "income-tax-and-national-insurance 4", "finance-and-statistics-wages 1; national-insurance 2"],
    ["MS", "plan a budget, and work out how long it takes to save for something", "budgeting-saving-and-costs 1", "budgeting-saving-and-costs 0,1"],
    ["MS", "compare costs, offers and packages and choose the best one, with a reason", "budgeting-saving-and-costs 1", "budgeting-saving-and-costs 2,3,4,5"],
    ["", "calculate simple interest", "simple-interest 1", "simple-interest 0"],
    ["", "calculate the total cost of a hire purchase or instalment plan", "hire-purchase 1", "hire-purchase 0,1"]]],
  ["Statistical Diagrams", [
    ["G1", "read comparative and compound bar charts, including where the scale is not obvious", "statistical-graphs 1,2", "statistical-graphs 0,1"],
    ["G2", "draw and read line graphs, and describe the trend", "comparing-data-sets 6", "finance-and-statistics-comparing-data-sets 4"],
    ["G3", "use a conversion graph, including for values bigger than the graph shows", "statistical-graphs 3", "statistical-graphs 2"],
    ["G4", "read and draw stem-and-leaf diagrams", "comparing-data-sets 8; statistical-graphs 4", "statistical-graphs 3; finance-and-statistics-comparing-data-sets 9,10"],
    ["G5", "interpret a pie chart and compare proportions", "pie-charts 1,2,3,4,5", "numeracy-pie-charts 0,1,2,3,5"],
    ["G6", "construct a pie chart, calculating each angle", "pie-charts 2", "numeracy-pie-charts 4"],
    ["G7", "draw a scattergraph and line of best fit, describe the correlation, make an estimate and say how reliable it is", "comparing-data-sets 7", "finance-and-statistics-comparing-data-sets 5"]]],
  ["Averages, Spread and Boxplots", [
    ["S1", "calculate the mean, median, mode and range", "comparing-data-sets 1,4", "finance-and-statistics-comparing-data-sets 6"],
    ["S2", "find the quartiles and calculate the interquartile range", "comparing-data-sets 1,3", "finance-and-statistics-comparing-data-sets 0,1"],
    ["S3", "construct a boxplot", "comparing-data-sets 2", "finance-and-statistics-comparing-data-sets 7"],
    ["S4", "read and compare boxplots", "comparing-data-sets 2,3", "finance-and-statistics-comparing-data-sets 8"],
    ["S5", "calculate the standard deviation of a sample", "comparing-data-sets 4", "finance-and-statistics-comparing-data-sets 2"],
    ["S6", "compare two data sets with one comment about the average and one about the spread, in context", "comparing-data-sets 3,5", "finance-and-statistics-comparing-data-sets 3,1,8"]]],
  ["Probability", [
    ["PR1", "write a probability as a fraction, decimal or percentage, and compare outcomes using a ratio", "probability-and-expected-frequency 1", "probability-and-expected-frequency 0; numeracy-probability 0"],
    ["PR2", "find probabilities from tables, charts and diagrams", "probability-and-expected-frequency 2", "probability-and-expected-frequency 1"],
    ["PR3", "find the probability of combined events, listing all the outcomes", "probability-and-expected-frequency 3", "probability-and-expected-frequency 2; numeracy-probability 1"],
    ["PR4", "compare probabilities to make a decision, and justify it", "probability-and-expected-frequency 5", "probability-and-expected-frequency 4"],
    ["PR5", "calculate an expected frequency and compare it with what actually happened", "probability-and-expected-frequency 4,5", "probability-and-expected-frequency 3,4"],
    ["PR6", "explain how bias and sample size affect how reliable a result is", "probability-and-expected-frequency 4", "probability-and-expected-frequency 5"]]]]},
{unit: "Geometry and Measure", topics: [
  ["Perimeter", [
    ["PE1", "find the perimeter of rectangles, squares and L-shapes, working out any missing sides", "perimeter 1,2", "geometry-and-measure-perimeter 0,1"],
    ["PE2", "calculate the circumference of a circle", "perimeter 3", "geometry-and-measure-perimeter 2"],
    ["PE3", "calculate the arc length of a semi-circle or quarter circle", "perimeter 4,5", "geometry-and-measure-perimeter 3,4"],
    ["PE4", "calculate the perimeter of a composite shape", "perimeter 6", "geometry-and-measure-perimeter 5"],
    ["PE5", "use a perimeter to find how many items are needed, or the cost", "perimeter 7", "geometry-and-measure-perimeter 6,7"]]],
  ["Area", [
    ["A1", "calculate the area of rectangles and triangles", "area 1", "geometry-and-measure-area 0"],
    ["A2", "calculate the area of circles, semi-circles and quarter circles", "area 2,3,4; area-of-a-circle 1", "geometry-and-measure-area 1,2,3"],
    ["A3", "calculate the area of a composite shape by adding or subtracting areas", "area 5", "geometry-and-measure-area 4"],
    ["A4", "use an area to find how many items are needed, or the cost", "area 6", "geometry-and-measure-area 5,6"]]],
  ["Volume", [
    ["V1", "calculate the volume of a cuboid, triangular prism or other prism (V = Ah)", "volume 1", "volume 0"],
    ["V2", "calculate the volume of a cylinder", "volume 2", "volume 1"],
    ["V3", "calculate the volume of a sphere, hemisphere or cone using the formulae list", "volume 3", "volume 2,3"],
    ["V4", "calculate the volume of a composite solid, including fractions of solids", "volume 4", "volume 4"],
    ["V5", "change cm³ to litres and solve filling problems", "volume 1,5", "volume 0,5"]]],
  ["Pythagoras and Gradient", [
    ["PY", "use Pythagoras' theorem to find a missing side", "pythagoras-theorem 1,2", "pythagoras-theorem 0,1"],
    ["PY", "use Pythagoras' theorem inside a longer problem", "pythagoras-theorem 3,4,5", "pythagoras-theorem 2,3,4"],
    ["GRD", "calculate a gradient and compare it with a rule or limit", "gradient 1,2,3,4,5", "geometry-and-measure-gradient 0,1,2,3,4"]]],
  ["Tolerance, Scale and Packing", [
    ["TOL", "decide whether measurements are within a given tolerance", "tolerance 1", "tolerance 0,1,2"],
    ["R5", "use the scale of a drawing or plan to find real lengths and drawing lengths", "scale-drawings-and-bearings 1", "ratio-and-proportion 4; scale-drawings-and-bearings 0"],
    ["SDW", "draw and read scale drawings with three-figure bearings", "scale-drawings-and-bearings 1", "scale-drawings-and-bearings 1,2,3,4"],
    ["PK", "work out how many boxes or tins fit into a container", "container-packing 1,2,3,4,5", "container-packing 0,1,2,3,4"]]],
  ["Diagrams, Scales and Tables", [
    ["PN", "complete a precedence diagram and find the minimum time and critical path", "task-precedence-diagrams 1", "task-precedence-diagrams 0,1,2,3,4"],
    ["RSC", "read scales and tables accurately, including dials with two scales", "reading-scales-and-tables 1,2; core-skills-reading-scales 1,2", "reading-scales-and-tables 0,1,2,3,4,5"]]]]}
];
