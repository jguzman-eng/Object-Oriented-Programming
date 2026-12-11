{
  // Both downloads contain the same executable specification.
  function labFiles(headers, starter, solution, harness) {
    const program = implementation => [headers, implementation, harness, ''].join('\n\n')
    return { starter: program(starter), solution: program(solution) }
  }

  function deitel(note) {
    return {
      label: 'Deitel & Deitel, C++ How to Program, Late Objects Version, 7e',
      url: 'https://www.pearson.com/en-us/subject-catalog/p/c-how-to-program-late-objects-version/P200000014443',
      note
    }
  }

  function sharp(note) {
    return {
      label: 'John Sharp, Microsoft Visual C# Step by Step, 10e',
      url: 'https://ptgmedia.pearsoncmg.com/images/9780137619832/samplepages/9780137619832_Sample.pdf',
      note
    }
  }

  window.courseModules.push({
    id: 'pointers',
    title: 'Pointers, borrowing, and storage lifetime',
    weeks: 'Week 3',
    summary: 'Route readings through borrowed pointers, then transfer a recording between owners. Predict which object each expression changes and who releases each resource.',
    slides: [
      {
        title: 'Session 1 · Which reading did the console change?',
        paragraphs: [
          'A bench instrument has two channels and one adjustment knob. The knob must update whichever channel the operator selects. Copying the reading into a third integer would let the knob change that integer while the instrument kept its old reading. A pointer lets the console remember which existing object should receive the next write.',
          'Draw one box for each integer and a separate box for selected. Put an arrow in the pointer box. In a declaration, int* gives the type of that box. In an expression, &left obtains the address of left and *selected follows the arrow to an integer. The same assignment symbol can therefore redirect the knob or update a reading. Look at the expression on its left.'
        ],
        language: 'C++', code: `int left = 12, right = 20;
int* selected = &left;
*selected += 3;
selected = &right;
*selected -= 2;
std::cout << left << ' ' << right;`,
        trace: { headers: ['After', 'selected designates', 'left', 'right'], rows: [
          ['Initialization', 'left', '12', '20'], ['Add 3', 'left', '15', '20'],
          ['Redirect', 'right', '15', '20'], ['Subtract 2', 'right', '15', '18']
        ] },
        drill: { prompt: 'What two numbers does the console print in order?', answer: '15 18', hint: 'Follow the arrow at the moment of each compound assignment.', explanation: 'The first adjustment reaches left. The redirect makes the second adjustment reach right.' }
      },
      {
        title: 'Two borrowers can reach the same object',
        paragraphs: [
          'When a function takes int* by value, the parameter is a new pointer variable initialized with the caller’s pointer value. Both pointers can reach the same integer. Reassigning the parameter only changes the callee’s route. Changing the integer through that parameter is visible after the call. Distinguish the lifetime of the parameter from the lifetime of the object it reaches.',
          'Choose a reference parameter such as int& when a caller must supply a live integer. A const int& allows observation through that parameter. A const int* supports both reading and an absent reading represented by nullptr. The qualifier limits writes through that route. Another mutable route can still change the reading. An int* const instead fixes the pointer itself after initialization.'
        ],
        language: 'C++', code: `void mark(int* current, int& spare) {
    if (current) *current = 4;
    current = &spare;
    *current = 9;
}
// Inside main:
int a = 1, b = 2;
int* route = &a;
mark(route, b);
std::cout << *route << ' ' << b;`,
        walkthrough: ['Write current and route in different boxes pointing at a. Draw spare as a second name for b.', 'Redirect only current on the third line. On return cross out the parameter boxes. Both integers and the outer route still exist.'],
        drill: { prompt: 'What does the caller print?', answer: '4 9', hint: 'Which pointer variable appeared on the left of the redirect?', explanation: 'route continues to designate a. The last write went through the parameter to b.' }
      },
      {
        title: 'Find the end of the borrow',
        paragraphs: [
          'A name has a region where it can be used. An object has a lifetime during which operations on it are valid. A local integer with automatic storage duration normally lives from its initialization until control leaves its block. Returning its address lets the pointer value escape that interval. An address that looks plausible in a debugger supplies no evidence that the original object still exists.',
          'Work backward from a proposed read. Name the object, identify its owner, and identify every event between acquiring the pointer and reading it. Returning a computed int by value gives the caller its own result. Returning a pointer to a caller-owned channel can also work when the caller keeps that channel alive. A null check can recognize an explicitly absent channel. It cannot establish the lifetime of an arbitrary address.'
        ],
        language: 'C++', code: `int corrected(int raw) {
    int adjustment = 2;
    return raw / 2 + adjustment;
}
const int* hotter(const int& a, const int& b) {
    return a >= b ? &a : &b;
}
// Use hotter with named channels that outlive the result.
int east = 8, west = 11;
const int* pick = hotter(east, west);`,
        walkthrough: ['Returning corrected(8) gives the caller 6 after the local adjustment disappears.', 'hotter returns a borrow. Calling hotter(8, 11) would bind references to temporaries. Those temporaries expire at the end of that full expression. Store the winning value by value if it must persist.']
      },
      {
        title: 'Walk a range with a stopping address',
        paragraphs: [
          'A device driver may deliver a pointer to the first sample and a count. Record the contract alongside the interface. For a nonempty batch the pointer must address the first of at least that many consecutive live integers in one array. A pointer carries its element type but does not carry the sample count. Advancing an int pointer by one reaches the next element regardless of how many bytes an int occupies.',
          'With a real array you can form the address one position beyond its last element. That address is useful as a stopping marker. Test for the marker before dereferencing the cursor. In the example both pointers come from the same array, and the cursor reaches the marker after exactly three increments. A caller delivering a null pointer for an empty batch can be handled by checking the count before constructing the range.'
        ],
        language: 'C++', code: `int samples[]{7, -1, 6};
const int* end = samples + 3;
int valid = 0;
for (const int* p = samples; p != end; ++p) {
    if (*p >= 0) ++valid;
}`,
        drill: { prompt: 'What is valid after the loop?', answer: '2', hint: 'Read one sample per successful comparison with end.', explanation: 'The first and third samples satisfy the predicate. The stopping address contributes no sample.' }
      },
      {
        title: 'Challenge · Route the calibration override',
        paragraphs: [
          'A technician can temporarily override an instrument reading. Downstream code needs to see subsequent edits to the selected reading without repeatedly asking which channel to use. Implement a selector that returns a read-only borrow. Both inputs can be disconnected, and an override reading of zero is meaningful. Sketch all four presence combinations before writing a condition.',
          'The harness compares addresses to verify the contract. Returning an address of a local copy would fail the lifetime requirement even if a debugger happened to show the expected number. Make a change through the original override variable after selection and observe the result through the returned pointer. This extra check distinguishes a live view from a snapshot.'
        ],
        language: 'C++',
        lab: {
          prompt: 'Implement effective(base, overrideReading). Prefer a connected override, otherwise use the connected base. Return nullptr when both are absent. Borrow the supplied objects without allocating or modifying them.',
          ...labFiles('#include <cassert>\n#include <iostream>',
            `const int* effective(const int* base, const int* overrideReading) {
    // The console currently ignores its override jack.
    (void)overrideReading;
    return base;
}`,
            `const int* effective(const int* base, const int* overrideReading) {
    if (overrideReading) return overrideReading;
    return base;
}`,
            `int main() {
    int base = 11, overrideReading = 0;
    assert(effective(nullptr, nullptr) == nullptr);
    assert(effective(&base, nullptr) == &base);
    assert(effective(nullptr, &overrideReading) == &overrideReading);
    const int* selected = effective(&base, &overrideReading);
    assert(selected == &overrideReading);
    overrideReading = -3;
    assert(*selected == -3 && base == 11);
    std::cout << "Calibration checks passed\\n";
}`),
          checks: ['Two disconnected jacks yield nullptr.', 'Each single connection returns that exact address.', 'A connected zero wins over 11. Editing it to -3 is visible through the borrow.'],
          extension: 'Add a third emergency channel with highest priority. Write a case that distinguishes all three priorities and a case where two jacks point to one integer.'
        }
      },
      {
        title: 'Session 2 · Give a recording one owner',
        paragraphs: [
          'A function that starts a recording sometimes has to pass responsibility for it to another part of a program. A local integer works when all uses end in its block. A static local persists across calls, so successive callers would share one object. Dynamic storage allows distinct recordings to survive the calls that create them. Someone must still arrange destruction for each one.',
          'A new expression constructs an object in dynamic storage. A matching delete expression ends its lifetime and releases the storage. Losing the only owning address leaks the allocation. Deleting it through two copies of the address tries to release the same allocation twice. Use make_unique to acquire a recording directly into a handle whose destructor performs the release. A plain value remains sufficient if the caller only needs a numeric result.'
        ],
        language: 'C++', code: `auto beginRecording(int channel) {
    return std::make_unique<int>(channel);
}
// Inside main:
auto draft = beginRecording(7);
const int* preview = draft.get();
auto archive = std::move(draft);
std::cout << *preview << ' ' << *archive;`,
        trace: { headers: ['Moment', 'Owner', 'preview'], rows: [
          ['After get()', 'draft', 'Borrows recording 7'], ['After move construction', 'archive', 'Still borrows the same 7'], ['After archive is destroyed', 'None', 'Borrow has expired']
        ] }
      },
      {
        title: 'Trace an early exit with RAII',
        paragraphs: [
          'Resource acquisition is initialization (RAII) ties a resource to the lifetime of an owning object. Think of a file stream holding a file handle and a unique_ptr holding an allocation. Once initialization succeeds, the same destruction rule handles a normal fall-through, an early return, and an exception traveling to a handler. Fully constructed local objects leave in reverse construction order during stack unwinding.',
          'Follow the short branch first. The return value is prepared, then both locals leave scope before the caller resumes. On the throwing branch control skips the lines following the throw and searches for a matching handler. The completed locals leave along that route as well. Cleanup frees resources. It does not undo bytes already written, reverse a movement between accounts, or repair a bad business decision.'
        ],
        language: 'C++', code: `int inspect(bool skip, bool corrupt) {
    auto first = std::make_unique<int>(8);
    auto second = std::make_unique<int>(3);
    if (skip) return 0;
    if (corrupt) throw std::runtime_error("bad header");
    return *first - *second;
}`,
        walkthrough: ['For inspect(false, false), compute 5 before releasing second and then first.', 'For inspect(false, true) called inside a matching try block, list the owners destroyed before the caller enters its catch block. No explicit release call belongs in either branch.']
      },
      {
        title: 'Read ownership from a function signature',
        paragraphs: [
          'A function that accepts const Reading& can inspect a required reading during the call. A function that accepts std::unique_ptr<Reading> by value can take responsibility for destruction. At a call with a named owner, std::move allows the parameter to take its resource. Moving between distinct unique_ptr objects empties the source. The target object stays in place. get() merely supplies an observing pointer.',
          'Suppose a display keeps a preview while a recorder hands the recording to an archive. The handoff itself preserves the preview’s target. Replacing or resetting the archive owner can destroy that target. For delayed display, copy the required value or establish a lifetime rule that covers the display callback. Choose shared ownership only if several participants really must keep the object alive independently.'
        ],
        language: 'C++', code: `auto inbox = std::make_unique<int>(30);
auto shelf = std::make_unique<int>(12);
shelf = std::move(inbox);
std::cout << static_cast<bool>(inbox) << ' ' << *shelf;`,
        drill: { prompt: 'With default stream formatting, what is printed?', answer: '0 30', hint: 'The destination previously owned 12. Which handle owns 30 now?', explanation: 'Move assignment disposes of the old shelf object and transfers ownership of 30. The empty inbox converts to false.' }
      },
      {
        title: 'C# references and a predictable disposal point',
        paragraphs: [
          'In ordinary C#, assigning a class reference copies a route to a managed object. Two variables can reach the same recording. Clearing one variable leaves the other usable. Once an object becomes unreachable it can be collected, but the timing of resource release matters for an open file. A using statement gives a disposable object a specific cleanup point when control leaves the block, including by exception.',
          'Trace the example starting with a MemoryStream of length zero. The alias and original refer to the same stream. The write increases its length, and leaving the using block disposes it even though the alias existed during the write. Requiring the alias to stop issuing operations at that point is a resource protocol. A managed reference can still designate an object whose underlying resource has been closed.'
        ],
        language: 'C#', code: `using (var buffer = new System.IO.MemoryStream())
{
    var alias = buffer;
    alias.WriteByte(17);
    System.Console.WriteLine(buffer.Length);
}`,
        drill: { prompt: 'What single number appears before disposal?', answer: '1', hint: 'Count writes to the one stream.', explanation: 'The alias appended one byte to the same stream observed through buffer.' }
      },
      {
        title: 'Challenge · Hand off a recording',
        paragraphs: [
          'A recorder has a pending slot and a playback slot. A handoff may replace an older playback item. Design the transfer so that an empty pending slot preserves the current playback. The calling code already owns both slots, so accept references to the owner variables in order to update them. Treat two references to the same slot as a rejected request.',
          'Check the result in two dimensions. Payload identity answers whether the exact object arrived. A count of live recordings answers whether the replaced payload was cleaned up and whether final cleanup occurred at block exit. Never read the old playback object after replacement. The harness remembers only the address of the pending object, which survives the successful handoff.'
        ],
        language: 'C++',
        lab: {
          prompt: 'Complete publish. Return true only for a transfer between distinct slots with a pending recording. On success move the owner, preserving object identity and replacing the old playback. On rejection leave both slots as supplied.',
          ...labFiles(`#include <cassert>
#include <iostream>
#include <memory>
#include <utility>

struct Recording {
    inline static int live = 0;
    Recording() { ++live; }
    Recording(const Recording&) = delete;
    ~Recording() { --live; }
};
using Slot = std::unique_ptr<Recording>;`,
            `bool publish(Slot& pending, Slot& playback) {
    if (!pending) return false;
    // Handle aliasing, then transfer the existing owner.
    (void)playback;
    return false;
}`,
            `bool publish(Slot& pending, Slot& playback) {
    if (!pending || &pending == &playback) return false;
    playback = std::move(pending);
    return true;
}`,
            `int main() {
    {
        Slot pending;
        Slot playback = std::make_unique<Recording>();
        Recording* old = playback.get();
        assert(!publish(pending, playback) && playback.get() == old);
        pending = std::make_unique<Recording>();
        Recording* expected = pending.get();
        assert(!publish(pending, pending) && pending.get() == expected);
        assert(Recording::live == 2);
        assert(publish(pending, playback));
        assert(!pending && playback.get() == expected);
        assert(Recording::live == 1);
        assert(publish(playback, pending));
        assert(!playback && pending.get() == expected);
    }
    assert(Recording::live == 0);
    std::cout << "Handoff checks passed\\n";
}`),
          checks: ['An empty source and a self-transfer both return false.', 'Replacing playback takes live recordings from two to one.', 'Moving back into an empty destination preserves the address. Leaving the block takes the live count to zero.'],
          extension: 'Design an undo slot that retains the previous playback for one handoff. Predict the live count before implementing it, including the second handoff when the first undo expires.'
        }
      }
    ],
    questions: [
      { prompt: 'A console copies p into q, redirects q, then writes through p. Which object receives the write?', options: ['The object originally designated by p', 'The new target of q', 'Both targets', 'The pointer variable q'], correct: 0, hint: 'Sketch a separate pointer box for each name.', explanation: 'Copying the pointer creates two routes. Redirecting q leaves p pointing to the original object.', slide: 2 },
      { prompt: 'A helper computes an integer in a local variable. The caller needs the number tomorrow in a saved report. What should the helper return?', options: ['The address of its local', 'A reference to its local', 'The computed integer by value', 'A pointer to its parameter copy'], correct: 2, hint: 'Which result can survive the helper’s scope on its own?', explanation: 'Returning a value lets the caller store an independent integer after the local lifetime ends.', slide: 3 },
      { prompt: 'A cursor over a three-element array now equals array + 3. What may the traversal do?', options: ['Read a sentinel stored there', 'Compare it to the end marker and stop', 'Write a fourth reading', 'Increment again before comparing'], correct: 1, hint: 'Identify the last element and the stopping address separately.', explanation: 'The one-past pointer marks completion. Dereferencing it would access outside the array.', slide: 4 },
      { prompt: 'A function with two local unique_ptr owners throws after both were constructed. A caller catches the exception. Which cleanup occurs?', options: ['Only the first owner releases', 'The caller must delete both', 'Both wait for garbage collection', 'Both release in reverse construction order'], correct: 3, hint: 'Follow the scopes crossed before the handler starts.', explanation: 'Stack unwinding destroys completed automatic owners as execution leaves the function.', slide: 7 },
      { prompt: 'A display reads through p = a.get(). The program moves owner a into a distinct empty b. When does this borrow first lose its target?', options: ['At get()', 'At move construction', 'When b resets and releases the object', 'When the display first reads'], correct: 2, hint: 'Track the object separately from the name of its owner.', explanation: 'The handoff preserves the object. Resetting its sole owner destroys it.', slide: 8 }
    ],
    sources: [
      deitel('Publisher contents consulted for Chapter 7 on pointers. The C++17 smart-pointer labs apply modern library practice.'),
      sharp('Consulted the publisher’s Chapter 8 sample on copying values and references. Chapter 14 aligns by contents with resource management.'),
      { label: 'Microsoft Learn · Using unique_ptr', url: 'https://learn.microsoft.com/en-us/cpp/cpp/how-to-create-and-use-unique-ptr-instances?view=msvc-170', note: 'Ownership transfer, non-owning access, and construction with make_unique.' },
      { label: 'Microsoft Learn · C# using statement', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/using', note: 'Disposal when control leaves a using block.' }
    ]
  })

  window.courseModules.push({
    id: 'arrays',
    title: 'Arrays and vectors for instrument data',
    weeks: 'Week 4',
    summary: 'Separate a fixed channel layout from a variable stream of events. Build a checked histogram and compact adjacent readings while preserving their order.',
    slides: [
      {
        title: 'Session 1 · Pick the shape before the loop',
        paragraphs: [
          'A panel has four physical input sockets. A recording can contain any number of readings, including zero. Both concepts involve a sequence, but the number four is part of the panel specification and the number of readings is an outcome of running it. Encode the first with std::array<int, 4> and the second with std::vector<int>. The type of a std::array includes its extent. A vector stores its current size at runtime.',
          'A built-in array also stores adjacent elements with fixed extent. In many expressions its name converts to a pointer to its first element. A function declared with int samples[] as a parameter actually receives an int*. To process a whole batch there, supply a count as a separate argument. Passing a std::array or vector by const reference keeps its size interface available and avoids copying the batch.'
        ],
        language: 'C++', code: `std::array<int, 4> perSocket{}; // four zero counts
std::vector<int> eventLog;     // zero events
perSocket[2] = 1;
eventLog.push_back(2);
std::cout << perSocket.size() << ' ' << eventLog.size();`,
        drill: { prompt: 'What two sizes appear?', answer: '4 1', hint: 'Changing a count in a socket preserves the number of sockets.', explanation: 'The panel has four entries from construction. Appending the first event grows the log to one.' }
      },
      {
        title: 'Turn a human slot number into a valid index',
        paragraphs: [
          'An operator numbers the sockets from one. A C++ sequence numbers its elements from zero. For a panel of size n, the mathematical interval of legal indices starts at zero and ends just before n. This half-open interval works for empty sequences as well. Writing i < n avoids computing a last index by subtracting one from an unsigned zero.',
          'Treat conversion from a human slot as a boundary between two conventions. Check the lower bound while the input is still signed. Only then subtract one and convert to the container’s size type. For a very large positive request, at() checks the converted index and throws std::out_of_range. Unchecked indexing requires the program to have proved the index valid before access. A bad index has no portable output to predict.'
        ],
        language: 'C++', code: `int readSlot(const std::vector<int>& values, int slot) {
    if (slot < 1) throw std::out_of_range("slot below one");
    auto index = static_cast<std::size_t>(slot - 1);
    return values.at(index);
}`,
        trace: { headers: ['values', 'slot', 'Outcome'], rows: [
          ['{4, 9}', '0', 'Rejected before subtraction'], ['{4, 9}', '2', 'Index 1 returns 9'],
          ['{4, 9}', '3', 'at(2) throws'], ['{}', '1', 'at(0) throws']
        ] }
      },
      {
        title: 'Choose what each pass can change',
        paragraphs: [
          'A range-based for loop obtains each element in order. The loop declaration controls whether the body works on a copy or on the stored element. With int sample, assignment updates the local copy. With int& sample, assignment reaches the vector slot. Use const auto& for read-only traversal of larger records to avoid constructing a fresh record on every iteration.',
          'Use an indexed loop when position has meaning, such as comparing successive readings. Start at index one so that i - 1 already exists whenever the body runs. An empty batch and a one-sample batch both skip the body. In the example, “rise” means strictly greater than the previous reading. Equal neighbors count as a single comparison and contribute zero rises.'
        ],
        language: 'C++', code: `std::vector<int> samples{3, 3, 7, 2, 5};
std::size_t rises = 0;
for (std::size_t i = 1; i < samples.size(); ++i) {
    if (samples[i] > samples[i - 1]) ++rises;
}
for (int& sample : samples) {
    if (sample < 3) sample = 3;
}
std::cout << rises << ' ' << samples[3];`,
        drill: { prompt: 'What two numbers does the program print?', answer: '2 3', hint: 'Finish counting before clamping the stored values.', explanation: 'The rises are 3 to 7 and 2 to 5. Clamping then raises the reading at index three from 2 to 3.' }
      },
      {
        title: 'Build a histogram one accepted event at a time',
        paragraphs: [
          'Imagine sorting paper tickets into four trays labeled 0 through 3. The integer printed on a valid ticket tells you which tray to increment. The tray number and the number of tickets in it play different roles. A tape containing the channel ID 3 five times contributes five to one counter. Incrementing by the ticket value would instead count fifteen.',
          'State a loop invariant you can check at any pause. After processing the first k tickets, each tray holds the count of its own ID in that prefix, and the tray total plus the reject count equals k. With an empty prefix all counters must start at zero. A rejected ticket increments only the reject counter. This conservation rule detects a double count even when individual counts look plausible.'
        ],
        trace: { headers: ['Ticket just read', 'Bins for 0, 1, 2, 3', 'Rejects', 'Processed'], rows: [
          ['Initial', '0 0 0 0', '0', '0'], ['3', '0 0 0 1', '0', '1'], ['-2', '0 0 0 1', '1', '2'],
          ['0', '1 0 0 1', '1', '3'], ['3', '1 0 0 2', '1', '4']
        ] },
        walkthrough: ['Cover the last row and draw the effect of another 0 instead of 3. Which two columns change?', 'Replace the last input by 4. Verify that the reject rule covers the first positive value beyond the panel as well as negative input.']
      },
      {
        title: 'Challenge · Audit the four-channel event log',
        paragraphs: [
          'A packed log can include negative disconnect codes and unknown channel numbers. The operator needs per-channel counts and one reject total to reconcile the sequence. Implement a single pass that treats each event independently. The report stores counters by value, so the caller can keep reports for multiple runs without sharing writable counters.',
          'Use the mixed-input harness first to expose a missing or overly broad branch. Then predict the empty result and a log consisting entirely of rejects. Choose counter types that can represent the number of elements in a vector. Verify that making two reports in succession starts the second set of counters at zero.'
        ],
        language: 'C++',
        lab: {
          prompt: 'Implement tally. Accept IDs 0 through 3, count each accepted ID in its own bin, and count every other event as one reject. Preserve the input order and contents.',
          ...labFiles(`#include <array>
#include <cassert>
#include <cstddef>
#include <iostream>
#include <vector>

struct Report {
    std::array<std::size_t, 4> bins{};
    std::size_t rejected = 0;
};`,
            `Report tally(const std::vector<int>& events) {
    Report report;
    for (int channel : events) {
        if (channel < 0) ++report.rejected;
        // Complete both bounds and the accepted case.
    }
    return report;
}`,
            `Report tally(const std::vector<int>& events) {
    Report report;
    for (int channel : events) {
        if (channel < 0 || static_cast<std::size_t>(channel) >= report.bins.size()) {
            ++report.rejected;
        } else {
            ++report.bins[static_cast<std::size_t>(channel)];
        }
    }
    return report;
}`,
            `int main() {
    const std::vector<int> events{3, -2, 0, 3, 4, 1};
    auto mixed = tally(events);
    const std::array<std::size_t, 4> expected{1, 1, 0, 2};
    assert(mixed.bins == expected && mixed.rejected == 2);
    const std::array<std::size_t, 4> zero{};
    auto empty = tally({});
    assert(empty.bins == zero && empty.rejected == 0);
    auto invalid = tally({-1, 4, 9});
    assert(invalid.bins == zero && invalid.rejected == 3);
    std::cout << "Panel audit passed\\n";
}`),
          checks: ['The six-event tape produces bins 1, 1, 0, 2 and two rejects.', 'An empty tape produces four zeroes and zero rejects.', 'Three invalid codes produce three rejects and four empty bins.'],
          extension: 'Generalize the report to a runtime channel count supplied by the operator. Decide what a panel with zero configured channels should report and test it.'
        }
      },
      {
        title: 'Session 2 · Distinguish size from capacity',
        paragraphs: [
          'A vector keeps track of how many elements have been constructed and how much storage it has available. size() counts elements you can access. capacity() counts how many it can hold before it must obtain more storage. reserve(8) on an empty vector can prepare room for appends, but there are still zero elements. For eight usable integer entries initialized to zero, use resize(8) on an empty vector.',
          'Walk the operations in order. reserve requests a lower bound on capacity. An implementation may allocate more. A push_back constructs one new element. A later resize to three constructs two additional integers initialized to zero, while shrinking to one destroys the final two elements. A loop that processes the vector should stop at size() even if a debugger shows a much larger reserved buffer.'
        ],
        language: 'C++', code: `std::vector<int> packet;
packet.reserve(8);
packet.push_back(41);
packet.resize(3);
std::cout << packet.size() << ' ' << packet[2];`,
        drill: { prompt: 'What does the program print?', answer: '3 0', hint: 'Only the first integer was supplied by push_back.', explanation: 'resize establishes three elements. The two new integers are value-initialized.' }
      },
      {
        title: 'Reacquire a position after the buffer moves',
        paragraphs: [
          'A vector stores its integer elements contiguously. When an append exceeds the old capacity it must acquire a larger block and move or copy its elements into that block. Pointers, references, and iterators into the old storage then lose validity. Even an append that fits invalidates the previous past-the-end iterator. A range-based loop caches an end marker, making append during that traversal a poor fit.',
          'To append one derived reading for every original, remember the original length and index the current vector afresh each time. Evaluate the derived value before appending it. Growth at the end preserves original positions, so a numeric index still identifies the same reading here. Inserting or erasing earlier positions changes that argument. If a program must follow a particular device through arbitrary reordering, give it a stable ID.'
        ],
        language: 'C++', code: `std::vector<int> readings{10, 14};
const auto original = readings.size();
for (std::size_t i = 0; i < original; ++i) {
    int half = readings[i] / 2;
    readings.push_back(half);
}
std::cout << readings[2] << ' ' << readings[3];`,
        walkthrough: ['After the first append the original count remains two. The second pass starts by looking up index one in the current buffer.', 'If the loop compared i with readings.size() instead, each iteration would add another item to the workload. The intended finite snapshot would disappear.']
      },
      {
        title: 'Preserve adjacency when reducing a tape',
        paragraphs: [
          'A device reports its mode once per second. The operator wants one entry whenever the mode changes. A tape of 4, 4, 7, 4 contains three runs. Sorting the tape loses time order. Removing all occurrences of a previously seen value also loses the return to mode 4. The decision for the next event depends only on whether it extends the last retained run.',
          'Build a separate output vector to make the loop invariant visible. After each iteration the output represents all transitions in the consumed prefix. Keep the first reading unconditionally. Later, compare with output.back() only after verifying that there is a last element to inspect. The empty check on the left of a logical OR short-circuits the expression and makes the first event safe.'
        ],
        trace: { headers: ['Next', 'Prior result', 'Decision', 'New result'], rows: [
          ['4', 'empty', 'First mode', '4'], ['4', '4', 'Extend same run', '4'],
          ['7', '4', 'New mode', '4 7'], ['4', '4 7', 'Return to previous mode', '4 7 4']
        ] },
        drill: { prompt: 'For the tape 2 2 1 1 2, how many runs survive?', answer: '3', hint: 'A later return to 2 begins its own run.', explanation: 'The retained sequence is 2, 1, 2. Only consecutive repeats disappear.' }
      },
      {
        title: 'C# arrays, copies, and rectangular panels',
        paragraphs: [
          'C# arrays have a fixed length and reference semantics. Assigning an array variable to another variable gives both names access to the same array. Cloning an int array creates a separate array containing copies of its integer values. For an array of class references, a shallow clone gives distinct slots containing references to the same objects. C++ std::array<int, N> assignment copies the integers into the destination array.',
          'For a two-dimensional panel, identify the meaning of each coordinate. A rectangular C# int[,] has the same number of columns in each row. GetLength(0) and GetLength(1) recover the two extents. An int[][] is a sequence of row references, so individual rows can have different lengths and need initialization. A C++ std::array of std::array models a fixed rectangle. A vector of vectors can represent independently sized rows.'
        ],
        language: 'C#', code: `int[,] panel = { { 5, 8, 9 }, { 2, 6, 7 } };
var alias = panel;
var snapshot = (int[,])panel.Clone();
alias[1, 2] = 4;
System.Console.WriteLine($"{panel[1, 2]} {snapshot[1, 2]}");`,
        drill: { prompt: 'Which two numbers appear?', answer: '4 7', hint: 'Locate row one, column two in both arrays.', explanation: 'panel observes the alias write. The cloned rectangular array retains the copied integer 7.' }
      },
      {
        title: 'Challenge · Compress the mode tape in place',
        paragraphs: [
          'The embedded recorder has room for its captured tape but no second buffer of equal size. Adapt the separate-output algorithm using a read position and a count of retained elements. The retained prefix now plays the role of the output vector. On accepting a value, write it at the first available position in that prefix and increase the count.',
          'Before each iteration the write position is at or behind the read position because each event produces at most one retained entry. An assignment therefore cannot overwrite a future unread event. Shrink the vector once after all reads. This gives a linear pass using constant extra storage and avoids shifting a suffix for every discarded entry. Check empty input before reading any previous value.'
        ],
        language: 'C++',
        lab: {
          prompt: 'Complete transitions(std::vector<int>&). Keep exactly the first integer of every consecutive equal run in time order, using the supplied vector and a constant number of local variables.',
          ...labFiles('#include <cassert>\n#include <cstddef>\n#include <iostream>\n#include <vector>',
            `void transitions(std::vector<int>& tape) {
    std::size_t kept = 0;
    for (int mode : tape) {
        // This version still records every repeated event.
        tape[kept++] = mode;
    }
    tape.resize(kept);
}`,
            `void transitions(std::vector<int>& tape) {
    std::size_t kept = 0;
    for (int mode : tape) {
        if (kept == 0 || tape[kept - 1] != mode) {
            tape[kept++] = mode;
        }
    }
    tape.resize(kept);
}`,
            `void check(std::vector<int> tape, const std::vector<int>& expected) {
    transitions(tape);
    assert(tape == expected);
    transitions(tape);
    assert(tape == expected);
}
int main() {
    check({}, {});
    check({0}, {0});
    check({-1, -1, -1}, {-1});
    check({4, 4, 7, 7, 4}, {4, 7, 4});
    check({3, 2, 1}, {3, 2, 1});
    std::cout << "Tape checks passed\\n";
}`),
          checks: ['Empty and single-event tapes retain their sizes.', 'Three equal readings collapse to one.', 'Returning to mode 4 after 7 preserves the second 4. Processing any result again gives the same tape.'],
          extension: 'Produce a new vector of (mode, duration) pairs. Verify that the sum of durations equals the input length and that expanding the pairs reconstructs the exact original tape.'
        }
      }
    ],
    questions: [
      { prompt: 'A firmware specification requires exactly six counters in every panel. Which type directly encodes that requirement?', options: ['int*', 'std::vector<int>', 'std::array<int, 6>', 'std::size_t'], correct: 2, hint: 'Which type carries six in its declaration?', explanation: 'The array extent is part of the type. Six elements exist as soon as the array is initialized.', slide: 1 },
      { prompt: 'The operator requests slot 1 from an empty batch through readSlot. What happens?', options: ['at(0) throws', 'It reads zero', 'It reads a reserved slot', 'The lower-bound guard rejects 1'], correct: 0, hint: 'Run the signed check, then the container check.', explanation: 'Slot 1 maps to index 0. An empty batch has no such element.', slide: 2 },
      { prompt: 'After v.reserve(20) on an empty vector, which operation stores a first sample of 8?', options: ['v[0] = 8', 'v.at(0) = 8', 'v.reserve(8)', 'v.push_back(8)'], correct: 3, hint: 'Which operation constructs a new element?', explanation: 'push_back grows the logical sequence. Reservation alone supplies capacity.', slide: 6 },
      { prompt: 'A program remembers &v[0] and an append forces reallocation. How should it read the original first integer?', options: ['Dereference the old pointer', 'Look up v[0] again', 'Subtract one from the old end', 'Use the pointer only if non-null'], correct: 1, hint: 'An append preserves order across a change of buffer.', explanation: 'Fresh indexing addresses the current storage. The old pointer was invalidated.', slide: 7 },
      { prompt: 'A mode log is 3, 3, 1, 3. Which reduced log preserves all transitions?', options: ['1, 3', '3, 1', '3, 1, 3', '3, 3'], correct: 2, hint: 'The final 3 follows a different mode.', explanation: 'Only adjacent duplicates extend the same run. A return to a previous mode is a new transition.', slide: 8 }
    ],
    sources: [
      deitel('Publisher contents consulted for Chapter 6, covering arrays and vectors.'),
      sharp('The Chapter 8 publisher sample supplies the reference-copy model. The sample’s contents align Chapters 10 and 18 with arrays and collections.'),
      { label: 'Microsoft Learn · C++ vector', url: 'https://learn.microsoft.com/en-us/cpp/standard-library/vector-class?view=msvc-170', note: 'Member contracts for at, reserve, resize, and push_back.' },
      { label: 'Microsoft Learn · C# arrays', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/arrays', note: 'Array reference behavior, dimensions, and jagged rows.' }
    ]
  })
}

window.courseModules.push({
  "id": "classes",
  "title": "Classes that protect their own state",
  "weeks": "Week 5",
  "summary": "Model a bounded instrument dial, enforce its invariant, and test construction, mutation and copying.",
  "slides": [
    {
      "title": "Choose a representation from a constraint",
      "paragraphs": [
        "An instrument dial supports levels 0 through 9. A free integer can represent those ten values, but it can also represent -1. If every caller updates the integer directly, each caller must remember the validity rule. A class can own that responsibility. Start by writing the operations a technician actually needs: construct a dial, read its level, and request a change. The representation can then change without changing those calls."
      ],
      "code": "Dial gain{4};\nint before = gain.level();\ngain.set(6);"
    },
    {
      "title": "Build a valid object or report failure",
      "paragraphs": [
        "An invariant is a condition that holds after successful construction and after each public operation. A constructor has no return value for a failure code. Throwing a descriptive exception for an invalid request prevents a caller from receiving an invalid dial. Initialize members in the initializer list and remember that C++ initializes them in declaration order."
      ],
      "code": "explicit Dial(int n) : value_(n) {\n    if (n < 0 || n > 9) throw std::out_of_range(\"dial\");\n}",
      "walkthrough": [
        "Dial{0} and Dial{9} exercise both valid boundaries.",
        "Dial{10} exits by exception. The declaration does not produce a usable Dial.",
        "The caller may catch out_of_range and ask the technician for another value."
      ]
    },
    {
      "title": "Design read-only and mutating operations",
      "paragraphs": [
        "A const member function can be called through a const reference. Declare level() const so a display routine can read a dial it borrows for inspection. A setter can check its argument before assignment. When an invalid request throws, the old value remains observable, which gives callers a predictable recovery path."
      ],
      "code": "int level() const { return value_; }\nvoid set(int n) {\n    if (n < 0 || n > 9) throw std::out_of_range(\"dial\");\n    value_ = n;\n}",
      "drill": {
        "prompt": "A dial at 4 rejects set(12) before assignment. What level will a later read return?",
        "answer": "4",
        "hint": "Trace which statement throws.",
        "explanation": "The assignment is skipped and the previous valid state survives."
      }
    },
    {
      "title": "Lab · enforce both boundaries",
      "paragraphs": [
        "Build the whole interface behind the test driver. Use the same range check in construction and mutation so the two operations agree when the range changes. After the first passing run, move the assignment before validation and observe which recovery test detects the broken design."
      ],
      "lab": {
        "prompt": "Replace the incomplete Dial implementation.",
        "starter": "#include <cassert>\n#include <stdexcept>\n\nclass Dial { int v=0; public: explicit Dial(int) {} int level() const {return v;} void set(int) {} };\n\nint main() {\nDial d{0}; d.set(9); assert(d.level()==9);\ntry { d.set(-1); assert(false); } catch(const std::out_of_range&) {}\nassert(d.level()==9);\ntry { Dial bad{10}; assert(false); } catch(const std::out_of_range&) {}\n}",
        "solution": "#include <cassert>\n#include <stdexcept>\n\nclass Dial {\n    int v;\npublic:\n    explicit Dial(int n) : v(0) { set(n); }\n    int level() const { return v; }\n    void set(int n) {\n        if (n<0 || n>9) throw std::out_of_range(\"dial\");\n        v=n;\n    }\n};\n\nint main() {\nDial d{0}; d.set(9); assert(d.level()==9);\ntry { d.set(-1); assert(false); } catch(const std::out_of_range&) {}\nassert(d.level()==9);\ntry { Dial bad{10}; assert(false); } catch(const std::out_of_range&) {}\n}",
        "checks": [
          "Construction rejects 10.",
          "A rejected setter preserves the previous level."
        ],
        "extension": "Try a factory that returns an optional result for invalid input. Describe how the calling code changes."
      }
    },
    {
      "title": "Choose value semantics deliberately",
      "paragraphs": [
        "For a dial whose only member is an integer, copying creates two independent values. After Dial backup = gain, changing gain does not update backup. A reference creates a second name for one object instead. C# class assignment normally copies a reference, so the corresponding two variables refer to the same instance. A C# struct containing only the integer has independent value copies."
      ],
      "trace": {
        "headers": [
          "Operation",
          "gain",
          "backup"
        ],
        "rows": [
          [
            "Construct gain",
            "3",
            "—"
          ],
          [
            "Copy to backup",
            "3",
            "3"
          ],
          [
            "gain.set(8)",
            "8",
            "3"
          ]
        ]
      }
    },
    {
      "title": "Let members manage their resources",
      "paragraphs": [
        "A class that owns a vector of readings already has a member that implements destruction and copying correctly. The compiler-generated operations can compose those behaviors. This is the rule of zero. Replacing the vector with an owning raw pointer would require a decision about who frees the buffer and whether a copy shares storage. A shallow pointer copy alone cannot implement two independent owners."
      ],
      "code": "class Samples {\n    std::vector<int> values;\npublic:\n    void add(int n) { values.push_back(n); }\n    std::size_t size() const { return values.size(); }\n};"
    },
    {
      "title": "Test the contract through its public interface",
      "paragraphs": [
        "A good test for copy independence makes a copy, changes one object, then observes both. A test that only compares the objects immediately after the copy cannot distinguish a deep value copy from accidental shared storage. Keep tests in terms of public queries so a switch from vector to another representation does not invalidate the test itself."
      ]
    },
    {
      "title": "Lab · build a sample history",
      "paragraphs": [
        "Provide append and read-only size operations, then test the empty case, the first append, and a change after copying. Use a vector member so destruction needs no manual cleanup."
      ],
      "lab": {
        "prompt": "Implement History as a value type.",
        "starter": "#include <cassert>\n#include <stdexcept>\n#include <vector>\n\nclass History { public: void add(int) {} std::size_t size() const {return 0;} };\n\nint main() {\nHistory h; assert(h.size()==0); h.add(4); History copy=h;\nh.add(7); const auto& frozen=copy; assert(frozen.size()==1); assert(h.size()==2);\n}",
        "solution": "#include <cassert>\n#include <stdexcept>\n#include <vector>\n\nclass History {\n    std::vector<int> data;\npublic:\n    void add(int n) { data.push_back(n); }\n    std::size_t size() const { return data.size(); }\n};\n\nint main() {\nHistory h; assert(h.size()==0); h.add(4); History copy=h;\nh.add(7); const auto& frozen=copy; assert(frozen.size()==1); assert(h.size()==2);\n}",
        "checks": [
          "A new history starts empty.",
          "Appending after a copy changes only the original."
        ],
        "extension": "Add an at(index) query and define how it reports an invalid index."
      }
    }
  ],
  "questions": [
    {
      "slide": 1,
      "prompt": "Who should enforce the dial range for every caller?",
      "options": [
        "Each display widget",
        "The dial class",
        "The console"
      ],
      "correct": 1,
      "hint": "Locate the owner of the state.",
      "explanation": "The class can enforce the rule at every public entry."
    },
    {
      "slide": 2,
      "prompt": "What is the result of throwing from Dial{10}?",
      "options": [
        "A level of 10",
        "A default dial",
        "Construction fails"
      ],
      "correct": 2,
      "hint": "Follow the exception.",
      "explanation": "The declaration does not yield a usable object."
    },
    {
      "slide": 3,
      "prompt": "Which query works on const Dial&?",
      "options": [
        "int level() const",
        "void set(int)",
        "void reset()"
      ],
      "correct": 0,
      "hint": "Look for the member qualifier.",
      "explanation": "The const-qualified observer can inspect that object."
    },
    {
      "slide": 5,
      "prompt": "A value dial is copied at level 3. The original changes to 8. What is the copy’s level?",
      "options": [
        "8",
        "3",
        "0"
      ],
      "correct": 1,
      "hint": "Identify the independent integer member.",
      "explanation": "A value copy has its own integer."
    },
    {
      "slide": 6,
      "prompt": "Why does the history need no custom destructor?",
      "options": [
        "Its size is fixed",
        "It leaks on exit",
        "The vector releases its own storage"
      ],
      "correct": 2,
      "hint": "Consider the member destructor.",
      "explanation": "Member cleanup is sufficient for this representation."
    }
  ],
  "sources": [
    {
      "label": "Deitel · Classes",
      "url": "https://www.pearson.com/en-us/subject-catalog/p/c-how-to-program-late-objects-version/P200000014443",
      "note": "Chapters 9 and 10 cover classes and their special members."
    },
    {
      "label": "Sharp · Classes and value semantics",
      "url": "https://www.microsoftpressstore.com/store/microsoft-visual-c-sharp-step-by-step-9780137619832",
      "note": "Chapters 7 and 8 provide the C# comparison."
    }
  ]
});

window.courseModules.push({
  "id": "relationships",
  "title": "Composition, association and object lifetime",
  "weeks": "Weeks 6–8",
  "summary": "Design a recorder with owned storage and a borrowed clock, then substitute a deterministic clock in a test.",
  "slides": [
    {
      "title": "Draw the lifetime diagram first",
      "paragraphs": [
        "A lab recorder keeps its own sequence of readings and borrows the room clock to timestamp them. Destroying the recorder should destroy its sequence. The room clock must keep running for other instruments. Mark these facts on a sketch before choosing syntax: recorder owns history, recorder uses clock. Both relationships can look like fields in code, yet they impose different construction and destruction obligations."
      ]
    },
    {
      "title": "Compose a part by value",
      "paragraphs": [
        "Composition gives the whole responsibility for its part. A vector member is created when the containing object is constructed and releases its elements when the whole is destroyed. Returning the count by value gives callers a stable observation without exposing a writable vector. The recorder may change its storage layout while keeping its public contract."
      ],
      "code": "class Recorder {\n    std::vector<int> samples;\npublic:\n    void add(int v) { samples.push_back(v); }\n    std::size_t count() const { return samples.size(); }\n};"
    },
    {
      "title": "Borrow a collaborator with a lifetime contract",
      "paragraphs": [
        "A reference member expresses a required collaborator. Initialize it in the member initializer list. The caller owns the lifetime obligation: the clock has to outlive every recorder that refers to it. Making the reference const restricts operations through it but cannot extend the lifetime of an unrelated object. A pointer can express optional access when absence has defined behavior."
      ],
      "code": "Clock clock;\nRecorder recorder{clock}; // constructed second, destroyed first",
      "drill": {
        "prompt": "In this declaration order, which local is destroyed first? Answer clock or recorder.",
        "answer": "recorder",
        "hint": "Local objects leave in reverse construction order.",
        "explanation": "Destroying the recorder before the clock preserves the borrow for its whole lifetime."
      }
    },
    {
      "title": "Lab · give each recorder its own history",
      "paragraphs": [
        "Store each batch by value. Model how copying the recorder should affect its collected history and then mutate the original. Comparing only initial sizes misses accidental sharing."
      ],
      "lab": {
        "prompt": "Implement an owned sequence with append and last. Reading an empty sequence must throw.",
        "starter": "#include <cassert>\n#include <stdexcept>\n#include <vector>\n\nclass Batch { public: void add(int) {} int last() const {return 0;} };\n\nint main() {\nBatch b; try { b.last(); assert(false); } catch(const std::out_of_range&) {}\nb.add(2); Batch old=b; b.add(9); assert(old.last()==2); assert(b.last()==9);\n}",
        "solution": "#include <cassert>\n#include <stdexcept>\n#include <vector>\n\nclass Batch {\n    std::vector<int> data;\npublic:\n    void add(int n) {data.push_back(n);}\n    int last() const {\n        if(data.empty()) throw std::out_of_range(\"empty\");\n        return data.back();\n    }\n};\n\nint main() {\nBatch b; try { b.last(); assert(false); } catch(const std::out_of_range&) {}\nb.add(2); Batch old=b; b.add(9); assert(old.last()==2); assert(b.last()==9);\n}",
        "checks": [
          "An empty read throws.",
          "The saved copy retains its last sample."
        ],
        "extension": "Implement a size-limited history. Specify which sample disappears first."
      }
    },
    {
      "title": "Construct an association explicitly",
      "paragraphs": [
        "Passing a clock into a constructor exposes a dependency that would otherwise be hidden inside a global call. Have the recorder request the time only when collecting a sample. The caller can now control the sequence of times in a test. A fake clock need only obey the same observable contract as the real clock."
      ],
      "code": "struct Clock {\n    virtual int now() const = 0;\n    virtual ~Clock() = default;\n};\nstruct Fixed : Clock { int now() const override {return 42;} };"
    },
    {
      "title": "Separate identity from copies",
      "paragraphs": [
        "Copying a recorder containing a vector and a clock reference copies the vector elements but leaves both references pointing to the same clock. That mixed behavior may be exactly right: two independent records can share one time source. Decide explicitly whether copying the recorder makes sense. If the recorder represents a unique physical connection, disable copying and pass it by reference."
      ],
      "walkthrough": [
        "Draw the two recorder objects after a copy.",
        "Draw two separate history buffers and one clock.",
        "Advance the clock and append to only one recorder. Predict which observations change in both."
      ]
    },
    {
      "title": "Choose how to represent an optional relationship",
      "paragraphs": [
        "A recorder may temporarily lack a display. If null means no display, use a non-owning pointer and check it before calling. If a display is mandatory, accept a reference and make invalid setup harder. Shared ownership is a different decision: use it only if collaborators genuinely share responsibility for keeping an object alive. In C#, a live reference keeps a managed object reachable, while explicit resource ownership still matters for disposing device handles."
      ]
    },
    {
      "title": "Lab · verify the clock is queried at capture time",
      "paragraphs": [
        "Build a capture object around a borrowed mutable test clock. Change the clock between captures. Checking two values detects an implementation that caches time in its constructor instead of consulting the collaborator on each capture."
      ],
      "lab": {
        "prompt": "Implement capture using the supplied clock by reference.",
        "starter": "#include <cassert>\n#include <stdexcept>\n\nstruct Clock { int tick; };\nclass Capture { public: explicit Capture(Clock&) {} int stamp() const {return 0;} };\n\nint main() {\nClock clock{10}; Capture a(clock); Capture b(clock); assert(a.stamp()==10);\nclock.tick=20; assert(a.stamp()==20); assert(b.stamp()==20);\n}",
        "solution": "#include <cassert>\n#include <stdexcept>\n\nstruct Clock { int tick; };\nclass Capture {\n    const Clock& clock;\npublic:\n    explicit Capture(const Clock& c) : clock(c) {}\n    int stamp() const {return clock.tick;}\n};\n\nint main() {\nClock clock{10}; Capture a(clock); Capture b(clock); assert(a.stamp()==10);\nclock.tick=20; assert(a.stamp()==20); assert(b.stamp()==20);\n}",
        "checks": [
          "Both capture objects see the same clock.",
          "Changing the clock after construction changes the next timestamp."
        ],
        "extension": "Add an owned history of timestamps to each capture and demonstrate independent histories."
      }
    }
  ],
  "questions": [
    {
      "slide": 1,
      "prompt": "Which relationship best models the recorder’s private history?",
      "options": [
        "Composition",
        "Inheritance",
        "Optional borrowed service"
      ],
      "correct": 0,
      "hint": "Identify the lifetime owner.",
      "explanation": "The recorder owns its history."
    },
    {
      "slide": 3,
      "prompt": "What is required for a borrowed clock reference?",
      "options": [
        "Heap allocation",
        "The clock outlives its use",
        "A global variable"
      ],
      "correct": 1,
      "hint": "Think about lifetime rather than address syntax.",
      "explanation": "Every use must occur during the clock’s lifetime."
    },
    {
      "slide": 5,
      "prompt": "Why inject a fixed clock into a recorder test?",
      "options": [
        "It accelerates compilation",
        "It changes ownership",
        "It makes expected timestamps deterministic"
      ],
      "correct": 2,
      "hint": "Focus on test observations.",
      "explanation": "A controlled clock removes time-dependent variation."
    },
    {
      "slide": 6,
      "prompt": "What happens to the clock when a recorder with a reference member is copied?",
      "options": [
        "Both refer to the same clock",
        "A second clock is allocated",
        "The first reference becomes null"
      ],
      "correct": 0,
      "hint": "Copying a reference preserves its referent.",
      "explanation": "The histories can be separate while the clock is shared."
    },
    {
      "slide": 7,
      "prompt": "Which representation naturally permits an absent borrowed display?",
      "options": [
        "Owned value",
        "Nullable non-owning pointer",
        "Required reference"
      ],
      "correct": 1,
      "hint": "Absence needs a representable state.",
      "explanation": "A pointer checked before use can express absence."
    }
  ],
  "sources": [
    {
      "label": "Deitel · Classes and object design",
      "url": "https://www.pearson.com/en-us/subject-catalog/p/c-how-to-program-late-objects-version/P200000014443",
      "note": "Chapter 10 and the design case study provide the topical alignment."
    },
    {
      "label": "Sharp · Reference types and resources",
      "url": "https://www.microsoftpressstore.com/store/microsoft-visual-c-sharp-step-by-step-9780137619832",
      "note": "Chapters 8 and 14 distinguish references and resource management."
    }
  ]
});
