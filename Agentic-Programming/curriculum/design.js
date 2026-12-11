// Classic script. Each block keeps the downloadable programs local to its module.
{
  const ticket = `#include <iostream>
#include <stdexcept>

class Ticket {
    int pages_;
public:
    explicit Ticket(int pages) : pages_(pages) {
        if (pages < 1 || pages > 1000)
            throw std::invalid_argument("expected 1 to 1000 pages");
    }
    int pages() const { return pages_; }
    virtual int sheets() const { return pages_; }
    virtual ~Ticket() = default;
};`;

  const duplex = `class Duplex final : public Ticket {
public:
    using Ticket::Ticket;
    int sheets() const override {
        return pages() / 2 + pages() % 2;
    }
};`;

  const estimateMain = `int estimate(const Ticket& item) {
    return item.sheets();
}

int main() {
    bool ok = estimate(Ticket(5)) == 5;
    for (int n : {1, 4, 5, 1000}) {
        int actual = estimate(Duplex(n));
        std::cout << n << " pages -> " << actual << " sheets\\n";
        ok = ok && actual == (n + 1) / 2;
    }
    for (int n : {0, 1001}) {
        try { Duplex invalid(n); ok = false; }
        catch (const std::invalid_argument&) {}
    }
    return ok ? 0 : 1;
}`;

  function batchProgram(totalBody) {
    return `#include <memory>
#include <vector>
${ticket}

${duplex}

class Proof final : public Ticket {
public:
    using Ticket::Ticket;
    int sheets() const override { return Ticket::sheets() + 1; }
};

using Batch = std::vector<std::unique_ptr<Ticket>>;

long long paperNeeded(const Batch& batch) {
${totalBody}
}

int main() {
    Batch jobs;
    bool ok = paperNeeded(jobs) == 0;
    jobs.push_back(std::make_unique<Ticket>(4));
    jobs.push_back(std::make_unique<Duplex>(5));
    jobs.push_back(std::make_unique<Proof>(2));
    auto first = paperNeeded(jobs);
    auto again = paperNeeded(jobs);
    std::cout << first << " sheets, repeat " << again << '\\n';
    ok = ok && first == 10 && again == 10 && jobs.size() == 3;
    jobs.erase(jobs.begin() + 1);
    auto remaining = paperNeeded(jobs);
    std::cout << remaining << " sheets after removal\\n";
    return ok && remaining == 7 ? 0 : 1;
}`;
  }

  window.courseModules.push({
    id: 'inheritance',
    title: 'Inheritance and polymorphism at the print desk',
    summary: 'Build paper estimates from a shared ticket contract, trace virtual calls, and keep mixed jobs alive for a second estimate.',
    weeks: 'Weeks 9–10',
    slides: [
      {
        title: 'Session 1 · What does a ticket promise?',
        paragraphs: [
          'A print shop quotes paper use before it schedules a job. The clerk knows the number of document pages. A single-sided job uses one sheet per page. A duplex job can place two pages on one sheet. A proof job may consume an extra sheet to check alignment. Write down the question the clerk needs answered in all three cases. “How many sheets should I reserve?” survives all three changes of equipment.',
          'Give Ticket an invariant of 1 to 1000 document pages. Give sheets() a separate promise. It reports a positive estimate for this job, and asking twice returns the same number until the job changes. The distinction matters. If Ticket promised one sheet per page for every kind of job, a duplex ticket would violate that promise. A default calculation can be more specific than the guarantee clients receive.'
        ],
        walkthrough: [
          'Classify a paper tray. A tray has a remaining capacity and can receive a refill. Passing a tray to the quoting function would force someone to invent a document length. Model the tray separately.',
          'Write a client assertion that would survive a new finishing process. For any valid job, checking that its estimate is positive is sound. Checking that the estimate equals the document length assumes a particular production method.'
        ]
      },
      {
        title: 'Build the base part before asking a virtual question',
        paragraphs: [
          'Every Duplex object contains a Ticket base subobject. Its constructor establishes the page limit once, before clients receive the finished ticket. Private storage gives every derived calculation the same validated quantity through pages(). A protected writable integer would let a derived class turn a valid order into a negative one after construction. A read-only public query also gives the clerk a straightforward way to display the original order.',
          'The constructor below can throw. If validation fails, construction ends and no completed ticket reaches the caller. During construction or destruction, virtual calls on the object being built or torn down dispatch within the class currently under construction or destruction. Calling an override to validate fields belonging to a more derived class would therefore be a poor initialization scheme. Supply required data explicitly, then make virtual calls on the completed object.'
        ],
        language: 'C++', code: ticket,
        drill: {prompt: 'How many completed Ticket objects does the expression Ticket(0) produce?', answer: '0', hint: 'Follow the throw before the constructor can finish.', explanation: 'The argument fails the invariant. The constructor exits by throwing and the expression supplies no completed ticket.'}
      },
      {
        title: 'Follow one call through the base reference',
        paragraphs: [
          'The declaration of estimate accepts any object that can bind to a constant Ticket reference. The compiler checks that the name sheets exists on Ticket and can be called through that reference. At run time a virtual call uses the final override for the object. The same line in estimate can therefore produce a different figure for two jobs with identical page counts. Put a breakpoint in each sheets body and inspect which breakpoint a call reaches.',
          'Integer division gives the number of full pairs in a duplex run. The remainder is either zero or one for the allowed positive page counts. That last page occupies a sheet by itself. Public inheritance permits a caller to supply Duplex wherever a Ticket reference is required. The override specifier asks the compiler to diagnose a mismatch, including accidentally dropping the const qualifier on the member function.'
        ],
        language: 'C++', code: duplex + '\n\nint estimate(const Ticket& item) { return item.sheets(); }',
        trace: {headers: ['Argument', 'Parameter type', 'Selected body', 'Sheets'], rows: [['Ticket(5)', 'const Ticket&', 'Ticket', '5'], ['Duplex(5)', 'const Ticket&', 'Duplex', '3'], ['Duplex(4)', 'const Ticket&', 'Duplex', '2']]},
        drill: {prompt: 'What integer does estimate(Duplex(7)) return?', answer: '4', hint: 'Count full pairs and one remaining page.', explanation: 'Three pairs occupy three sheets. The seventh page starts the fourth sheet.'}
      },
      {
        title: 'Find the copy that loses the override',
        paragraphs: [
          'Suppose estimates agree at the counter but change when sent to a reporting function. Check the function signature before editing the arithmetic. A Ticket parameter passed by value constructs a separate Ticket from the base portion of its argument. The parameter is a complete base object. A later virtual call on that copy can only use its base implementation. This loss of the derived portion is called object slicing.',
          'You can reproduce the failure without a container. Run the two expressions below with a five-page order and record the dynamic type of the receiver in each function. The first expression borrows the original. The second creates a distinct object. A vector of Ticket values has the same issue when you insert a Duplex. For synchronous inspection, borrow by const reference. For storage lasting beyond the call, also identify who keeps each object alive.'
        ],
        language: 'C++', code: `int borrowed(const Ticket& t) { return t.sheets(); }
int copied(Ticket t)          { return t.sheets(); }

Duplex booklet(5);
// In main:
// std::cout << borrowed(booklet) << " " << copied(booklet);`,
        drill: {prompt: 'What two integers would the commented output statement print, in order?', answer: '3 5', hint: 'The parameter in copied has dynamic type Ticket.', explanation: 'Borrowing preserves the duplex receiver. Copying into a Ticket value selects the five-sheet base calculation.'}
      },
      {
        title: 'Challenge · Quote the last odd page',
        paragraphs: [
          'Repair an estimator that silently overorders paper. The starter already checks document length and calls through the same signature that the print clerk uses. It inherits the single-sided calculation. Observe which of the test orders happens to give the right result with that inherited implementation. A passing one-page example alone would let this defect reach the shop.',
          'Keep the constructor inherited so a duplex order is subject to exactly the same input limits. Compile the download as C++17, run it, and compare each line to a hand sketch of front and back page numbers. Use an even length to detect unconditional rounding up, an odd length to detect truncation, and the upper limit to verify that the acceptance boundary is inclusive.'
        ],
        language: 'C++',
        lab: {
          prompt: 'In Duplex, implement a const override that reserves one sheet per complete or partial pair. Keep estimate callable through Ticket. Run the harness before and after the change and explain the first order on which the original estimate diverged.',
          starter: [ticket, 'class Duplex final : public Ticket {\npublic:\n    using Ticket::Ticket;\n    // TODO: supply the duplex sheet estimate.\n};', estimateMain].join('\n\n'),
          solution: [ticket, duplex, estimateMain].join('\n\n'),
          checks: ['Single-sided 5 uses 5 sheets. Duplex 1, 4, 5 and 1000 use 1, 2, 3 and 500.', 'Constructing a duplex ticket for 0 or 1001 pages throws invalid_argument.', 'The executable exits with status 0 when every case passes.'],
          extension: 'Create a FourUp ticket for a machine that puts four pages on each sheet. Add cases for 3, 4 and 5 pages, then send each through the existing estimate function.'
        }
      },
      {
        title: 'Session 2 · Give a mixed batch an owner',
        paragraphs: [
          'The evening clerk closes the input screen before the print room requests its estimate. References to local tickets in the closed screen would dangle. Represent the batch as a vector of unique_ptr<Ticket>. Each element owns one dynamically allocated object. make_unique<Duplex>(5) constructs a Duplex and returns an owner that can transfer into a base-class owning pointer. Moving that pointer preserves the identity and dynamic type of the job.',
          'During estimation the batch lends access to the jobs. Iterate with const auto& so the loop borrows each owning pointer. Copying a unique_ptr is a compile error because two independent owners would each attempt destruction. Moving an owner out would consume the order. Repeating the estimate is part of the contract, so the observer should walk the existing batch and call the const sheet query without moving anything.'
        ],
        language: 'C++', code: `std::vector<std::unique_ptr<Ticket>> jobs;
jobs.push_back(std::make_unique<Duplex>(5));
const Ticket& first = *jobs.front();
std::cout << first.sheets();`,
        walkthrough: ['Draw one box for the vector element and another for the allocated ticket. Vector growth can relocate the element while its owned ticket stays at its original address.', 'Erase the owning element on your drawing. Mark all borrowed references to its ticket as expired at that operation. A reference to the heap object only lasts as long as that object does.']
      },
      {
        title: 'Trace teardown through a base pointer',
        paragraphs: [
          'When a unique_ptr<Ticket> is destroyed, its ordinary deleter deletes through a Ticket pointer. Ticket has a public virtual destructor, so destruction starts at the actual most-derived type. Its own members are released before the base subobject finishes teardown. This matters as soon as a proof ticket owns a spool buffer, even if the first version of Duplex carries no extra data.',
          'Deleting a derived object through this base pointer with a nonvirtual base destructor would give undefined behavior. A test that happens to print the expected number of sheets could pass without exercising a visible symptom. Inspect the base declaration as part of reviewing the ownership design. To demonstrate the order safely, keep the virtual destructor and add temporary logging to both destructors of an otherwise small example.'
        ],
        trace: {headers: ['Action', 'Live jobs', 'Observation'], rows: [['Insert Ticket, Duplex, Proof', '3', 'Each element owns one job'], ['Erase the Duplex owner', '2', 'Duplex then Ticket destruction for that object'], ['Leave batch scope', '0', 'Remaining owners destroy their jobs']]},
        drill: {prompt: 'Which destructor body starts first on deleting a Duplex through Ticket* with a virtual destructor? Enter its class name.', answer: 'Duplex', hint: 'Start with the most-derived object.', explanation: 'Duplex teardown runs while its Ticket base still exists. Base teardown follows.'}
      },
      {
        title: 'Add setup waste without changing the clerk',
        paragraphs: [
          'A proof job runs a single-sided copy and consumes one alignment sheet. Its estimator may call Ticket::sheets() explicitly, then add one. Qualification selects the named base implementation. A call written as sheets() inside Proof::sheets() would invoke the same override again and recur without making progress. Trace one two-page proof before adding it to a large batch.',
          'Capture the job-specific rule in Proof. A clerk who switches on labels such as duplex or proof needs an edit whenever the shop buys another process. A clerk who sums virtual estimates can process another conforming class with the same loop. There is still a decision about which concrete ticket to construct when an order arrives. Place that decision at order entry, where the customer chooses a process and all its required data are available.'
        ],
        trace: {headers: ['Job', 'Pages', 'Contribution', 'Running total'], rows: [['Ordinary', '4', '4', '4'], ['Duplex', '5', '3', '7'], ['Proof', '2', '3', '10']]},
        drill: {prompt: 'For a Proof of 6 pages, what does Ticket::sheets() + 1 return?', answer: '7', hint: 'The qualified call supplies the single-sided estimate.', explanation: 'The base estimate is 6. The setup sheet raises the reservation to 7.'}
      },
      {
        title: 'Challenge · Recount the evening batch',
        paragraphs: [
          'Implement the read-only total for the print room. The caller supplies a batch of non-null owners, with a total representable in long long. The empty batch has a meaningful estimate of zero. The same owner may be inspected repeatedly. Preserve those assumptions in the loop and answer a second request after the clerk removes the middle order.',
          'Before running the harness, predict the total a faulty implementation would produce by adding pages() for all three tickets. Compare that prediction with a trace of individual contributions. A duplex discount and a proof surcharge can partially cancel and make a batch total look plausible. One-item batches isolate the dispatch path for each process and make a good next test.'
        ],
        language: 'C++',
        lab: {
          prompt: 'Implement paperNeeded in the downloadable program. Traverse the borrowed batch, ask each job for its virtual estimate, and accumulate into a wide integer. Preserve every owner and support an empty batch.',
          starter: batchProgram('    // TODO: accumulate the estimates of the owned jobs.\n    return static_cast<long long>(batch.size());'),
          solution: batchProgram('    long long total = 0;\n    for (const auto& job : batch)\n        total += job->sheets();\n    return total;'),
          checks: ['Empty returns 0. Ordinary(4), Duplex(5), Proof(2) total 10.', 'Repeating the call yields 10 and leaves three owners in the batch.', 'Erasing the duplex job leaves a total of 7.'],
          extension: 'Add the FourUp process from session 1 to the batch. Have an order-entry function construct it, then verify that adding a five-page FourUp ticket increases the total by two without editing the estimator.'
        }
      },
      {
        title: 'Design review · A ticket that refuses odd pages',
        paragraphs: [
          'A supplier proposes a Duplex subclass whose estimate throws whenever the document has an odd page count. Play the clerk. Submit five pages under the published Ticket contract and explain which assumption now fails. A legal base input became an error in the replacement. Pick a repair that matches the actual machine. It might insert a blank back automatically, or order entry might reject unsupported configurations before it constructs a ticket.',
          'For a second review, suppose one customer can change the finishing process after checkout. Replacing whole ticket objects just to toggle that setting would also change their identity. A ticket that owns a replaceable estimation policy can preserve its order identity while delegating calculation. Write down which attribute changes independently and who owns it. Carry that observation into the next module, where unrelated classes agree on a small set of operations.'
        ]
      }
    ],
    questions: [
      {prompt: 'A new Duplex::sheets implementation compiles as an unrelated overload after const is omitted. Which edit catches this at the declaration?', options: ['Make the page count protected', 'Declare the function override', 'Pass tickets by value', 'Add a second constructor'], correct: 1, hint: 'Ask the compiler to verify the relationship to the virtual member.', explanation: 'override requires a matching base virtual function. The missing member qualifier then produces a diagnostic.', slide: 3},
      {prompt: 'An odd five-page duplex job suddenly quotes five sheets inside report(Ticket job). What restores its intended estimate?', options: ['Double the remainder', 'Make the pages field static', 'Reset the job before reporting', 'Accept const Ticket&'], correct: 3, hint: 'Inspect what happens when the parameter is constructed.', explanation: 'A reference preserves the original dynamic type across the call. A Ticket value slices the Duplex.', slide: 4},
      {prompt: 'A spool buffer belongs to a derived job erased from a vector of unique_ptr<Ticket>. Which base feature supports normal polymorphic deletion?', options: ['A public virtual destructor', 'A public page counter', 'An overloaded arithmetic operator', 'A static constructor helper'], correct: 0, hint: 'Follow the type used by the owning pointer when it deletes.', explanation: 'The virtual destructor starts teardown at the derived object when deletion goes through Ticket.', slide: 7},
      {prompt: 'Proof::sheets calls sheets() + 1 and never finishes. Which expression implements its stated rule?', options: ['pages() / 2', 'Proof::sheets() + 1', 'Ticket::sheets() + 1', 'estimate(*this) + 1'], correct: 2, hint: 'Select the single-sided implementation explicitly.', explanation: 'Qualification invokes the base body directly and the surcharge is applied once.', slide: 8},
      {prompt: 'A valid Ticket guarantees an estimate for five pages. A replacement throws only for odd counts. Which client scenario exposes the contract failure?', options: ['Destroy an empty vector', 'Quote a valid five-page replacement via Ticket&', 'Construct a ticket for zero pages', 'Quote only four-page jobs'], correct: 1, hint: 'Use an input the base promise covers.', explanation: 'A base client can rely on an estimate for five pages. Substitution must preserve that promise.', slide: 10}
    ],
    sources: [
      {label: 'Deitel and Deitel · C++ How to Program, Late Objects Version, 7e', url: 'https://www.pearson.com/en-us/subject-catalog/p/c-how-to-program-late-objects-version/P200000014443', note: 'Publisher contents consulted for topical alignment with chapters 12 and 13 on inheritance and polymorphism. The C++17 print-shop programs are original.'},
      {label: 'C++ Core Guidelines · Class hierarchies', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-class', note: 'Consult rules C.35, C.128 and C.145 for base destruction, override declarations and access through pointers or references.'}
    ]
  });
}

{
  function adapterProgram(readBody) {
    return `#include <iostream>
#include <vector>
#include <initializer_list>

struct ReadingSource {
    virtual bool tryRead(int& reading) = 0;
    virtual ~ReadingSource() = default;
};

class LegacyMeter {
    std::vector<int> samples;
    std::size_t next = 0;
public:
    explicit LegacyMeter(std::initializer_list<int> initial) : samples(initial) {}
    int fetch() {
        if (next == samples.size()) return -1;
        return samples[next++];
    }
};

class MeterAdapter final : public ReadingSource {
    LegacyMeter& meter;
public:
    explicit MeterAdapter(LegacyMeter& device) : meter(device) {}
    bool tryRead(int& reading) override {
${readBody}
    }
};

int main() {
    LegacyMeter device{0, 7};
    MeterAdapter adapter(device);
    ReadingSource& source = adapter;
    bool ok = true;
    for (int expected : {0, 7, -1, -1}) {
        int reading = 99;
        bool got = source.tryRead(reading);
        std::cout << std::boolalpha << got << " " << reading << '\\n';
        ok = ok && got == (expected >= 0) &&
             reading == (expected >= 0 ? expected : 0);
    }
    return ok ? 0 : 1;
}`;
  }

  const csharpSource = `using System;

interface IReadingSource {
    bool TryRead(out int reading);
}

sealed class ScriptedSource : IReadingSource {
    private readonly int[] samples;
    private int next;
    public int Calls { get; private set; }

    public ScriptedSource(params int[] values) {
        samples = (int[])values.Clone();
    }

    public bool TryRead(out int reading) {
        Calls++;
        if (next == samples.Length) {
            reading = 0;
            return false;
        }
        reading = samples[next++];
        return true;
    }
}`;

  function samplingProgram(batchBody) {
    return csharpSource + `

class Program {
    static long ReadBatch(IReadingSource source, int limit) {
${batchBody}
    }

    static int Main() {
        var feed = new ScriptedSource(0, 7, 4);
        long none = ReadBatch(feed, 0);
        bool ok = none == 0 && feed.Calls == 0;
        long first = ReadBatch(feed, 2);
        ok = ok && first == 7 && feed.Calls == 2;
        long last = ReadBatch(feed, 4);
        ok = ok && last == 4 && feed.Calls == 4;
        Console.WriteLine("{0} {1} {2} ({3} calls)", none, first, last, feed.Calls);
        var empty = new ScriptedSource();
        ok = ok && ReadBatch(empty, 3) == 0 && empty.Calls == 1;
        try { ReadBatch(feed, -1); ok = false; }
        catch (ArgumentOutOfRangeException) { ok = ok && feed.Calls == 4; }
        return ok ? 0 : 1;
    }
}`;
  }

  window.courseModules.push({
    id: 'interfaces',
    title: 'C++ and C# interfaces for a meter reader',
    summary: 'Specify how a client consumes readings, adapt a legacy device in C++17, and test a bounded C# sampler with a scripted source.',
    weeks: 'Week 11',
    slides: [
      {
        title: 'Session 1 · A zero reading is a reading',
        paragraphs: [
          'The print room records a sequence of ink-coverage readings during a calibration pass. A reading is an integer from zero through one hundred inclusive. A blank test sheet legitimately yields zero. The calibration report needs a way to discover the end of the pass without confusing that sheet with an exhausted meter. Sketch the protocol for the sequence zero, seven, end. Two successful reads occur even though one of the values looks like a convenient sentinel.',
          'Give the consumer a tryRead operation with two outputs. The Boolean says whether this call consumed a sample. An output argument carries its value, with zero assigned on exhaustion by agreement. Each successful call advances exactly one position. Once the pass ends, later reads also report exhaustion. The caller may stop early and resume on the same source. Those sequencing rules are part of the interface just as much as the parameter and return types.'
        ],
        trace: {headers: ['Position before call', 'Success', 'Output', 'Position after'], rows: [['0', 'true', '0', '1'], ['1', 'true', '7', '2'], ['2', 'false', '0', '2'], ['2', 'false', '0', '2']]},
        drill: {prompt: 'For the sequence 0, 7, end, how many calls succeed?', answer: '2', hint: 'Use the success flag for each sample.', explanation: 'Both the blank test sheet and the sheet measuring seven are valid samples.'}
      },
      {
        title: 'Express the protocol as a C++ pure virtual function',
        paragraphs: [
          'A C++ struct has public member access by default. The declaration with = 0 makes tryRead pure virtual. ReadingSource is abstract, so a concrete device must supply an override before an instance of that device can be created. A test can still accept a ReadingSource reference and call the operation. It only needs a live implementation at the point where the test runs.',
          'The reference parameter aliases a caller-owned integer. Write it on every return path, including the exhausted path required by our protocol. The member function is deliberately non-const because reading consumes a position. A virtual destructor supports clients that own implementations through base pointers. In the example consumer the reference is a borrow lasting for the call. Nothing in that signature transfers a device to the report.'
        ],
        language: 'C++', code: `struct ReadingSource {
    virtual bool tryRead(int& reading) = 0;
    virtual ~ReadingSource() = default;
};

long long totalPass(ReadingSource& source) {
    long long total = 0; // The pass total fits in long long.
    int reading = 0;
    while (source.tryRead(reading))
        total += reading;
    return total;
}`,
        walkthrough: ['Put your finger on the condition. A call can assign zero to reading while still admitting the loop body.', 'At exhaustion the condition becomes false. The body runs exactly once per sample. Calling tryRead a second time inside the body would silently consume the following sheet.']
      },
      {
        title: 'Translate the vendor convention at one boundary',
        paragraphs: [
          'A legacy meter exposes fetch(), returning a value from zero through one hundred or the sentinel minus one. Its protocol consumes one sample per call and returns minus one on every call after exhaustion. A MeterAdapter holds a reference to this meter and implements ReadingSource. The consuming report can then read hardware and simulated sources with exactly the same loop. This arrangement is the Adapter pattern.',
          'Cache the result of fetch() in a local variable before interpreting it. A tempting expression checks fetch() against the sentinel and then assigns another fetch() to the output. With a two-sheet pass the condition would consume the first sheet and the assignment would consume the second. To diagnose this error, write down the position of the device after each call, including calls buried inside an expression.'
        ],
        trace: {headers: ['Faulty operation for device [12, 9]', 'Return', 'Position'], rows: [['fetch() in condition', '12', '1'], ['fetch() in assignment', '9', '2'], ['Value reported for first sheet', '9', '2']]},
        drill: {prompt: 'With samples 8, 6, 4, what first value does the double-fetch defect report?', answer: '6', hint: 'Which call supplies the output assignment?', explanation: 'The comparison consumes 8 and the assignment consumes 6. The first sample disappears from the report.'}
      },
      {
        title: 'Size the interface for the consumer',
        paragraphs: [
          'A maintenance screen can reset the physical meter and replace its ink profile. The report only needs sequential reading. If the shared abstraction demanded a reset operation, an archived pass streamed from a file might have to fake it or throw an exception. Instead give the maintenance screen a separate calibration capability. A physical device may implement both roles and a file reader can implement just the role its clients use.',
          'An abstract base class can also carry a position counter and shared helper code. That design is appropriate when every derived implementation has those same storage and initialization requirements. A physical meter may keep its position in firmware, while a scripted feed uses an array index. For these implementations the agreement is observable behavior. Keeping the common type free of a counter lets each source establish the next position using its own mechanism.'
        ],
        walkthrough: ['List the calls a report actually makes during an entire pass. A proposed member with no caller deserves a separate use case.', 'Change the reporting test to use a file-backed source on paper. If you have to simulate a calibration button, the report is depending on a capability it never uses.']
      },
      {
        title: 'Challenge · Bring the legacy meter online',
        paragraphs: [
          'The lab supplies a small vendor simulator and the interface used by the new reporting code. Complete the bridge without editing either endpoint. Construct the device before the adapter. The reference inside the adapter borrows the device and is usable throughout main because the device is destroyed last. The same object lifetime needs an explicit owner in a longer-running application.',
          'The harness resets its output variable to 99 before each call. That choice makes a forgotten assignment on the exhausted path visible. A default-initialized zero would conceal it. Read the printed success and value as a pair for each step. A correct series preserves the blank sheet, reports the seven, and remains exhausted on a repeated request.'
        ],
        language: 'C++',
        lab: {
          prompt: 'Implement MeterAdapter::tryRead using exactly one fetch per request. Map the legacy sentinel to false and output zero, and map each valid sample to true and its exact value. Compile as C++17.',
          starter: adapterProgram('        // TODO: translate one result from the meter.\n        reading = meter.fetch();\n        return true;'),
          solution: adapterProgram('        int sample = meter.fetch();\n        if (sample == -1) {\n            reading = 0;\n            return false;\n        }\n        reading = sample;\n        return true;'),
          checks: ['For {0, 7} the four successive pairs are true 0, true 7, false 0, false 0.', 'Preloading the output with 99 cannot affect any result.', 'The reference used by the harness has static type ReadingSource&.'],
          extension: 'Wrap a device that instead supplies isReady() and take(). Call take only when ready. Run the same four-call contract test against both adapters.'
        }
      },
      {
        title: 'Session 2 · Carry the contract across to C#',
        paragraphs: [
          'Use the C# interface keyword to publish the reading operation. A class names IReadingSource after its colon and provides a public instance method with the matching signature for implicit implementation. The out modifier makes the compiler check that the implementation assigns the caller’s slot on every normal return. The programmer still has to choose an output value consistent with the protocol. A zero assigned while returning false satisfies our end-of-pass agreement.',
          'The example uses a class for ScriptedSource. Assigning its reference to an IReadingSource variable keeps the same object and cursor. A second reference used to inspect Calls will observe consumption through the interface. This is where the value/reference distinction in Sharp’s chapter 8 sample becomes visible in a test. Copying an integer from the output still makes an independent value which later reads cannot alter.'
        ],
        language: 'C#', code: csharpSource,
        drill: {prompt: 'One ScriptedSource holds 3, 8. Two interface variables refer to it. After one successful read through each variable, what is Calls?', answer: '2', hint: 'Count objects and then invocations.', explanation: 'Both interface references reach the same source instance. Each invocation advances its shared Calls property.'}
      },
      {
        title: 'Give two roles different views of one class',
        paragraphs: [
          'The print room also tracks pending and completed sheets. Two client interfaces might reasonably call their query Count. If the same class supplies a different number for each role, it can use explicit interface implementations as shown. The qualification associates each getter with its intended interface. Callers holding that interface see the member appropriate to their task. This helps when the alternative is an ambiguous public member that guesses what its caller wants.',
          'Compare that design to the single public TryRead method. One shared public implementation works when both contracts agree. Introducing explicit implementations adds a conversion at a concrete call site and makes an operation available only through the named role. Pick the design by writing the calls a consumer should be able to make and by deciding whether those calls must ever produce different behavior on the very same receiver.'
        ],
        language: 'C#', code: `interface IPending { int Count { get; } }
interface ICompleted { int Count { get; } }
sealed class SheetLog : IPending, ICompleted {
    int IPending.Count { get { return 4; } }
    int ICompleted.Count { get { return 9; } }
}
// In Main:
// var log = new SheetLog();
// Console.WriteLine(((ICompleted)log).Count);`,
        drill: {prompt: 'What integer does the commented WriteLine display?', answer: '9', hint: 'Read the interface named in the conversion.', explanation: 'The ICompleted getter supplies the completed count on this SheetLog.'}
      },
      {
        title: 'Bound a batch without stealing its next sample',
        paragraphs: [
          'The reporting screen asks for at most two sheets per refresh. A bounded reader needs both a budget and the end-of-pass flag. Check the remaining budget before attempting another read. If the read condition runs first in a short-circuit expression, the final failed budget check can occur after one extra sample was already consumed. That error becomes visible on the next refresh when a sheet vanishes.',
          'For a feed containing zero, seven and four, request zero samples first. Then request two and finally four. Record the total and the device call count for each request. The last request receives one remaining sample and must make one more call to discover exhaustion. The two-sample request can finish immediately at its budget and leave the third sheet waiting. Totals alone can hide unnecessary reads when the extra value is zero.'
        ],
        trace: {headers: ['Limit', 'Successful values', 'Batch sum', 'Cumulative calls'], rows: [['0', 'none', '0', '0'], ['2', '0, 7', '7', '2'], ['4', '4', '4', '4']]},
        drill: {prompt: 'A five-sample feed has more data. How many calls should a limit of 3 make?', answer: '3', hint: 'An exhausted budget needs no additional probe.', explanation: 'The third successful read uses the last slot. The next sample belongs to the next caller.'}
      },
      {
        title: 'Challenge · Sample only the requested batch',
        paragraphs: [
          'Implement a C# client using the supplied interface. The test double is deterministic and keeps a count of every call, including attempts after exhaustion. Run the downloaded file as Program.cs in a C# console project. Alternatively compile the single file with csc in a Visual Studio Developer Command Prompt and run the resulting executable. Main returns a failure status for an incorrect total, cursor position or invalid-limit policy.',
          'Keep validation at the entrance to the client. A negative budget is a caller error, whereas exhaustion is expected at the end of every pass. Choose different control flow for those two outcomes. Store the growing sum in a long so even a large valid int budget of hundred-point readings fits. Evaluate the next read only while an unused slot remains.'
        ],
        language: 'C#',
        lab: {
          prompt: 'Complete ReadBatch. Reject a negative limit with ArgumentOutOfRangeException before consuming anything. For other budgets return the long sum of up to limit readings and leave the source ready for the next request.',
          starter: samplingProgram('        if (limit < 0) throw new ArgumentOutOfRangeException("limit");\n        // TODO: consume only the permitted readings.\n        return 0;'),
          solution: samplingProgram('        if (limit < 0) throw new ArgumentOutOfRangeException("limit");\n        long sum = 0;\n        for (int i = 0; i < limit; i++) {\n            int reading;\n            if (!source.TryRead(out reading)) break;\n            sum += reading;\n        }\n        return sum;'),
          checks: ['Budgets 0, 2 and 4 on [0, 7, 4] produce 0, 7 and 4 using four calls in total.', 'A positive request on an empty feed returns zero after one failed read.', 'A negative request throws before the call counter changes.'],
          extension: 'Return both a sum and a count in a result type. Test an empty pass against a pass with one blank sheet. Their sums match but their sample counts should differ.'
        }
      },
      {
        title: 'Contract review · Replaying a calibration pass',
        paragraphs: [
          'An engineer wants a second report to replay the original samples. Passing the first report’s exhausted source to the second report is a legitimate interface call, but it will produce an empty report. Rewinding every implementation would be expensive for a physical meter. One solution is to record samples at acquisition and construct two independent scripted sources from the recording. Each reader then owns a separate cursor over the same logical sequence.',
          'Design a contract test any new replay source must pass. Include a first value of zero, the highest legal reading, and two reads after the end. Run two readers interleaved to expose a shared static cursor. Finish by labelling each assertion either a requirement on all ReadingSource implementations or a special requirement on separately created replay readers. The interface and its tests should tell a device author exactly what a report can assume.'
        ]
      }
    ],
    questions: [
      {prompt: 'A reporting loop stops at a blank sheet. Which observation should control the loop?', options: ['The numeric reading is positive', 'The previous value changed', 'The Boolean returned by tryRead', 'The output exceeds its old value'], correct: 2, hint: 'A valid data value can be zero.', explanation: 'The success flag distinguishes an available blank reading from an exhausted source.', slide: 1},
      {prompt: 'The report sees only 9 from a fresh device containing 12 then 9. Which adapter change addresses the traced failure?', options: ['Cache one fetch result and translate it', 'Add a second check after assignment', 'Change the blank value to minus one', 'Take the absolute value of each reading'], correct: 0, hint: 'Fetching advances the position.', explanation: 'Testing one result and assigning a second consumes two sheets. Both decisions must use the same fetched value.', slide: 3},
      {prompt: 'A file replay source cannot calibrate a physical sensor. How can reports support it with a coherent contract?', options: ['Force every implementation to reset hardware', 'Require the report to know file paths', 'Give all sources a shared counter', 'Put calibration in its own capability'], correct: 3, hint: 'Identify the only operation a reporting client uses.', explanation: 'Separate interfaces let the file source supply sequential reads and the physical device additionally offer calibration.', slide: 4},
      {prompt: 'Two C# interface variables point to one scripted class instance. One reads the first sample. What will the other read next from [3, 8]?', options: ['3 from a cloned cursor', '8 from the shared cursor', '0 because it has a different static type', '3 and 8 together'], correct: 1, hint: 'Assignment copied a reference to a class instance.', explanation: 'Both variables reach the same source. The first read advanced its position.', slide: 6},
      {prompt: 'A zero-limit request changes the next report. Which condition order repairs the client?', options: ['Read before checking the sum', 'Probe for end twice', 'Test the budget before each read', 'Clear the device when the sum is zero'], correct: 2, hint: 'Inspect every operation that can advance the cursor.', explanation: 'A zero budget should leave the cursor untouched. Checking the budget first avoids consuming a sample.', slide: 8}
    ],
    sources: [
      {label: 'John Sharp · Chapter 8 publisher sample', url: 'https://www.microsoftpressstore.com/articles/article.aspx?p=3131577', note: 'Consulted the published sample on copying values and class references for the shared-cursor exercise.'},
      {label: 'Microsoft Press · Visual C# Step by Step, 10e', url: 'https://www.microsoftpressstore.com/store/microsoft-visual-c-sharp-step-by-step-9780137620036', note: 'The publisher contents identify chapter 13 as the topical match for interfaces and abstract classes.'},
      {label: 'Microsoft Learn · C# interfaces', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/interfaces', note: 'Language reference for implementing multiple roles and explicitly qualifying a member.'},
      {label: 'C++ Core Guidelines · Interfaces', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-interface', note: 'Interface contracts and class hierarchy guidance support the small public C++ protocol and its ownership discussion.'}
    ]
  });
}

window.courseModules.push({
  "id": "design",
  "title": "Templates, strategies and SOLID design",
  "weeks": "Weeks 12–13",
  "summary": "Separate type variation from policy variation and test a reusable pricing algorithm.",
  "slides": [
    {
      "title": "Find the changing decision",
      "paragraphs": [
        "A print service must calculate charges and send receipts. One manager proposes adding a format switch, a discount switch and file-writing code to one checkout function. Trace what changes when the formula changes and what changes when the output destination changes. Those changes have different causes and tests. Single Responsibility suggests moving pricing and output into separate collaborators. Start with an ordinary function if there is only one formula."
      ]
    },
    {
      "title": "Express one operation for several types",
      "paragraphs": [
        "A function template describes a family of functions using a type parameter. The compiler checks the concrete operations needed by each instantiation. To choose the smaller of two values use only comparison and copying. There is no need for addition, conversion to integer or a common base class. Returning by value also lets callers pass temporary values safely."
      ],
      "code": "template<class T>\nT smaller(T a, T b) { return b < a ? b : a; }\n// smaller(8, 3) returns 3; smaller(2.5, 2.9) returns 2.5.",
      "drill": {
        "prompt": "What does smaller(9, 4) return?",
        "answer": "4",
        "hint": "Evaluate b < a first.",
        "explanation": "Four is less than nine, so the b branch is selected."
      }
    },
    {
      "title": "Specify and test the type contract",
      "paragraphs": [
        "Two values of the same user-defined type can work even when that type provides no arithmetic. Define a consistent ordering for the type and test equal values as well as reversed arguments. Deducing one T from both 2 and 2.5 can fail because the arguments imply different types. An explicit smaller<double>(2, 2.5) selects the intended conversion. In C#, a generic constraint such as where T : IComparable<T> makes the permitted CompareTo operation explicit."
      ]
    },
    {
      "title": "Lab · select a bounded value generically",
      "paragraphs": [
        "Write clampValue using only less-than comparisons. Require low <= high by contract. Think through the equality case: a candidate equal to either bound is already valid. Reuse the same code for integers and lexicographically ordered strings."
      ],
      "lab": {
        "prompt": "Implement clampValue and test the three branches.",
        "starter": "#include <cassert>\n#include <string>\n\ntemplate<class T> T clampValue(T x,T low,T high) { return low; }\n\nint main(){ assert(clampValue(8,1,6)==6); assert(clampValue(0,1,6)==1); assert(clampValue(4,1,6)==4); assert(clampValue<std::string>(\"oak\",\"ash\",\"yew\")==\"oak\"); }",
        "solution": "#include <cassert>\n#include <string>\n\ntemplate<class T> T clampValue(T x,T low,T high) {\n    if (x < low) return low;\n    if (high < x) return high;\n    return x;\n}\n\nint main(){ assert(clampValue(8,1,6)==6); assert(clampValue(0,1,6)==1); assert(clampValue(4,1,6)==4); assert(clampValue<std::string>(\"oak\",\"ash\",\"yew\")==\"oak\"); }",
        "checks": [
          "Values outside either bound map to that bound.",
          "The same function works for strings."
        ],
        "extension": "Define a Temperature type that supplies only operator< and rerun the boundary tests."
      }
    },
    {
      "title": "Replace a growing branch with Strategy",
      "paragraphs": [
        "When a user chooses a policy at runtime, supply a behavior to the checkout code. Strategy gives each alternative the same input and result contract. Checkout delegates to that behavior instead of switching on every known policy name. Adding a new policy then extends the set of choices without editing checkout. This is one application of Open/Closed. The selection at the application boundary still needs to know which choices exist."
      ],
      "code": "using Price = int (*)(int);\nint checkout(int pages, Price price) { return price(pages); }\nint standard(int pages) { return 5 * pages; }"
    },
    {
      "title": "Decouple high-level policy from low-level I/O",
      "paragraphs": [
        "Dependency Inversion says that checkout should depend on the receipt operation it needs. A file writer implements that operation. A recording fake can implement it too, allowing a test to inspect what would have been written. Interface Segregation matters here: a one-method receipt sink does not force a recording fake to implement unrelated inventory queries. If a function parameter suffices, a class hierarchy is optional."
      ]
    },
    {
      "title": "Check substitution with difficult inputs",
      "paragraphs": [
        "Liskov Substitution applies to behavior as well as signatures. Suppose every pricing policy promises to accept zero through one thousand pages and return a nonnegative charge in cents. A policy that rejects zero cannot replace the others for all valid calls. Write the common contract once and run each implementation against its boundaries. Implementation-specific tests still need to check the exact arithmetic."
      ],
      "trace": {
        "headers": [
          "pages",
          "standard at 5¢",
          "bulk at 3¢"
        ],
        "rows": [
          [
            "0",
            "0",
            "0"
          ],
          [
            "1",
            "5",
            "3"
          ],
          [
            "10",
            "50",
            "30"
          ]
        ]
      }
    },
    {
      "title": "Lab · swap a price policy at runtime",
      "paragraphs": [
        "A print desk chooses its policy after the program starts. Inject a callable into checkout and keep policy selection at its caller. The driver makes two orders with the same page count and different policies. If checkout hardcodes either rate, one of those calls exposes it."
      ],
      "lab": {
        "prompt": "Complete checkout using the supplied function pointer.",
        "starter": "#include <cassert>\n#include <string>\n\nusing Policy=int(*)(int);\nint checkout(int pages,Policy p) { return 0; }\n\nint main(){ auto standard=+[](int n){return 5*n;}; auto bulk=+[](int n){return 3*n;}; assert(checkout(10,standard)==50); assert(checkout(10,bulk)==30); assert(checkout(0,bulk)==0); }",
        "solution": "#include <cassert>\n#include <string>\n\nusing Policy=int(*)(int);\nint checkout(int pages,Policy p) { return p(pages); }\n\nint main(){ auto standard=+[](int n){return 5*n;}; auto bulk=+[](int n){return 3*n;}; assert(checkout(10,standard)==50); assert(checkout(10,bulk)==30); assert(checkout(0,bulk)==0); }",
        "checks": [
          "Both rates work with the same checkout function.",
          "A zero-page order satisfies the shared contract."
        ],
        "extension": "Add a capped rate, then explain which existing functions needed editing and why."
      }
    }
  ],
  "questions": [
    {
      "slide": 1,
      "prompt": "Pricing and receipt formatting change for different reasons. Which refactoring addresses that?",
      "options": [
        "One larger switch",
        "Separate pricing from formatting",
        "Duplicate the checkout class"
      ],
      "correct": 1,
      "hint": "Identify the reasons for change.",
      "explanation": "Separate responsibilities can be tested and changed independently."
    },
    {
      "slide": 2,
      "prompt": "What operation does smaller require in addition to constructing and copying values?",
      "options": [
        "Addition",
        "Division",
        "Less-than comparison"
      ],
      "correct": 2,
      "hint": "Inspect its condition.",
      "explanation": "The algorithm only compares and chooses a value."
    },
    {
      "slide": 3,
      "prompt": "Why can smaller(2, 2.5) fail deduction?",
      "options": [
        "The arguments suggest different types for T",
        "Doubles cannot be ordered",
        "Templates need inheritance"
      ],
      "correct": 0,
      "hint": "Look at both parameter declarations.",
      "explanation": "One T cannot be independently deduced as both int and double."
    },
    {
      "slide": 5,
      "prompt": "Which design supports switching policies for two orders in one running program?",
      "options": [
        "One hardcoded rate",
        "Inject a pricing strategy",
        "Rename the checkout function"
      ],
      "correct": 1,
      "hint": "The selection happens after compilation.",
      "explanation": "Passing the behavior allows the caller to change it per order."
    },
    {
      "slide": 7,
      "prompt": "A policy rejects a zero-page order allowed by the shared contract. What failed?",
      "options": [
        "Encapsulation of output",
        "Template deduction",
        "Substitutability"
      ],
      "correct": 2,
      "hint": "Try replacing the original policy on that input.",
      "explanation": "A stricter precondition breaks callers using a valid input."
    }
  ],
  "sources": [
    {
      "label": "Deitel · Chapter 14",
      "url": "https://www.pearson.com/en-us/subject-catalog/p/c-how-to-program-late-objects-version/P200000014443",
      "note": "The publisher lists templates in chapter 14."
    },
    {
      "label": "Sharp · Chapters 13 and 17",
      "url": "https://www.microsoftpressstore.com/store/microsoft-visual-c-sharp-step-by-step-9780137619832",
      "note": "Interfaces and generics provide the C# alignment."
    }
  ]
});

window.courseModules.push({
  "id": "gui",
  "title": "Build an event-driven desktop counter",
  "weeks": "Week 15",
  "summary": "Connect a C# Windows Forms interface to a testable counter model, then trace input, state changes and rendering.",
  "slides": [
    {
      "title": "Replace the console loop with an event loop",
      "paragraphs": [
        "A console program often reads input, calculates and prints before reading again. A desktop application creates controls and hands control to a message loop. A click, keyboard action or repaint becomes a message dispatched by the framework. Your code supplies short handlers and returns control to the loop. A long calculation in a click handler prevents the same UI thread from servicing subsequent input and paint messages."
      ]
    },
    {
      "title": "Keep the durable value in a model",
      "paragraphs": [
        "Treat a label as a view of the current value. Reading the label text back for arithmetic forces domain logic to understand presentation details such as “3 jobs”. Instead, keep an integer in a model. A click changes the model; rendering formats the new value. A second view can read the same model without copying or parsing the first view’s text."
      ],
      "code": "class Counter {\n    public int Value { get; private set; }\n    public void Add() { if (Value < 3) Value++; }\n    public void Reset() { Value = 0; }\n}",
      "language": "C#"
    },
    {
      "title": "Trace commands, including a rejected transition",
      "paragraphs": [
        "Define a maximum of three jobs. At the limit an Add command leaves the state unchanged. Disabling the Add button gives immediate feedback, while enforcing the same rule in the model protects other callers such as keyboard shortcuts. Reset always sets the state to zero. Write traces as input, old state, new state and rendered output."
      ],
      "trace": {
        "headers": [
          "Event",
          "Before",
          "After",
          "Add enabled"
        ],
        "rows": [
          [
            "Add",
            "1",
            "2",
            "yes"
          ],
          [
            "Add",
            "2",
            "3",
            "no"
          ],
          [
            "Add via another caller",
            "3",
            "3",
            "no"
          ],
          [
            "Reset",
            "3",
            "0",
            "yes"
          ]
        ]
      },
      "drill": {
        "prompt": "Starting at 2, what value is displayed after two Add commands?",
        "answer": "3",
        "hint": "The model checks its limit each time.",
        "explanation": "The first command reaches the limit and the second leaves it unchanged."
      }
    },
    {
      "title": "Lab · test the model outside the window",
      "paragraphs": [
        "Create a .NET console project with dotnet new console. Replace Program.cs with the draft and run dotnet run from the project directory. Write the state transitions first. Tests that call model operations directly are fast and isolate state bugs from event wiring or layout problems."
      ],
      "language": "C#",
      "lab": {
        "prompt": "Implement the bounded counter. Run the driver and check that it exits normally.",
        "starter": "using System;\n\nclass Counter { public int Value {get; private set;} public void Add() {} public void Reset() {} }\n\nclass Program { static void Main(){ var c=new Counter(); for(int i=0;i<4;i++) c.Add(); if(c.Value!=3) throw new Exception(\"limit\"); c.Reset(); if(c.Value!=0) throw new Exception(\"reset\"); } }",
        "solution": "using System;\n\nclass Counter {\n    public int Value {get; private set;}\n    public void Add() { if(Value < 3) Value++; }\n    public void Reset() { Value=0; }\n}\n\nclass Program { static void Main(){ var c=new Counter(); for(int i=0;i<4;i++) c.Add(); if(c.Value!=3) throw new Exception(\"limit\"); c.Reset(); if(c.Value!=0) throw new Exception(\"reset\"); } }",
        "checks": [
          "Four additions stop at three.",
          "Reset returns the model to zero."
        ],
        "extension": "Add Remove and test that it never makes the count negative."
      }
    },
    {
      "title": "Wire a real desktop control",
      "paragraphs": [
        "On Windows with a .NET SDK that provides WinForms, run dotnet new winforms -n CounterDesk. Open CounterDesk, replace Program.cs with the complete second lab, then use dotnet run. The project template enables Windows Forms and supplies the Windows target framework. The main method carries STAThread and starts Application.Run with a form. That call keeps the window alive and processes messages until it closes."
      ],
      "language": "C#",
      "code": "var add = new Button { Text = \"Add job\" };\nadd.Click += (sender, args) => { model.Add(); Render(); };",
      "walkthrough": [
        "Construct the control before subscribing to its Click event.",
        "Register the handler once during initialization. Registering on every render can apply one click several times.",
        "Add the control to a parent container so that it appears in the window."
      ]
    },
    {
      "title": "Render the state in one place",
      "paragraphs": [
        "Render should set the label and enabled states from the current model in one operation. Call it after initialization and after every command. If Add changes the count but Reset only changes the label, the next event will reveal a disagreement between model and view. To debug a stale label, put breakpoints at the handler, the mutation, and the render call. The first missing step identifies where to look."
      ]
    },
    {
      "title": "Use layout and keyboard behavior as test cases",
      "paragraphs": [
        "A flow layout panel arranges controls in order and avoids relying on absolute pixel positions. AutoSize allows a label to show longer text. Give buttons descriptive text and check that Tab can reach each enabled command. Activate the focused button with Space and verify the same transition as a mouse click. Closing the main form should release the message loop and return control to the process."
      ]
    },
    {
      "title": "Lab · connect the event handlers",
      "paragraphs": [
        "Use the Windows Forms project created earlier. The starter displays the controls. Add the missing subscriptions, then compare mouse and keyboard behavior. Separate a model defect from a wiring defect by comparing what the console tests establish with what you observe in the window."
      ],
      "language": "C#",
      "lab": {
        "prompt": "Wire Add and Reset to update the model and render.",
        "starter": "using System;\nusing System.Windows.Forms;\nclass Counter { public int Value {get;private set;} public void Add(){if(Value<3) Value++;} public void Reset(){Value=0;} }\nclass Program {\n    [STAThread] static void Main(){\n        Application.EnableVisualStyles();\n        var model=new Counter();\n        using var form=new Form {Text=\"Counter desk\"};\n        var panel=new FlowLayoutPanel {Dock=DockStyle.Fill};\n        var label=new Label {AutoSize=true};\n        var add=new Button {Text=\"Add job\"};\n        var reset=new Button {Text=\"Reset\"};\n        panel.Controls.AddRange(new Control[]{label,add,reset});\n        form.Controls.Add(panel);\n        void Render(){ label.Text=model.Value+\" jobs\"; add.Enabled=model.Value<3; }\n        // Connect the Click handlers here.\n        Render();\n        Application.Run(form);\n    }\n}",
        "solution": "using System;\nusing System.Windows.Forms;\nclass Counter { public int Value {get;private set;} public void Add(){if(Value<3) Value++;} public void Reset(){Value=0;} }\nclass Program {\n    [STAThread] static void Main(){\n        Application.EnableVisualStyles();\n        var model=new Counter();\n        using var form=new Form {Text=\"Counter desk\"};\n        var panel=new FlowLayoutPanel {Dock=DockStyle.Fill};\n        var label=new Label {AutoSize=true};\n        var add=new Button {Text=\"Add job\"};\n        var reset=new Button {Text=\"Reset\"};\n        panel.Controls.AddRange(new Control[]{label,add,reset});\n        form.Controls.Add(panel);\n        void Render(){ label.Text=model.Value+\" jobs\"; add.Enabled=model.Value<3; }\n        add.Click += (s,e) => { model.Add(); Render(); };\n        reset.Click += (s,e) => { model.Reset(); Render(); };\n        Render();\n        Application.Run(form);\n    }\n}",
        "checks": [
          "Three clicks display 3 jobs and disable Add.",
          "Reset shows 0 jobs and re-enables Add.",
          "Keyboard activation produces the same result as a click."
        ],
        "extension": "Add a Remove button and make its enabled state follow the same model invariant."
      }
    }
  ],
  "questions": [
    {
      "slide": 1,
      "prompt": "What happens if a click handler blocks the UI thread for ten seconds?",
      "options": [
        "Paint and input events wait",
        "Every message gets its own thread",
        "The model resets"
      ],
      "correct": 0,
      "hint": "Which thread dispatches those messages?",
      "explanation": "The message loop cannot service new events until the handler yields or returns."
    },
    {
      "slide": 2,
      "prompt": "Where should the authoritative count live?",
      "options": [
        "Label.Text",
        "The model",
        "The button caption"
      ],
      "correct": 1,
      "hint": "Ask which value a second view could share.",
      "explanation": "The model owns the integer and views format it."
    },
    {
      "slide": 3,
      "prompt": "Why enforce the limit even when Add is disabled?",
      "options": [
        "To speed up paint",
        "To create a new form",
        "Other callers can issue the same command"
      ],
      "correct": 2,
      "hint": "Consider a shortcut or console test.",
      "explanation": "The model protects its invariant for every caller."
    },
    {
      "slide": 5,
      "prompt": "One click unexpectedly adds two jobs. What should you inspect?",
      "options": [
        "Duplicate subscriptions",
        "Window width",
        "Label font"
      ],
      "correct": 0,
      "hint": "Count handler invocations.",
      "explanation": "Subscribing twice can dispatch the same command twice."
    },
    {
      "slide": 6,
      "prompt": "Reset changes the model but the label stays stale. What step is missing?",
      "options": [
        "Construct a second model",
        "Render the new state",
        "Start a second message loop"
      ],
      "correct": 1,
      "hint": "Trace the final step from mutation to pixels.",
      "explanation": "Rendering updates controls from the current model."
    }
  ],
  "sources": [
    {
      "label": "John Sharp · Microsoft Visual C# Step by Step",
      "url": "https://www.microsoftpressstore.com/store/microsoft-visual-c-sharp-step-by-step-9780137619832",
      "note": "C# events and separation of model and view guide the module. The desktop exercise uses Windows Forms."
    },
    {
      "label": "Microsoft Learn · Windows Forms overview",
      "url": "https://learn.microsoft.com/en-us/dotnet/desktop/winforms/overview/",
      "note": "Framework reference for the desktop controls and event-driven programming model."
    }
  ]
});
