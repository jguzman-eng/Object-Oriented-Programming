{
  const deitelContents = 'https://www.informit.com/store/c-plus-plus-how-to-program-late-objects-version-9780132165419';
  const sharpSample = 'https://ptgmedia.pearsoncmg.com/images/9780137619832/samplepages/9780137619832_Sample.pdf';

  // The lesson editor and the download both receive a complete translation unit.
  // Keep the same driver and cases when the learner opens the worked solution.
  function consolePrograms(starterBody, solutionBody, cases) {
    const caseRows = cases.map(([input, expected]) =>
      `        {${JSON.stringify(input)}, ${JSON.stringify(expected)}}`
    ).join(',\n');
    const program = body => String.raw`#include <iostream>
#include <sstream>
#include <string>

void report(std::istream& input, std::ostream& output) {
${body}
}

// Run normally for keyboard input, or pass --test for the example cases.
int main(int argc, char* argv[]) {
    if (argc != 2 || std::string(argv[1]) != "--test") {
        report(std::cin, std::cout);
        return 0;
    }

    struct Case {
        std::string input;
        std::string expected;
    };
    const Case cases[] = {
${caseRows}
    };
    int failures = 0;
    for (const Case& sample : cases) {
        std::istringstream input(sample.input);
        std::ostringstream output;
        report(input, output);
        if (output.str() != sample.expected) {
            ++failures;
            std::cerr << "Input [" << sample.input << "] expected ["
                      << sample.expected << "] got [" << output.str() << "]\n";
        }
    }
    std::cout << failures << " failed\n";
    return failures == 0 ? 0 : 1;
}
`;
    return { starter: program(starterBody), solution: program(solutionBody) };
  }

  window.courseModules.push({
    id: 'intro',
    title: 'From a source file to a trustworthy measurement',
    summary: 'Build a C++17 console program, locate a failing build stage, and follow a measurement from input text through typed arithmetic to a checked report.',
    weeks: 'Week 1',
    slides: [
      {
        title: 'Session 1 · Build the first instrument label',
        paragraphs: [
          'A calibration bench needs a label showing how many minutes a device spent under observation. Start with a known observation of 180 seconds. Write the expected label on paper. A program that prints a plausible number can still have the wrong unit. Including the unit in the expected output gives you something concrete to check on the very first run.',
          'Save this entire program as label.cpp in a project folder. In a terminal in that folder, run g++ -std=c++17 -Wall -Wextra -g label.cpp -o label.exe with a GCC C++ installation. Run .\\label.exe in PowerShell or ./label.exe in a Unix shell. In an IDE, put the file in a C++ console project, select the C++17 language level and a Debug build, build the project, then start it. Both routes produce a program you can run again with different data.'
        ],
        language: 'cpp',
        code: String.raw`#include <iostream>

int main() {
    const int seconds = 180;
    std::cout << seconds / 60 << " min\n";
    return 0;
}`,
        walkthrough: [
          'The header supplies declarations for standard streams. Execution enters main. The declaration gives the observation a type and a name. Each insertion into std::cout contributes characters to the same output line.',
          'The newline ends the label. The integer returned by main is the process exit status available to the launching shell. Look for the label on standard output. Change 180 to 240, save, rebuild and check for 4 min.'
        ]
      },
      {
        title: 'Follow a name through the compiler and linker',
        paragraphs: [
          'Suppose a second instrument needs the same seconds-to-minutes calculation. Put a declaration, int minutes(int seconds);, above main in label.cpp. This promises that a function taking an int will return an int. Change the output expression to call minutes(seconds). Put its definition, int minutes(int seconds) { return seconds / 60; }, in a second file named units.cpp. In a larger project a shared header keeps that declaration consistent across callers and the definition.',
          'Each source file and its included headers form a translation unit. Preprocessing handles directives such as include. Compilation checks expressions and generates target code, and assembly produces an object file. One object can describe a call whose destination lives in another object. The linker resolves those references and combines the objects with the required libraries. Only a successful final build gives you a new executable to diagnose at run time.'
        ],
        language: 'text',
        code: 'g++ -std=c++17 -g -c label.cpp -o label.o\ng++ -std=c++17 -g -c units.cpp -o units.o\ng++ label.o units.o -o label.exe',
        trace: {
          headers: ['Experiment', 'First evidence', 'Repair'],
          rows: [
            ['Misspell seconds in main', 'Compiler reports an unknown name', 'Compare the spelling and scope with its declaration'],
            ['Link only label.o', 'Linker cannot resolve minutes(int)', 'Include units.o and check the parameter types'],
            ['Return seconds / 6', 'Build succeeds, 180 gives 30 min', 'Trace the executed expression with a known input']
          ]
        },
        drill: { prompt: 'Both objects compile. Which stage first reports an unresolved call when units.o is omitted? Enter one word.', answer: 'linker', hint: 'Which tool consumes the object files?', explanation: 'The declaration supplied enough information to compile the caller. Resolving the destination of the call requires the definition at link time.' }
      },
      {
        title: 'Choose storage that matches the observation',
        paragraphs: [
          'A bench record can contain a tray count, a measured voltage, a lane letter and a pass flag. Use an int for a small whole count, a double for an approximate measurement, a char for a single basic character such as A, and a bool for a true or false decision. Use std::string from the string header for a name of variable length. Single quotes give a character literal. Double quotes form a string literal, including a terminating null character.',
          'Initialization establishes the starting value. An ordinary local int declared without an initializer can have an indeterminate value. Reading it before assigning a value is a programming error. Braces help catch narrowing conversions at compile time, for example int trays{2.7} is ill-formed. A const object takes its value at initialization. Reserve const for facts fixed during their lifetime, such as a scale factor, and describe the unit in the name.'
        ],
        language: 'cpp',
        code: String.raw`int trays{2};
const int sensorsPerTray{6};
int sensors{trays * sensorsPerTray};
trays = 3;
std::cout << trays << ' ' << sensors;`,
        walkthrough: [
          'Inside main, the initializer for sensors runs once. Draw one box for trays and another for sensors. Fill both before following the assignment. C++ stores the result of the earlier multiplication in the second box.',
          'The output is 3 12. If the requirement calls for a live count, calculate the product after the change or move the expression into a function that takes the current tray count.'
        ]
      },
      {
        title: 'Split a physical length into whole units and a remainder',
        paragraphs: [
          'A tape measure reports 275 centimeters. To print meters plus leftover centimeters, ask how many complete groups of 100 fit. Integer division answers 2 and the remainder operator supplies 75. Check by rebuilding the measurement from the parts. With nonnegative input, the leftover must also be smaller than 100. Together those properties catch a surprising number of labeling mistakes.',
          'Write the unit conversion before choosing the expression. Division of two ints discards the fractional part toward zero. Assigning that quotient to a double later preserves the already-truncated value. If a report needs a fractional number of meters, divide by 100.0 or convert an operand to double first. Choose exact integer parts for a two-field label and a floating result for a continuous measurement. An integer divisor must be nonzero.'
        ],
        trace: {
          headers: ['Centimeters', 'Whole meters', 'Centimeters left', 'Reconstructed'],
          rows: [['0', '0', '0', '0 × 100 + 0'], ['99', '0', '99', '0 × 100 + 99'], ['100', '1', '0', '1 × 100 + 0'], ['275', '2', '75', '2 × 100 + 75']]
        },
        drill: { prompt: 'A tape reports 407 cm. What integer does 407 % 100 produce?', answer: '7', hint: 'Subtract the four complete meters.', explanation: 'Removing 400 centimeters leaves 7 centimeters. The value of the integer remainder is 7.' }
      },
      {
        title: 'Challenge · Cable reel tags',
        paragraphs: [
          'The tool crib labels its cut cable with two integer fields so a technician can read a tag even when the cut ends exactly at a meter mark. Implement the report function in the starter. Its input and output parameters work like std::cin and std::cout. The supplied driver connects them to the terminal on an ordinary run and to repeatable text samples in test mode.',
          'Build the downloaded file the way you built label.cpp, choosing reel.exe as the output name. Run .\\reel.exe --test in PowerShell or ./reel.exe --test in a Unix shell. Read the first expected and actual label, correct the conversion, then rerun all the cases. Follow with a handwritten example of your own. One well-chosen length should exercise both displayed fields at once.'
        ],
        language: 'cpp',
        lab: {
          prompt: 'Read one whole length in centimeters, from 0 through 30000. Assume valid input for this first instrument. Print whole meters, a space, m, a space, leftover centimeters, a space, cm and a newline. Use a named scale and keep the original length available to both calculations.',
          ...consolePrograms(
            String.raw`    int centimeters{};
    input >> centimeters;
    // Replace the provisional fields with the two parts of the length.
    output << 0 << " m " << centimeters << " cm\n";`,
            String.raw`    const int centimetersPerMeter = 100;
    int centimeters{};
    input >> centimeters;
    const int meters = centimeters / centimetersPerMeter;
    const int leftover = centimeters % centimetersPerMeter;
    output << meters << " m " << leftover << " cm\n";`,
            [['0', '0 m 0 cm\n'], ['99', '0 m 99 cm\n'], ['100', '1 m 0 cm\n'], ['275', '2 m 75 cm\n'], ['30000', '300 m 0 cm\n']]
          ),
          checks: ['0 and 99 produce 0 m 0 cm and 0 m 99 cm.', '100 and 275 produce 1 m 0 cm and 2 m 75 cm.', '30000 produces 300 m 0 cm. Each label occupies one line.'],
          extension: 'Adapt the two-field report to cable sold in coils of 25 meters. Choose one length just below a coil and another just above it. Recover each original length from your two output fields.'
        }
      },
      {
        title: 'Session 2 · Decide what counts as a readable record',
        paragraphs: [
          'At the print desk an order arrives as text. Formatted extraction with >> skips leading whitespace, then tries to read a value of the requested type. The expression input >> sheets can be tested as a condition. A failed conversion or an attempt to read a missing value sets a failure state. Use the value only after the read succeeds. A syntactically valid negative count still requires a separate check against the shop’s rules.',
          'Define the record boundary too. Suppose a customer types 12x. Integer extraction can consume 12 and leave x behind. To require exactly one integer on an entire line, read a line with getline, extract the integer from an istringstream, then try to extract an extra non-whitespace character. That last extraction succeeds only if the line contains trailing material. A whole customer name also belongs in a line, as formatted extraction into a string stops at whitespace.'
        ],
        language: 'cpp',
        code: String.raw`// Inside main, with <iostream>, <sstream> and <string>.
std::string line;
std::getline(std::cin, line);
std::istringstream fields(line);
int sheets{};
char extra{};
if (!(fields >> sheets) || (fields >> extra) || sheets < 0) {
    std::cout << "invalid\n";
} else {
    std::cout << sheets << " sheets\n";
}`,
        walkthrough: ['Try an empty line, a line containing 12 followed by spaces, and a line containing 12x. Identify the first condition that rejects each invalid record.', 'If an earlier >> operation leaves its terminating newline in the same stream, the next getline can return an empty line. Using getline consistently at record boundaries keeps the two reading conventions from interfering.']
      },
      {
        title: 'Find the first wrong value in a running program',
        paragraphs: [
          'Two editors print 3 and 4 pages. Their report displays an average of 3. Start by reproducing that specific failure in a debug build. Set a breakpoint on the output statement below. When the debugger pauses before that line, inspect both inputs and the computed mean. Step over executes the current line. Step into enters a called function when its debug information is available. A watch on an expression lets you inspect its current value at each stop.',
          'With both inputs still correct, the first wrong value is the initializer of mean. Addition groups first because of the parentheses, but every operand of the division is integral. Rebuild with 2.0 as the divisor. Keep the odd-sum example when you test the repair. Inputs such as 4 and 6 give a whole average under either expression and could let the original defect pass.'
        ],
        language: 'cpp',
        code: String.raw`const int first = 3;
const int second = 4;
const double mean = (first + second) / 2;
std::cout << mean << '\n';`,
        drill: { prompt: 'With first = 6 and second = 9, what is the corrected mean using 2.0?', answer: '7.5', hint: 'Perform the addition before the floating-point division.', explanation: 'The sum is 15. Converting that value for division by 2.0 preserves the half page in the average.' }
      },
      {
        title: 'Give every part of a price expression a unit',
        paragraphs: [
          'The print desk charges a setup fee per order and a price per page per copy. For 3 pages, 2 copies, a 40-cent setup fee and 7 cents per printed side, calculate 6 printed sides, 42 cents of printing and 82 cents total. Marking each intermediate with a unit reveals which items can be added. Adding a count to a price might compile because both use integers. It still produces a meaningless receipt.',
          'Build expressions from the invoice. Multiplication binds more tightly than addition, so setup + copies * pages * rate charges setup once. Moving setup inside a product can charge it repeatedly. Store price in whole cents for this tariff. Bound the counts before multiplying. In C++, overflow of a signed integer during multiplication has undefined behavior. A wider destination alone cannot widen an operation that already occurred between narrow operands.'
        ],
        language: 'cpp',
        code: String.raw`const long long setupCents = 40;
const long long centsPerSide = 7;
const long long printedSides = 1LL * pages * copies;
const long long totalCents = setupCents + printedSides * centsPerSide;`,
        walkthrough: ['The literal 1LL makes the first multiplication use long long. Both products then use the wider type. With a maximum of 1000 for each count, even the largest charge is comfortably representable.', 'Use the single-copy order to check the formula by hand. Then double only copies. The printing portion should double while the setup component is charged once per order.']
      },
      {
        title: 'Translate the input contract into C#',
        paragraphs: [
          'A colleague implements the same desk in C#. Console.ReadLine reads a line and int.TryParse attempts to convert the supplied text to a whole number. The Boolean return tells the caller whether conversion succeeded. The out variable receives the parsed result on success. Testing the return lets the program distinguish a customer typing zero from an unsuccessful conversion. Check the shop’s allowed range after the conversion.',
          'This top-level C# console example uses a single count. Run it as Program.cs in a console project with dotnet run. Compare its line boundary with the C++ stream example. A line containing 12x fails as a whole here. Both languages compute an integer quotient when given two int operands. Carry over the odd-sum average from the debugger exercise when porting arithmetic between them.'
        ],
        language: 'csharp',
        code: String.raw`using System;

if (int.TryParse(Console.ReadLine(), out int pages) && pages >= 1 && pages <= 1000)
{
    Console.WriteLine(pages * 7);
}
else
{
    Console.WriteLine("invalid");
}`,
        drill: { prompt: 'The C# program reads the line 12x. What word does it print?', answer: 'invalid', hint: 'TryParse receives the entire line.', explanation: 'The trailing letter prevents integer conversion. The program follows the else branch.' }
      },
      {
        title: 'Challenge · A reproducible print quote',
        paragraphs: [
          'A quote will be pasted into a work order, so a partial order must produce a clear result. The first two inputs are pages and copies. First establish that both conversions succeeded, then reject extra text and out-of-range values. Only an accepted record reaches price calculation. This order of operations also makes a rejected order cheap to diagnose.',
          'Use a pair of orders to challenge the placement of the setup charge. Hold pages fixed, increase copies by one, and calculate how much the price should increase. Then try a malformed second field and a third token. If both still produce a numeric price, inspect the stream test before changing the arithmetic.'
        ],
        language: 'cpp',
        lab: {
          prompt: 'Read the first line as an order with exactly two integers from 1 through 1000 each. Permit surrounding whitespace. Print the integer quote followed by a space, cents and a newline. Charge 40 cents per order plus 7 cents per page per copy. For any invalid record print invalid and a newline.',
          ...consolePrograms(
            String.raw`    std::string line;
    std::getline(input, line);
    std::istringstream fields(line);
    int pages{}, copies{};
    if (!(fields >> pages >> copies)) {
        output << "invalid\n";
        return;
    }
    // Check the record and implement the invoice.
    output << pages << " cents\n";`,
            String.raw`    std::string line;
    std::getline(input, line);
    std::istringstream fields(line);
    int pages{}, copies{};
    char extra{};
    if (!(fields >> pages >> copies) || (fields >> extra) ||
        pages < 1 || pages > 1000 || copies < 1 || copies > 1000) {
        output << "invalid\n";
        return;
    }
    const long long totalCents = 40 + 7LL * pages * copies;
    output << totalCents << " cents\n";`,
            [['3 2', '82 cents\n'], [' 1 1 ', '47 cents\n'], ['1000 1000', '7000040 cents\n'], ['0 2', 'invalid\n'], ['2 1001', 'invalid\n'], ['3', 'invalid\n'], ['2 3x', 'invalid\n'], ['2 3 4', 'invalid\n'], ['', 'invalid\n']]
          ),
          checks: ['3 2 gives 82 cents. A one-page, one-copy order costs 47 cents.', '1000 1000 gives 7000040 cents. Reject 0 2 and 2 1001.', 'A blank line, a missing count, 2 3x and 2 3 4 each give invalid.'],
          extension: 'Add an alternative tariff with a 100-cent setup fee and a 5-cent unit price. Find a number of printed sides at which both quotes agree, then use the neighboring counts to verify which tariff becomes cheaper.'
        }
      }
    ],
    questions: [
      { prompt: 'A new source file defines minutes(int). The caller compiles, but the final build reports an unresolved minutes(int). Which action addresses that evidence?', options: ['Initialize the result to zero', 'Set a breakpoint inside minutes', 'Link the object containing the matching definition', 'Change the output label'], correct: 2, hint: 'The caller already has a usable declaration.', explanation: 'The linker needs the compiled definition to connect it to the call.', slide: 2 },
      { prompt: 'Which expression stores 2.75 for a measured length of 275 centimeters?', options: ['275 / 100.0', 'static_cast<double>(275 / 100)', '275 % 100', '275 / 100'], correct: 0, hint: 'Inspect the operands at the moment division occurs.', explanation: 'A floating operand makes the division floating-point. Casting an integer quotient afterward leaves it truncated.', slide: 4 },
      { prompt: 'A one-count order should reject trailing junk. Which test detects the x after a successful integer extraction from 12x?', options: ['Check whether the integer is positive', 'Compare the count with 12', 'Check whether the line began with whitespace', 'Attempt to extract one more non-whitespace character from the same line stream'], correct: 3, hint: 'The numeric prefix has already been consumed.', explanation: 'The extra extraction reads the x. A clean line ending in whitespace has no extra character to extract.', slide: 6 },
      { prompt: 'A debugger shows a mean of 3 for counts 3 and 4. Which next experiment isolates the cause?', options: ['Change both counts to 4', 'Keep the inputs and change the divisor from 2 to 2.0', 'Print more trailing zeros', 'Move the output statement above the initializer'], correct: 1, hint: 'Keep the failing inputs fixed while changing the arithmetic.', explanation: 'This changes the division type, so the odd sum can produce the expected half unit.', slide: 7 },
      { prompt: 'A customer increases a 3-page order from two copies to three. At the print desk’s rates, how much should the total increase?', options: ['7 cents', '40 cents', '21 cents', '61 cents'], correct: 2, hint: 'Count only the sides added by one extra copy.', explanation: 'Three additional sides at 7 cents add 21 cents. The setup charge applies once to either order.', slide: 8 }
    ],
    sources: [
      { label: 'Deitel and Deitel · publisher contents', url: deitelContents, note: 'Consulted the Late Objects 7e table of contents for chapters 1–2 and the debugger appendices. These are chapter alignments for the original bench and print-desk exercises.' },
      { label: 'John Sharp · Microsoft Press sample', url: sharpSample, note: 'The sample contents place console setup in chapter 1 and numeric expressions in chapter 2. These chapter listings guide the C# comparison.' },
      { label: 'GCC · stages of compilation', url: 'https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html', note: 'Reference for the compile-only option, object files and selecting an output filename.' },
      { label: 'C++17 working draft · multiplicative operators', url: 'https://timsong-cpp.github.io/cppwp/n4659/expr.mul', note: 'Specifies quotient, remainder, operand conversions and the integer reconstruction identity.' },
      { label: 'Microsoft Learn · arithmetic operators in C#', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/arithmetic-operators', note: 'Documents integer division and the conversion needed for a fractional quotient.' }
    ]
  });

  window.courseModules.push({
    id: 'control',
    title: 'Decisions and loops at a sorting station',
    summary: 'Turn shipping rules into exclusive branches, trace exactly which inputs a loop consumes, and detect a sustained high reading in a stream of sensor data.',
    weeks: 'Week 2',
    slides: [
      {
        title: 'Session 1 · Put a boundary into executable terms',
        paragraphs: [
          'A station accepts parcels weighing from 1 through 30 kilograms, including both endpoints. Translate this to two comparisons joined by logical AND. A parcel qualifies only if both comparisons succeed. Its rejection rule can be written as an OR of the two ways to fall outside the interval. Read each expression aloud using the units. An expression that sounds like a different requirement deserves another look.',
          'The mathematical shorthand 1 <= kg <= 30 is a trap in C++. The first comparison produces a bool. The second comparison then compares the promoted Boolean value, either 0 or 1, with 30, which makes it true even for 90 kilograms. Draw the comparisons separately and try the nearest integer on each side of each boundary. These cases give more information about endpoint mistakes than four ordinary parcels.'
        ],
        language: 'cpp',
        code: String.raw`const bool accepted = kg >= 1 && kg <= 30;
const bool rejected = kg < 1 || kg > 30;`,
        trace: { headers: ['kg', 'kg >= 1', 'kg <= 30', 'accepted'], rows: [['0', 'false', 'true', 'false'], ['1', 'true', 'true', 'true'], ['30', 'true', 'true', 'true'], ['31', 'true', 'false', 'false']] },
        drill: { prompt: 'For kg = 31, what Boolean value does kg < 1 || kg > 30 have? Enter true or false.', answer: 'true', hint: 'Either side can establish rejection.', explanation: 'The upper-bound test succeeds even though the lower-bound test fails.' }
      },
      {
        title: 'Arrange overlapping rules by priority',
        paragraphs: [
          'A conveyor prints one route per ticket. Valid tickets weighing up to 5 kilograms use the small lane, and heavier valid tickets use the belt. If the clerk requests express service above 10 kilograms, send the ticket to review before choosing either ordinary lane. A 12-kilogram express parcel meets two descriptions. Decide which rule wins while the specification is still in front of you.',
          'An if followed by else if tests the next condition only after the earlier one fails. An else handles every value that reaches it. With three independent if statements, several bodies can run for one parcel. Early returns in a classification function give another way to make a decision final. Write braces even around a one-line action when editing a branch so a second action you add belongs to the intended path.'
        ],
        language: 'cpp',
        code: String.raw`// Input has already passed the weight and service checks.
if (service == 'E' && kg > 10) {
    std::cout << "review";
} else if (kg <= 5) {
    std::cout << "small";
} else {
    std::cout << "belt";
}`,
        walkthrough: ['Trace E 10, E 11 and R 11 in order. At 10 the strict comparison fails. At 11 express receives review. A regular parcel of the same weight reaches the last branch.', 'Move the kg > 5 belt rule above the express rule as a thought experiment. Find a single input that would expose the change in priority even if all the lightweight tests passed.']
      },
      {
        title: 'Dispatch on a discrete code with switch',
        paragraphs: [
          'A command selector receives a letter. A switch evaluates the selector and transfers control to the matching case label, or to default when no case matches. In C++, execution can proceed from one labeled section into the next. Two adjacent labels above one action can intentionally share a route. A break after that action exits the nearest enclosing switch or loop. If the switch itself sits in a loop, the next statement after the switch still runs.',
          'Use the code below to model a scanner that accepts either capitalization of R. Remove the first break on paper and trace an uppercase R. It would print both regular and express. A C# switch also permits several labels on one section, but requires a transfer of control at the end of a reachable nonempty section. A C++ switch over characters is convenient for service identities. Use relational guards to express weight intervals.'
        ],
        language: 'cpp',
        code: String.raw`switch (service) {
case 'r':
case 'R':
    std::cout << "regular ";
    break;
case 'E':
    std::cout << "express ";
    break;
default:
    std::cout << "unknown ";
}`,
        drill: { prompt: 'With both breaks present, which word is printed for lowercase r?', answer: 'regular', hint: 'Find the first executable statement below its label.', explanation: 'Both labels enter the same section, and its break leaves the switch after one word.' }
      },
      {
        title: 'Guard an operation with short-circuit evaluation',
        paragraphs: [
          'A supervisor asks whether a crew is processing at least four parcels per worker. For a nonnegative parcel count and a positive worker count, the whole-number quotient can answer this particular threshold question. When nobody is assigned, define the answer as false. Put the validity test on the left of &&. The built-in operator evaluates its right operand only when the left side is true. That sequencing makes the division safe for a zero crew.',
          'The built-in || operator has the complementary rule. Once the left side is true, the result is already known. Keep side effects such as increasing an audit counter in their own statements when they should happen for every parcel. A side effect on a skipped right operand will disappear on precisely the inputs that short-circuit. C# uses the same conditional evaluation for Boolean && and ||.'
        ],
        language: 'cpp',
        code: String.raw`const bool meetsTarget = workers > 0 && parcels / workers >= 4;`,
        trace: { headers: ['Parcels', 'Workers', 'Division evaluated?', 'meetsTarget'], rows: [['12', '0', 'no', 'false'], ['11', '3', 'yes, 11 / 3 = 3', 'false'], ['12', '3', 'yes, 12 / 3 = 4', 'true']] },
        walkthrough: ['Use 15 parcels and 4 workers to predict the result, then increase parcels by one. Explain the first count that can reach the target.', 'Reversing the two operands lets the program attempt division before testing the crew size. A later check cannot repair an operation that already ran.']
      },
      {
        title: 'Challenge · Parcel lane dispatcher',
        paragraphs: [
          'Build a dispatcher a clerk can verify from a short decision table. The transport contract supplies one service letter and one integer weight. The dispatcher owns the business rules for allowed letters, allowed weights and the review threshold. Give each test row one expected word. Choose some rows with the same weight but different services so the table distinguishes a service rule from a weight rule.',
          'The starter routes every readable ticket to the belt. Add validation as a guard and then refine the remaining cases. Run with --test after each change. As soon as a previously passing row fails, trace that row from the first condition. Often the defect is a valid rule placed where it captures a ticket meant for a later branch.'
        ],
        language: 'cpp',
        lab: {
          prompt: 'For one service letter and one integer weight in kilograms, accept uppercase R or E and weights 1 through 30. Output invalid for an unknown service, out-of-range weight or missing field. For valid E above 10 output review. Otherwise output small up to 5 or belt above 5. End the single result with a newline.',
          ...consolePrograms(
            String.raw`    char service{};
    int kg{};
    if (!(input >> service >> kg)) {
        output << "invalid\n";
        return;
    }
    // Decide whether this ticket belongs on the belt.
    output << "belt\n";`,
            String.raw`    char service{};
    int kg{};
    if (!(input >> service >> kg) || (service != 'R' && service != 'E') ||
        kg < 1 || kg > 30) {
        output << "invalid\n";
    } else if (service == 'E' && kg > 10) {
        output << "review\n";
    } else if (kg <= 5) {
        output << "small\n";
    } else {
        output << "belt\n";
    }`,
            [['R 1', 'small\n'], ['E 5', 'small\n'], ['R 6', 'belt\n'], ['E 10', 'belt\n'], ['E 11', 'review\n'], ['R 30', 'belt\n'], ['E 31', 'invalid\n'], ['R 0', 'invalid\n'], ['X 3', 'invalid\n'], ['r 3', 'invalid\n'], ['E', 'invalid\n']]
          ),
          checks: ['E 5 goes to small and R 6 goes to belt.', 'E 10 goes to belt, E 11 to review and R 30 to belt.', 'E 31, R 0, X 3, r 3 and a lone E each produce invalid.'],
          extension: 'Add a fragile service F whose valid parcels always go to hand sorting. Design a row that proves weight validation still takes precedence, plus a second row that distinguishes fragile handling from the ordinary small lane.'
        }
      },
      {
        title: 'Session 2 · Count exactly the scheduled samples',
        paragraphs: [
          'A controller takes one reading per slot. Slots are numbered from zero. For a run of three slots, the legal slot numbers are 0, 1 and 2. The for loop puts initialization, continuation test and update in one place. It performs initialization once, tests before the body, then updates after each completed iteration. With a count of zero, the first test fails and the body runs zero times.',
          'A loop invariant is a statement you can check at the same point on every visit. Here, at the start of each test, total equals the sum of the slot contributions already processed. Start at zero because the sum of no contributions is zero. Add exactly the new contribution inside the body. Once the test fails, every scheduled slot has contributed once. Changing < to <= adds a whole extra measurement.'
        ],
        language: 'cpp',
        code: String.raw`const int slots = 3;
int total = 0;
for (int slot = 0; slot < slots; ++slot) {
    total += 2 * slot + 1;
}
std::cout << total;`,
        trace: { headers: ['slot at test', 'total at test', 'Action'], rows: [['0', '0', 'add 1'], ['1', '1', 'add 3'], ['2', '4', 'add 5'], ['3', '9', 'exit']] },
        drill: { prompt: 'With slots changed to 4, what total prints?', answer: '16', hint: 'The one new slot has index 3.', explanation: 'The fourth contribution is 2 × 3 + 1, which adds 7 to the earlier total of 9.' }
      },
      {
        title: 'Stop at a sentinel, a failed read or the end of input',
        paragraphs: [
          'A hand scanner has no schedule. It emits integer readings and ends a batch with -1. A while condition can attempt to read a value before every iteration. A successful read places a new value in the variable. A failed read prevents entry. Testing only whether the stream has reached end-of-file can enter the body on a failed read, because end-of-file often becomes evident during the attempt to read the next value.',
          'Decide what each control transfer means. In this example -1 ends the batch, even when more input follows. Other negative readings are ignored. A continue skips the current addition and returns to the next read. Placing that read in the loop condition prevents a skipped value from being processed forever. This short example reports the sum of the valid prefix on a failed read. A protocol that rejects a whole malformed batch needs a separate error result.'
        ],
        language: 'cpp',
        code: String.raw`int reading{};
long long sum = 0;
while (std::cin >> reading) {
    if (reading == -1) {
        break;
    }
    if (reading < 0) {
        continue;
    }
    sum += reading;
}
std::cout << sum;`,
        drill: { prompt: 'For the batch 4 -3 2 -1 9, what sum prints?', answer: '6', hint: 'The two negative codes have different meanings.', explanation: 'The loop skips -3, adds 4 and 2, then exits at -1 before reading 9.' }
      },
      {
        title: 'Choose where the first test belongs',
        paragraphs: [
          'A station offers a calibration prompt at least once, then repeats only when the operator enters the word again. A do loop expresses that first unconditional visit. Its condition runs after the body, including on the first visit. A pretested while loop fits a stream that might contain no samples. Choosing the test position from the requirement removes the temptation to invent a fake first reading just to enter a loop.',
          'This C# console example counts the number of prompts. Pressing Enter on the very first prompt gives a count of one. An end-of-input result also ends the exchange. To transfer the idea to nested loops, imagine one prompt sequence per station. Put the prompt count inside the outer station loop if every station starts at zero. Put a fleet-wide count outside it if the second station should inherit the first station’s progress.'
        ],
        language: 'csharp',
        code: String.raw`using System;

int prompts = 0;
string? reply;
do
{
    Console.WriteLine("Enter again to repeat");
    prompts++;
    reply = Console.ReadLine();
}
while (reply == "again");
Console.WriteLine(prompts);`,
        walkthrough: ['Trace the lines again, again, stop. Make a mark when the prompt appears and another when the condition is evaluated. Both events occur three times.', 'In a C++ or C# for loop, continue proceeds to the update and then the test. In a while loop it proceeds to the test directly. Locate the action that makes progress on every path before inserting continue.']
      },
      {
        title: 'Keep the current run and the best run separately',
        paragraphs: [
          'A vibration sensor emits severity values from 0 through 9. Maintenance wants the longest uninterrupted run of readings at least 7. A total count of high readings loses the information about interruptions. At the end of each processed reading, keep current equal to the length of the high suffix ending here. A high value extends this suffix by one. A low value sets it to zero.',
          'Keep best equal to the greatest suffix length seen at any earlier or current position. Update it after extending current. A low reading ends a streak but the historical maximum survives. Updating best only when a low arrives misses a winning streak that reaches the end of the stream. Trace the state immediately after each update so all rows describe the same moment.'
        ],
        trace: { headers: ['Reading', 'current', 'best'], rows: [['initial', '0', '0'], ['8', '1', '1'], ['7', '2', '2'], ['3', '0', '2'], ['9', '1', '2'], ['8', '2', '2'], ['7', '3', '3']] },
        walkthrough: ['Change the third reading from 3 to 7 and predict both final counters before doing another trace. Removing a single interruption can merge two streaks.', 'Design three distinguishing batches on paper. An empty one checks initialization, an all-low one checks classification, and a batch ending on its longest high streak checks the timing of the maximum update.']
      },
      {
        title: 'Challenge · Vibration watch',
        paragraphs: [
          'An operator can end a batch explicitly, or send a finite file that ends immediately after the last reading. Report the same result for both endings. Treat a malformed or out-of-range token encountered before termination as a failed batch. Discard its partial result. The report therefore accumulates silently and prints the answer only after the loop completes successfully.',
          'Read one whitespace-delimited token at a time. Parse that token in a temporary stream and try to read one trailing character, as in the print-desk lesson. This catches a mistyped -1x before it can terminate the batch. Prove the loop makes progress by pointing to the token read in its condition. Use the two counters from the trace to process a long file without saving all its readings.'
        ],
        language: 'cpp',
        lab: {
          prompt: 'Given up to 30000 tokens, print the longest run of readings from 7 through 9. Values from 0 through 6 reset the current streak. Stop on integer -1 or end of input. Ignore everything after the sentinel. Before it, any malformed token or integer outside 0 through 9 other than -1 produces invalid. Print one result and a newline.',
          ...consolePrograms(
            String.raw`    std::string token;
    int best = 0;
    while (input >> token) {
        std::istringstream field(token);
        int reading{};
        char extra{};
        if (!(field >> reading) || (field >> extra)) {
            output << "invalid\n";
            return;
        }
        if (reading == -1) {
            break;
        }
        // Validate the reading and update the two streak counters.
    }
    output << best << '\n';`,
            String.raw`    std::string token;
    int current = 0;
    int best = 0;
    while (input >> token) {
        std::istringstream field(token);
        int reading{};
        char extra{};
        if (!(field >> reading) || (field >> extra)) {
            output << "invalid\n";
            return;
        }
        if (reading == -1) {
            break;
        }
        if (reading < 0 || reading > 9) {
            output << "invalid\n";
            return;
        }
        if (reading >= 7) {
            ++current;
            if (current > best) {
                best = current;
            }
        } else {
            current = 0;
        }
    }
    output << best << '\n';`,
            [['', '0\n'], ['-1 9', '0\n'], ['0 6', '0\n'], ['8 7 3 9 8 7', '3\n'], ['7 7 2 9 -1 junk', '2\n'], ['7 10', 'invalid\n'], ['-2', 'invalid\n'], ['7 -1x', 'invalid\n'], ['bad', 'invalid\n']]
          ),
          checks: ['An empty file, -1 9 and 0 6 each produce 0.', '8 7 3 9 8 7 produces 3 at end of input. The batch 7 7 2 9 -1 junk produces 2.', '7 10, -2, bad and 7 -1x each produce invalid.'],
          extension: 'Report the one-based start position of the longest run as a second field. Resolve ties in favor of the earliest run. Use position zero for an all-low batch. Trace two equal-length runs before implementing the update.'
        }
      }
    ],
    questions: [
      { prompt: 'A validator accepts every weight when written as 1 <= kg <= 30 in C++. Which replacement implements the inclusive interval?', options: ['kg >= 1 || kg <= 30', 'kg >= 1 && kg <= 30', 'kg > 1 && kg < 30', 'kg < 1 || kg > 30'], correct: 1, hint: 'A valid weight satisfies both endpoint constraints.', explanation: 'The conjunction combines two Boolean comparisons while including 1 and 30.', slide: 1 },
      { prompt: 'An 11-kilogram express ticket incorrectly goes to the belt. Which ordering enforces review priority after validation?', options: ['Test the express-over-10 rule before the ordinary lane rules', 'Assign belt to every weight above 5 first and return', 'Change the small limit to 11', 'Send every express ticket to review'], correct: 0, hint: 'This ticket satisfies two descriptions.', explanation: 'Handling the exception first prevents the ordinary heavy-parcel branch from capturing it.', slide: 2 },
      { prompt: 'Which expression safely answers the crew threshold question when workers can be zero?', options: ['parcels / workers >= 4 || workers == 0', 'parcels / workers >= 4 && workers > 0', 'workers >= 0 && parcels / workers >= 4', 'workers > 0 && parcels / workers >= 4'], correct: 3, hint: 'Division may run only after a positive divisor is established.', explanation: 'A zero crew makes the left side false and skips the division entirely.', slide: 4 },
      { prompt: 'A controller must process zero slots when slots equals zero. Which header visits precisely the legal indices for any count from 0 through 100?', options: ['for (int i = 0; i <= slots; ++i)', 'for (int i = 1; i < slots; ++i)', 'for (int i = 0; i < slots; ++i)', 'for (int i = slots; i >= 0; --i)'], correct: 2, hint: 'The first legal index is zero and the count itself is outside the range.', explanation: 'The strict pretest rejects the empty range immediately and otherwise visits zero through slots minus one.', slide: 6 },
      { prompt: 'A monitor returns 1 on 8 4 7 9 even though the last streak has length 2. It updates best only when a low arrives. Which change repairs this?', options: ['Count all high readings in a single total', 'Compare current with best immediately after each high extends the run', 'Reset best on every low', 'Start current at one'], correct: 1, hint: 'A file can end immediately after the winning reading.', explanation: 'Updating the maximum as a streak grows includes the final streak even without a following low.', slide: 9 }
    ],
    sources: [
      { label: 'Deitel and Deitel · publisher contents', url: deitelContents, note: 'Chapters 3–4 in the consulted Late Objects 7e contents align with decision and repetition exercises.' },
      { label: 'John Sharp · Microsoft Press sample contents', url: sharpSample, note: 'The sample lists decisions in chapter 4 and iteration in chapter 5. These entries give the topical alignment for the C# comparisons.' },
      { label: 'C++17 working draft · iteration statements', url: 'https://timsong-cpp.github.io/cppwp/n4659/stmt.iter', note: 'Defines the timing of while, do and for conditions and the update reached by continue in a for loop.' },
      { label: 'Microsoft Learn · C++ switch', url: 'https://learn.microsoft.com/en-us/cpp/cpp/switch-statement-cpp?view=msvc-170', note: 'Documents case selection, break and progression into later labeled statements.' },
      { label: 'Microsoft Learn · C# selection statements', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/selection-statements', note: 'Documents C# switch sections, grouped labels and restrictions on fall-through.' }
    ]
  });
}

window.courseModules.push({
  "id": "functions",
  "title": "Functions, contracts and recursive calls",
  "weeks": "Week 2",
  "summary": "Design small interfaces, trace parameter binding and turn a recurrence into a tested C++ function.",
  "slides": [
    {
      "title": "Specify what crosses the call boundary",
      "paragraphs": [
        "Start with a task from the measurement bench. A caller has three readings and wants the largest. A function declaration tells the compiler the name, parameter types and result type. It cannot tell the caller whether empty input is permitted. Write that part of the contract yourself. If the function accepts exactly three integers, every call has a defined result, including an all-negative input."
      ],
      "code": "int largest(int a, int b, int c);\nint peak = largest(-8, -3, -9); // peak becomes -3",
      "walkthrough": [
        "Choose a meaningful name and the narrowest inputs needed to compute the result.",
        "Initialize a candidate to the first argument. Starting at zero silently assumes at least one reading is nonnegative.",
        "After checking b and c, return the candidate. The caller decides how to display it."
      ]
    },
    {
      "title": "Trace copies and references",
      "paragraphs": [
        "A value parameter initializes a new local object. Assignment changes that local object until the call returns. A non-const reference binds to the supplied object. Assignment through either name writes the same storage. In C#, ordinary int parameters are copied too. A ref int parameter requires ref at the call site as well as in the declaration."
      ],
      "code": "void advance(int copy, int& live) { ++copy; live += copy; }\nint n = 3;\nadvance(n, n);",
      "trace": {
        "headers": [
          "Step",
          "copy",
          "n (also live)"
        ],
        "rows": [
          [
            "Entry",
            "3",
            "3"
          ],
          [
            "Increment copy",
            "4",
            "3"
          ],
          [
            "Add to live",
            "4",
            "7"
          ]
        ]
      },
      "drill": {
        "prompt": "After this call, what integer does n hold?",
        "answer": "7",
        "hint": "Follow the independent copy first.",
        "explanation": "The local copy becomes four, and the reference adds four to the original three."
      }
    },
    {
      "title": "Separate visibility, storage and the inline rule",
      "paragraphs": [
        "Braces restrict where a local name is visible. A second declaration in an inner block can hide the first without changing its value. Each normal call receives its own automatic local variables. A static local is different: its value persists between calls, which can make tests depend on call order.",
        "An inline function defined identically in a shared header can appear in multiple translation units under the language’s definition rules. The compiler may emit a call to it. Reason about behavior using the ordinary call contract, even when an optimizer can remove the call."
      ],
      "code": "inline int doubled(int n) { return n + n; }\nint x = 2;\n{ int x = 5; x = doubled(x); }\n// outer x is still 2"
    },
    {
      "title": "Lab · update a peak without losing negative readings",
      "paragraphs": [
        "Write a helper that receives the current peak by reference. Return whether the new reading established a strictly larger peak. A tie must leave both the peak and the “new record” indicator consistent. Keep printing outside the helper so the tests can observe its two outputs directly."
      ],
      "lab": {
        "prompt": "Implement updatePeak and run the assertions. Trace a call with a smaller sample before typing the condition.",
        "starter": "#include <cassert>\n\nbool updatePeak(int& peak, int sample) { return false; }\n\nint main() { int p=-8; assert(updatePeak(p,-3)); assert(p==-3); assert(!updatePeak(p,-3)); assert(!updatePeak(p,-9)); assert(p==-3); }",
        "solution": "#include <cassert>\n\nbool updatePeak(int& peak, int sample) {\n    if (sample <= peak) return false;\n    peak = sample;\n    return true;\n}\n\nint main() { int p=-8; assert(updatePeak(p,-3)); assert(p==-3); assert(!updatePeak(p,-3)); assert(!updatePeak(p,-9)); assert(p==-3); }",
        "checks": [
          "A larger negative reading updates the caller.",
          "A tie returns false and a smaller reading leaves the peak unchanged."
        ],
        "extension": "Replace the reference with a value parameter, predict which assertion fails first, then confirm."
      }
    },
    {
      "title": "Turn a recurrence into calls",
      "paragraphs": [
        "Count readings above a threshold in the first n entries. The empty prefix contributes zero. For a nonempty prefix, count the first n−1 entries and add one if the last value exceeds the threshold. This definition gives a base case, a smaller subproblem, and the operation performed on return. Require n to be at most the number of readings.",
        "Check n before computing n−1. Subtracting from an unsigned zero wraps. The base case also ensures the empty prefix never indexes the vector. A large input can exhaust the call stack even when the recurrence is mathematically correct."
      ],
      "trace": {
        "headers": [
          "n",
          "last reading",
          "partial count on return"
        ],
        "rows": [
          [
            "0",
            "none",
            "0"
          ],
          [
            "1",
            "9",
            "1"
          ],
          [
            "2",
            "4",
            "1"
          ],
          [
            "3",
            "8",
            "2"
          ]
        ]
      }
    },
    {
      "title": "Follow the return path",
      "paragraphs": [
        "For readings 9, 4, 8 with threshold 6, the call for three entries waits for the call for two. The smaller calls eventually return zero for the empty prefix. Returning then adds the contribution from 9, then 4, then 8. A debugger’s call stack shows the suspended calls, each with its own n but sharing one const reference to the readings."
      ],
      "drill": {
        "prompt": "How many calls are entered including the base case, starting with n = 3?",
        "answer": "4",
        "hint": "List each prefix length down to zero.",
        "explanation": "The calls handle lengths 3, 2, 1 and 0. Only three calls examine an element."
      }
    },
    {
      "title": "Choose between a loop and a recursive helper",
      "paragraphs": [
        "In a loop the accumulator is explicit and one stack frame suffices. Recursion stores pending work in call frames. Both versions inspect n elements here. For unbounded input a loop avoids depth-dependent storage. On branching structures such as trees, expressing one call per child can make the recursive version easier to verify."
      ],
      "code": "int count = 0;\nfor (int v : readings) {\n    if (v > limit) ++count;\n}"
    },
    {
      "title": "Lab · implement the prefix recurrence",
      "paragraphs": [
        "Translate the definition literally. Establish the empty case first, choose the valid final index, and combine a single comparison with the smaller result. Check an empty prefix of a nonempty vector as well as a full prefix. This distinguishes n, a count, from the final index."
      ],
      "lab": {
        "prompt": "Implement recursive countAbove for 0 <= n <= a.size().",
        "starter": "#include <vector>\n#include <cstddef>\n#include <cassert>\n\nint countAbove(const std::vector<int>& a, std::size_t n, int limit) { return 0; }\n\nint main() { std::vector<int> a{9,4,8}; assert(countAbove(a,0,6)==0); assert(countAbove(a,2,6)==1); assert(countAbove(a,3,8)==1); }",
        "solution": "#include <vector>\n#include <cstddef>\n#include <cassert>\n\nint countAbove(const std::vector<int>& a, std::size_t n, int limit) {\n    if (n == 0) return 0;\n    return countAbove(a, n-1, limit) + (a[n-1] > limit ? 1 : 0);\n}\n\nint main() { std::vector<int> a{9,4,8}; assert(countAbove(a,0,6)==0); assert(countAbove(a,2,6)==1); assert(countAbove(a,3,8)==1); }",
        "checks": [
          "The empty prefix returns zero.",
          "A reading equal to the limit is excluded."
        ],
        "extension": "Implement an iterative version and compare both on every prefix of the same vector."
      }
    }
  ],
  "questions": [
    {
      "slide": 1,
      "prompt": "What initial peak works for three negative inputs?",
      "options": [
        "Zero",
        "The first input",
        "The last index"
      ],
      "correct": 1,
      "hint": "Choose a candidate from the data.",
      "explanation": "Starting from a reading avoids introducing an artificial zero."
    },
    {
      "slide": 2,
      "prompt": "Which parameter lets assignment update the caller’s int?",
      "options": [
        "int",
        "const int",
        "int&"
      ],
      "correct": 2,
      "hint": "Which type provides a writable alias?",
      "explanation": "A non-const reference denotes the supplied object."
    },
    {
      "slide": 3,
      "prompt": "What can an inline header function still do?",
      "options": [
        "Execute as an ordinary function call",
        "Share every local variable",
        "Ignore type checking"
      ],
      "correct": 0,
      "hint": "Inlining optimization is optional.",
      "explanation": "The inline declaration does not guarantee machine-code substitution."
    },
    {
      "slide": 5,
      "prompt": "What must the empty prefix do before indexing?",
      "options": [
        "Read a[0]",
        "Return zero",
        "Subtract one from n"
      ],
      "correct": 1,
      "hint": "There is no last entry.",
      "explanation": "Returning first avoids unsigned underflow and invalid access."
    },
    {
      "slide": 7,
      "prompt": "Why prefer the loop for a very long flat sequence?",
      "options": [
        "It examines no values",
        "It sorts first",
        "Its call-stack usage is independent of length"
      ],
      "correct": 2,
      "hint": "Think about suspended calls.",
      "explanation": "The loop keeps one accumulator without one call frame per prefix."
    }
  ],
  "sources": [
    {
      "label": "Deitel and Deitel · Chapter 5",
      "url": "https://www.pearson.com/en-us/subject-catalog/p/c-how-to-program-late-objects-version/P200000014443",
      "note": "Publisher chapter alignment for functions and recursion."
    },
    {
      "label": "Sharp · Chapter 3",
      "url": "https://www.microsoftpressstore.com/store/microsoft-visual-c-sharp-step-by-step-9780137619832",
      "note": "Methods, scope and parameter comparisons."
    }
  ]
});
