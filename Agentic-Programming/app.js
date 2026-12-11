const PASS_MARK = 70;
const STORE_KEY = 'orbit-oop-progress-v3';

// The checkpoint stays short so the lesson remains the main learning experience.
// With three questions, passing strictly above 70% means answering all three.
const modules = [
  {
    id: 'intro', week: 'Week 1', chapters: 'Ch. 1–2', title: 'C++ Launchpad', icon: '01',
    summary: 'Types, variables, scope, references, and the compiler loop.',
    lesson: 'Start with the language’s building blocks. Reliable programs begin when you know what data means, where it lives, and which names can see it.',
    skills: ['Choose a type that communicates intent.', 'Use inline and reference parameters safely.', 'Trace scope from a block to the global level.'],
    teaching: [
      ['Types and reliable state', 'A C++ variable has a type, a name, a lifetime, and a value. The type is more than a storage size: it describes which operations make sense. Prefer a type that communicates intent, such as bool for a yes/no state and std::string for text. Initialize variables close to their first use so the compiler and a reader can see the state transition.'],
      ['References and function contracts', 'A value parameter receives a copy. A reference parameter is an alias to an existing object, so a non-const reference can modify the caller’s object. Use const T& when a larger object should not be copied and must not be changed. An inline function is a normal function whose definition may be expanded by the compiler; inline does not make a function safer or guarantee a speedup.'],
      ['Scope and the feedback loop', 'Scope controls where a name can be used: a name declared inside a block is hidden outside that block, while a namespace-level name has wider visibility. Keep state in the narrowest useful scope. When a change breaks a program, compile it, read the first diagnostic, make one focused correction, and compile again.']
    ],
    visual: ['Scope map', 'scope', 'int average(const std::vector<int>& values) {\n  int total = 0; // local scope\n  for (int value : values) total += value;\n  return total / values.size();\n}'],
    practice: { prompt: 'Choose the signature that updates the caller’s score without copying it and promises not to modify the points value.', code: 'void award(int& score, const int& points);', options: ['The signature is unsafe because references are copies.', 'The signature aliases score and protects points from modification.', 'The signature makes both values global.', 'The signature only works for strings.'], correct: 1, feedback: 'score is a writable reference; const points is a read-only reference. The contract is visible at the call boundary.' },
    questions: [
      ['Which parameter lets a function modify the caller’s variable without copying it?', ['A pointer passed by value', 'A reference parameter', 'A const value parameter', 'A local variable'], 1, 'Look for the parameter form that aliases an existing object.', 'A non-const reference aliases the caller’s object, so assignments through it change that object.'],
      ['What is the best first step after changing C++ source code?', ['Delete the executable', 'Compile and read diagnostics', 'Restart the computer', 'Rename the class'], 1, 'Use the tool that can provide precise feedback about the changed source.', 'The compiler is an early feedback loop. Read diagnostics from the first error and fix the smallest cause first.'],
      ['A variable declared inside a function is generally visible…', ['Everywhere in the program', 'Only in its function/block', 'Only in header files', 'Only after main'], 1, 'Visibility follows the braces that contain the declaration.', 'Block scope limits a local name to its declaring block and nested blocks.']
    ]
  },
  {
    id: 'control', week: 'Week 2', chapters: 'Ch. 3–4', title: 'Control Room', icon: '02',
    summary: 'Branching, loops, boolean logic, and deliberate program flow.',
    lesson: 'Control flow turns a static list of statements into a decision-making machine. Make each branch readable and each loop prove that it will finish.',
    skills: ['Translate a decision table into if/else logic.', 'Choose for, while, or do/while intentionally.', 'Use boolean expressions without hidden side effects.'],
    teaching: [
      ['Decisions as a model', 'An if statement chooses between paths based on a Boolean expression. Use braces even for one statement, and order conditions so invalid or exceptional cases are handled deliberately. A switch communicates a finite set of discrete choices; it is not a replacement for range comparisons.'],
      ['Loops and termination', 'Use a for loop when initialization, a continuation condition, and an update form one counted idea. Use while when the number of iterations depends on a condition checked before each pass. Use do/while when one first pass is required. For every loop, identify what changes and why it eventually makes the condition false.'],
      ['Boolean reasoning and side effects', '&& and || short-circuit from left to right, which can protect an operation such as checking a pointer before dereferencing it. Keep conditions readable by naming meaningful predicates and avoid changing state inside a condition. A small trace table turns a confusing loop into evidence.']
    ],
    visual: ['Decision loop', 'flow', 'for (int i = 0; i < 3; ++i) {\n  if (ready) launch(i);\n}'],
    practice: { prompt: 'Which trace matches this loop when ready is true? `for (int i = 0; i < 3; ++i) launch(i);`', code: 'i: 0 → 1 → 2 → stop at 3', options: ['launch runs 0 times.', 'launch runs for 0, 1, and 2.', 'launch runs for 1, 2, and 3.', 'The loop is infinite.'], correct: 1, feedback: 'The condition is checked before each pass and i is incremented after the body. The valid values are 0, 1, and 2.' },
    questions: [
      ['Which loop is usually clearest when the number of iterations is known?', ['while', 'for', 'do/while', 'switch'], 1, 'Choose the loop whose syntax keeps the counter’s setup, test, and update together.', 'A for loop communicates counted iteration by keeping initialization, condition, and update in one place.'],
      ['What does short-circuit evaluation allow?', ['Skipping an unsafe second condition', 'Making every loop infinite', 'Changing a variable type', 'Avoiding compilation'], 0, 'The right side of && or || is not always evaluated.', 'Short-circuiting can skip a right-hand expression once the result is known, which can prevent unsafe work.'],
      ['A switch statement is most useful for…', ['Range comparisons', 'Matching one expression to cases', 'Recursion', 'Heap allocation'], 1, 'Think of a menu with named discrete choices.', 'switch communicates alternatives for one expression; if/else is usually clearer for ranges or complex predicates.']
    ]
  },
  {
    id: 'functions', week: 'Week 2', chapters: 'Ch. 5', title: 'Function Foundry', icon: '03',
    summary: 'Reusable functions, recursion, templates, and clean interfaces.',
    lesson: 'Functions are small agreements: inputs arrive, an operation happens, and an output or effect leaves. Good interfaces hide unnecessary detail.',
    skills: ['Separate a function’s contract from its implementation.', 'Recognize a recursive base case and progress step.', 'Use overloads and templates responsibly.'],
    teaching: [
      ['Contracts and decomposition', 'A function contract states what inputs are valid, what result is returned, and which side effects occur. A declaration exposes the name, return type, and parameter types before the implementation is seen. Split a problem at meaningful responsibilities and make each function easy to call in a test.'],
      ['Recursion as a proof', 'A recursive solution has a base case that can be answered directly and a recursive step that reduces the problem toward that case. For factorial, factorial(0) is the base case and factorial(n) calls factorial(n-1). Without progress, recursion does not terminate; without a base case, it keeps asking for a smaller problem forever.'],
      ['Overloads, defaults, and templates', 'Overloads provide different contracts for different parameter lists, but ambiguous overloads make code harder to read. Default arguments belong at the call boundary and should be used sparingly. A function template describes one algorithm for compatible types; the compiler checks each concrete instantiation.']
    ],
    visual: ['Call stack', 'stack', 'template <typename T>\nT twice(T value) {\n  return value + value;\n}'],
    practice: { prompt: 'A recursive sum should add 1 through n. Which line is the necessary stopping rule?', code: 'int sumTo(int n) {\n  if (n == 0) return 0;\n  return n + sumTo(n - 1);\n}', options: ['The `if (n == 0)` base case.', 'Calling the function again with n - 1.', 'Using an int return type.', 'Putting the function in a header.'], correct: 0, feedback: 'The base case answers the smallest problem. The recursive call supplies progress toward it.' },
    questions: [
      ['What must every sound recursive solution include?', ['A global variable', 'A base case', 'A pointer', 'A class'], 1, 'Find the rule that stops repeated self-calls.', 'The base case stops recursion; the recursive step must also move toward it.'],
      ['A function declaration primarily tells the compiler…', ['Where the program ends', 'Its name, return type, and parameters', 'The CPU speed', 'The user password'], 1, 'It is the function’s public shape, before its body.', 'A declaration communicates the function interface so calls can be checked before the body is compiled or linked.'],
      ['A function template lets one algorithm…', ['Reuse compatible logic across types', 'Skip all type checking', 'Only use strings', 'Create a GUI'], 0, 'The compiler can instantiate the same pattern for several types.', 'Templates reduce type-specific duplication while retaining compile-time type checking.']
    ]
  },
  {
    id: 'pointers', week: 'Week 3', chapters: 'Ch. 7', title: 'Memory Mission', icon: '04',
    summary: 'Addresses, pointers, dynamic storage, and ownership habits.',
    lesson: 'Pointers expose the relationship between a name and a location in memory. Power comes with responsibility: every resource needs a clear owner and lifetime.',
    skills: ['Distinguish an address from the value at that address.', 'Avoid dangling pointers and leaks.', 'Prefer RAII and standard containers where possible.'],
    teaching: [
      ['Address versus value', 'A pointer stores an address and has a pointer type such as int*. The address-of operator & obtains an address; the dereference operator * follows an address to the pointed-to object. Dereferencing a null or invalid pointer is undefined behavior, so a pointer’s validity must be part of the design contract.'],
      ['Lifetime is the real problem', 'A dangling pointer remains after the object it points to has been destroyed. A leak occurs when dynamically allocated storage loses its last owner. Raw pointers can be useful as non-owning observations, but ownership should be obvious: say who creates, who uses, and who releases each resource.'],
      ['RAII and safe ownership', 'RAII binds cleanup to an object’s lifetime. Prefer local objects, std::vector, std::string, and smart pointers over manually pairing new and delete. Use std::unique_ptr for one owner and std::shared_ptr only when shared ownership is genuinely required; a reference or raw pointer can express non-ownership when its lifetime is guaranteed.']
    ],
    visual: ['Ownership path', 'memory', 'auto sensor = std::make_unique<Sensor>();\nread(*sensor); // RAII owns lifetime'],
    practice: { prompt: 'Which design makes the sensor’s lifetime automatic when the function returns?', code: 'void readSensor() {\n  auto sensor = std::make_unique<Sensor>();\n  read(*sensor);\n}', options: ['A raw pointer allocated with new and never deleted.', 'A local unique_ptr that owns the sensor.', 'A pointer to a local object returned to the caller.', 'A global variable for every sensor.'], correct: 1, feedback: 'unique_ptr owns the allocation and releases it when the local owner leaves scope.' },
    questions: [
      ['What does the * operator do when used to dereference a pointer?', ['Gets the pointed-to value', 'Allocates a class', 'Ends a loop', 'Copies a file'], 0, 'It follows the stored address rather than creating a new object.', 'Dereferencing accesses the object at the pointer’s address; doing so is only valid when the pointer is valid.'],
      ['A dangling pointer points to…', ['A live global', 'Memory that is no longer valid', 'A constant', 'A template'], 1, 'The pointer survived, but what did its address refer to?', 'The pointed-to object’s lifetime ended, so using that pointer is unsafe.'],
      ['Modern C++ generally prefers which ownership tool?', ['Raw new everywhere', 'RAII and smart pointers', 'Global arrays', 'goto'], 1, 'Choose the approach that makes cleanup follow scope.', 'RAII, containers, and smart pointers make ownership and cleanup explicit and automatic.']
    ]
  },
  {
    id: 'collections', week: 'Week 4', chapters: 'Ch. 6', title: 'Data Garden', icon: '05',
    summary: 'Arrays, vectors, indexing, iteration, and choosing collections.',
    lesson: 'Collections give your program a shape for data. Start with the simplest structure that fits, then make iteration and boundaries explicit.',
    skills: ['Compare fixed-size arrays with dynamic vectors.', 'Check indexes and understand zero-based positions.', 'Use range-based loops for readable traversal.'],
    teaching: [
      ['Sequences and indexes', 'C++ arrays and vectors use zero-based indexing: the first element is at position 0 and the last is at size() - 1. Accessing an index outside that range is a logic error and can be undefined behavior for an array or unchecked vector access. Treat a collection’s size as a boundary, not as a valid index.'],
      ['Array or vector?', 'A built-in array has a fixed extent known at its declaration. std::array keeps fixed-size semantics with a standard interface, while std::vector owns a contiguous, dynamically sized sequence and grows as needed. Choose based on whether the number of elements is a fixed invariant or part of runtime input.'],
      ['Iteration and algorithm thinking', 'A range-based for loop is safest when the index is not part of the problem. When an index is required, make its type and bounds clear. Standard algorithms such as std::find and std::sort express intent and reduce hand-written boundary logic; test empty and one-element collections as edge cases.']
    ],
    visual: ['Contiguous data', 'array', 'std::vector<int> scores{90, 84, 77};\nfor (int score : scores) total += score;'],
    practice: { prompt: 'The vector has three elements. Which index is the last valid position?', code: 'std::vector<int> scores{90, 84, 77};\n// scores[ ? ]', options: ['0', '2', '3', 'scores.size()'], correct: 1, feedback: 'The first index is 0, so three elements occupy 0, 1, and 2. size() is 3 but is not itself an index.' },
    questions: [
      ['What is the first valid index of a C++ vector?', ['0', '1', '-1', 'size()'], 0, 'C++ sequence positions start before the first count.', 'C++ sequences are zero-indexed, so the first element is at index 0.'],
      ['Which collection grows dynamically and offers contiguous storage?', ['std::vector', 'bool', 'std::pair', 'std::string_view'], 0, 'Pick the standard sequence container designed for runtime size changes.', 'std::vector owns a contiguous dynamic array and manages its storage as it grows.'],
      ['What should you check before accessing v[i]?', ['That i is within 0..v.size()-1', 'That i is a string', 'That v is global', 'That i is negative'], 0, 'Bounds are about the lower and upper valid positions.', 'Bounds checks prevent invalid access. With unsigned size values, also avoid underflow when handling an empty vector.']
    ]
  },
  {
    id: 'classes', week: 'Week 5', chapters: 'Ch. 9–10', title: 'Class Architect', icon: '06',
    summary: 'Encapsulation, constructors, invariants, and object lifetimes.',
    lesson: 'A class is a boundary around data and the operations that keep it valid. Hide representation details so callers work with a dependable public contract.',
    skills: ['Keep invariants protected behind private data.', 'Use constructors to establish valid state.', 'Give classes focused responsibilities.'],
    teaching: [
      ['Model state with an invariant', 'A class models an object by grouping state and operations. An invariant is a condition that should be true whenever a public operation finishes—for example, an account balance cannot be negative. Private data prevents outside code from changing state without validation.'],
      ['Constructors and special members', 'A constructor establishes the initial valid state, ideally with a member-initializer list. Think about copying, moving, and destruction when a class owns a resource; compiler-generated special members are safe only when the members’ ownership semantics are safe. Keep a class’s public surface meaningful.'],
      ['Cohesion and responsibility', 'Encapsulation is not simply putting fields in a class. It is a promise that callers depend on behavior while the representation can change. Give each class a focused responsibility, expose operations that preserve invariants, and make invalid states difficult to create.']
    ],
    visual: ['Encapsulation boundary', 'class', 'class Account {\n  int cents{};\npublic:\n  void deposit(int amount) { if (amount > 0) cents += amount; }\n};'],
    practice: { prompt: 'Which design best protects the invariant “amount must never be negative”?', code: 'class Thermostat {\n  int temperature{};\npublic:\n  void set(int value);\n};', options: ['Make temperature public and trust every caller.', 'Keep temperature private and validate inside set.', 'Use a global temperature variable.', 'Remove the constructor.'], correct: 1, feedback: 'A private representation plus a validating operation centralizes the invariant.' },
    questions: [
      ['Encapsulation primarily means…', ['Bundling data with controlled operations', 'Making everything global', 'Avoiding constructors', 'Using only integers'], 0, 'The key is control over how state is accessed and changed.', 'Encapsulation protects state behind a public contract and preserves invariants.'],
      ['Which access level hides a data member from outside clients?', ['public', 'private', 'extern', 'inline'], 1, 'Choose the access specifier that limits direct client access.', 'private members are not directly accessible to ordinary outside code.'],
      ['A constructor is called to…', ['Initialize a new object', 'Delete a header', 'Skip compilation', 'Print every loop'], 0, 'It runs as an object begins its lifetime.', 'Constructors establish an object’s initial state and can enforce required setup.']
    ]
  },
  {
    id: 'relationships', week: 'Weeks 6–8', chapters: 'Ch. 11–12', title: 'Connected Systems', icon: '07',
    summary: 'Composition, association, ownership, and modeling relationships.',
    lesson: 'Real systems are networks of objects. Model “has-a” relationships carefully: composition owns a part, while association connects collaborators with a separate lifetime.',
    skills: ['Tell composition from non-owning association.', 'Choose a relationship based on lifetime and responsibility.', 'Draw a simple class collaboration model.'],
    teaching: [
      ['Composition means ownership', 'Composition is a strong whole-part relationship: the whole contains a part whose lifetime is tied to it. A Car containing an Engine by value expresses that the engine is part of the car’s representation. The whole is responsible for constructing and destroying that part.'],
      ['Association means collaboration', 'An association connects objects that work together without one necessarily owning the other. A Course may refer to an Instructor who exists independently. Use a reference, pointer, or identifier only when lifetime and nullability rules are explicit; a non-owning link should never outlive its target.'],
      ['Design from responsibilities', 'Before choosing a relationship, ask who creates the object, who destroys it, whether the part can exist independently, and whether sharing is required. A small class diagram can reveal accidental coupling. Prefer the relationship that makes ownership and change boundaries easiest to explain.']
    ],
    visual: ['Has-a relationship', 'relationship', 'class Car {\n  Engine engine; // composition: Car owns Engine\n};'],
    practice: { prompt: 'A Car should always have its own Engine, and the engine should not outlive the car. Which member expresses that best?', code: 'class Car {\n  Engine engine;\n};', options: ['An Engine data member by value.', 'A raw pointer to a global Engine.', 'A reference to an unrelated temporary.', 'A static Engine shared by every Car.'], correct: 0, feedback: 'A value member gives the Car responsibility for the Engine’s lifetime and makes the relationship visible.' },
    questions: [
      ['Composition best describes…', ['A whole owning the lifetime of a part', 'Two unrelated functions', 'A loop condition', 'A compiler warning'], 0, 'Ask who controls construction and destruction of the part.', 'Composition is a strong whole-part relationship with ownership and coupled lifetime.'],
      ['Association means objects…', ['Collaborate without necessarily owning each other', 'Must be the same type', 'Cannot communicate', 'Are always copied'], 0, 'The objects can work together while retaining separate lifetimes.', 'Association is a looser relationship than composition; ownership is not implied.'],
      ['A relationship diagram helps you reason about…', ['Responsibilities and dependencies', 'Keyboard brightness', 'Compiler version only', 'Random numbers'], 0, 'The model is about structure between objects.', 'Models make ownership, responsibilities, and dependencies visible before implementation grows.']
    ]
  },
  {
    id: 'polymorphism', week: 'Weeks 9–10', chapters: 'Ch. 13–14', title: 'Polymorphism Portal', icon: '08',
    summary: 'Inheritance, virtual dispatch, substitutability, and reuse.',
    lesson: 'Inheritance can express a genuine “is-a” relationship. Polymorphism lets client code call one interface while behavior varies by concrete type.',
    skills: ['Use inheritance to extend a stable abstraction.', 'Override virtual functions intentionally.', 'Respect substitutability and avoid fragile hierarchies.'],
    teaching: [
      ['Inheritance is a contract', 'A derived class inherits an interface and implementation from a base, but inheritance is appropriate only when the derived object satisfies the base’s promises. Reusing code is not enough. Prefer composition when the relationship is really “has-a” or when the base contract would force irrelevant behavior.'],
      ['Virtual dispatch', 'A virtual function lets a call through a base reference or pointer select the derived override at runtime. Mark intended overrides with override so the compiler catches signature mistakes. Client code can then depend on the stable base abstraction while concrete behavior varies.'],
      ['Safe polymorphic lifetimes', 'A polymorphic base should normally have a virtual destructor so deleting a derived object through a base pointer runs the complete destructor chain. Keep base contracts substitutable: derived code should not weaken required behavior or reject valid base inputs.']
    ],
    visual: ['Virtual dispatch', 'polymorphism', 'std::unique_ptr<Shape> s =\n  std::make_unique<Circle>();\ns->draw(); // Circle::draw at runtime'],
    practice: { prompt: 'Why does the call below use the Circle implementation even though the variable is typed as Shape?', code: 'Shape& shape = circle;\nshape.draw();', options: ['draw is virtual and dispatches through the runtime type.', 'References always change the object’s type.', 'The compiler ignores the declared type.', 'Circle is a namespace.'], correct: 0, feedback: 'A virtual function preserves the base interface while selecting the derived override at runtime.' },
    questions: [
      ['Runtime polymorphism in C++ commonly uses…', ['Virtual functions', 'Global constants', 'Preprocessor text only', 'Array indexes'], 0, 'Look for the language feature that defers the implementation choice.', 'Virtual dispatch selects an override based on the runtime object through a base interface.'],
      ['A derived object should be usable where its base is expected when…', ['It honors the base contract', 'It changes every rule', 'It hides all methods', 'It cannot compile'], 0, 'Substitution is about preserving promises, not merely sharing syntax.', 'A derived type should honor the base behavior expected by clients.'],
      ['Why should a polymorphic base often have a virtual destructor?', ['To destroy derived objects safely through a base pointer', 'To speed up loops', 'To prevent constructors', 'To make members public'], 0, 'Destruction through the base must reach the most-derived object.', 'A virtual destructor ensures the correct derived destructor chain runs through a base pointer.']
    ]
  },
  {
    id: 'interfaces', week: 'Week 11', chapters: 'Ch. 8, 15–16', title: 'Interface Lab', icon: '09',
    summary: 'Abstract classes, pure virtual functions, and decoupled contracts.',
    lesson: 'An interface describes what a type can do without dictating how. Pure virtual functions make a class an intentional abstraction and keep clients flexible.',
    skills: ['Design a focused interface.', 'Implement pure virtual functions in derived classes.', 'Program to abstractions instead of concrete details.'],
    teaching: [
      ['A contract without a representation', 'An interface exposes capabilities and rules while hiding implementation details. In C++, an abstract base class can serve as an interface when it declares pure virtual operations. Clients can hold a reference to the contract without knowing which concrete implementation will perform the work.'],
      ['Pure virtual functions', 'A pure virtual declaration uses `= 0`, for example `virtual void draw() = 0;`. A class with an unimplemented pure virtual function is abstract and cannot be instantiated. A derived class becomes concrete only after it implements every required operation with a matching signature.'],
      ['Decoupling and test doubles', 'Programming to an abstraction reduces coupling and makes substitution possible. A production service and a small fake used in a test can both implement the same interface. Keep interfaces cohesive: a client should not be forced to implement methods it does not need.']
    ],
    visual: ['Contract first', 'interface', 'struct Renderer {\n  virtual void draw() = 0;\n  virtual ~Renderer() = default;\n};'],
    practice: { prompt: 'Which definition makes Renderer a concrete implementation of the interface?', code: 'struct TextRenderer : Renderer {\n  void draw() override { /* ... */ }\n};', options: ['Implement the pure virtual draw with override.', 'Copy the interface name into a comment.', 'Make draw private without a body.', 'Instantiate Renderer directly.'], correct: 0, feedback: 'The derived type must implement the required pure virtual operation with a compatible signature.' },
    questions: [
      ['A pure virtual function is written with…', ['= 0', '== 0', 'new', 'nullptr only'], 0, 'It is a special declaration syntax, not a comparison.', 'The `= 0` syntax declares a pure virtual function and contributes to an abstract contract.'],
      ['A class with an unimplemented pure virtual function is…', ['Abstract', 'Always final', 'A namespace', 'A primitive'], 0, 'Can a class with an incomplete contract be constructed?', 'An abstract class cannot be instantiated directly until a concrete derived class completes the contract.'],
      ['Programming to an interface helps reduce…', ['Coupling', 'Readability', 'Testing', 'Reuse'], 0, 'The goal is to make clients less dependent on implementation details.', 'Clients depend on a stable abstraction, so implementations can change or be replaced more easily.']
    ]
  },
  {
    id: 'design', week: 'Weeks 12–13', chapters: 'Ch. 5, 19', title: 'Pattern Workshop', icon: '10',
    summary: 'Templates, generic computation, SOLID, and design tradeoffs.',
    lesson: 'Design is choosing where change should go. Templates remove type duplication; SOLID principles help responsibilities stay small, extensible, and testable.',
    skills: ['Write a generic function with a template.', 'Spot single-responsibility and dependency issues.', 'Explain a design tradeoff instead of chasing one perfect pattern.'],
    teaching: [
      ['Generic computation', 'A template describes an algorithm in terms of operations a type must support. The compiler specializes it for a concrete type and reports an error when a required operation is unavailable. Generic code should still have a clear concept and constraints; “works for anything” is not a useful contract.'],
      ['SOLID as design questions', 'Single Responsibility asks how many reasons a class has to change. Open/Closed asks whether new behavior can be added without rewriting stable code. Liskov Substitution protects base contracts, Interface Segregation favors focused interfaces, and Dependency Inversion makes high-level policy depend on abstractions.'],
      ['Patterns and tradeoffs', 'A design pattern is a named, reusable relationship—not a decoration to add everywhere. First identify the change or dependency that hurts, then choose the simplest design that isolates it. Flexibility can introduce indirection, and a small program may be clearer without a framework-sized abstraction.']
    ],
    visual: ['Dependency direction', 'design', 'template <typename T>\nvoid sortAndShow(std::vector<T>& data);\n// policy depends on a useful abstraction'],
    practice: { prompt: 'A report class both formats invoices and writes files. Which refactoring best applies Single Responsibility?', code: 'InvoiceFormatter formatter;\nFileWriter writer;\nwriter.write(formatter.format(invoice));', options: ['Split formatting and file output into focused collaborators.', 'Add more unrelated methods to Report.', 'Make all fields public.', 'Duplicate the entire class for every file type.'], correct: 0, feedback: 'Each collaborator now has one primary reason to change, and the workflow composes them.' },
    questions: [
      ['A function template lets you…', ['Reuse an algorithm across compatible types', 'Skip all type checking', 'Only use strings', 'Create a GUI'], 0, 'The same source pattern can be instantiated for several types.', 'Templates express generic algorithms while the compiler checks each concrete use.'],
      ['The Single Responsibility Principle says a class should have…', ['One reason to change', 'One variable only', 'No methods', 'One inheritance level'], 0, 'Responsibility is about change pressure, not a count of fields.', 'A focused class has one coherent responsibility and therefore fewer independent reasons to change.'],
      ['Dependency inversion encourages high-level code to depend on…', ['Abstractions', 'Global state', 'Concrete details only', 'Magic numbers'], 0, 'Policy should not be tightly coupled to replaceable implementation details.', 'Abstractions keep high-level policy stable while details can be substituted.']
    ]
  },
  {
    id: 'gui', week: 'Week 15', chapters: 'Ch. 19–20', title: 'Interface Universe', icon: '11',
    summary: 'GUI events, state, feedback, and bringing a complete design to life.',
    lesson: 'A graphical interface is an event-driven system. Separate state, rendering, and input handling so the experience stays understandable as features grow.',
    skills: ['Describe an event-driven program loop.', 'Separate UI state from presentation.', 'Debug a feature by tracing input to state to feedback.'],
    teaching: [
      ['Events and the loop', 'A GUI waits for an event such as a click, key press, timer, or window close. The event loop dispatches it to input handling, which updates application state. Rendering then presents the current state. This differs from a script that runs once from top to bottom.'],
      ['Model, input, and view', 'Keep durable application state separate from drawing code. A button handler should request a state change; a renderer should read state and display it. This separation makes non-visual logic testable and prevents a visual detail from becoming the source of truth for the program.'],
      ['Debugging visible behavior', 'Trace a broken interaction as input → handler → state mutation → rendered feedback. If the click arrives but state does not change, inspect the handler. If state changes but the screen does not, inspect rendering. Inspect one boundary at a time rather than guessing at the whole interface.']
    ],
    visual: ['Event loop', 'event', 'while (window.isOpen()) {\n  Event e = window.nextEvent();\n  update(e);\n  render();\n}'],
    practice: { prompt: 'A button click is received but the label never changes. Which debugging trace is the best first check?', code: 'click → handler → state.text = "Saved" → render(state)', options: ['Check the event-to-handler-to-state-to-render path.', 'Change every color in the stylesheet.', 'Restart without inspecting state.', 'Remove the event loop.'], correct: 0, feedback: 'Tracing each boundary narrows whether input wiring, state mutation, or rendering is responsible.' },
    questions: [
      ['In an event-driven GUI, code usually responds to…', ['Events such as clicks or key presses', 'Only a fixed top-to-bottom script', 'Compiler headers', 'Random memory'], 0, 'The program waits for external actions and system notifications.', 'The event loop dispatches user and system events to application behavior.'],
      ['Separating model and view makes it easier to…', ['Change presentation without rewriting core state', 'Hide all bugs', 'Avoid testing', 'Remove feedback'], 0, 'Keep the data and the way it is displayed independent.', 'Separation of concerns lets presentation change without rewriting the core state model.'],
      ['A useful debugging trace follows…', ['Input → state change → rendered feedback', 'Color → font → logo', 'Header → comment → blank line', 'CPU → disk → keyboard'], 0, 'Follow the path from the user’s action to what they can see.', 'The input/state/render trace identifies which boundary failed in a visible interaction.']
    ]
  }
];

// Cross-language and failure-handling outcomes called out in the development document.
const functionsModule = modules.find(module => module.id === 'functions');
functionsModule.teaching.push(['Exceptions and recovery', 'Use exceptions for failures that prevent a function from completing its normal contract. A throw transfers control to the nearest matching catch; catch by const reference when inspecting an exception object, and catch specific types before broad ones. Handle an error where you can recover or add useful context, and let it propagate when the current layer cannot make a safe decision.']);
functionsModule.skills.push('Use try/catch and propagation to report recoverable failures without hiding them.');
functionsModule.questions.push(['What is the purpose of a catch block?', ['To handle a thrown failure', 'To repeat a loop', 'To allocate every object', 'To hide compiler errors'], 0, 'It runs when a matching exception leaves the protected try block.', 'A catch block handles a matching exception and should report, recover, or add context rather than silently hiding the failure.']);

const freshState = () => ({ completed: [], scores: {}, latest: {}, attempts: {}, read: {}, practice: {}, quiz: {}, overrideMode: false, streak: 0, lastVisit: null });
let state = null;
let activeModule = null;
let quizState = null;

const byId = id => document.getElementById(id);
const moduleFor = index => modules[index];
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    const merged = { ...freshState(), ...stored };
    merged.completed = Array.isArray(merged.completed) ? [...new Set(merged.completed)].filter(id => modules.some(module => module.id === id)) : [];
    for (const key of ['scores', 'latest', 'attempts', 'read', 'practice', 'quiz']) merged[key] = merged[key] && typeof merged[key] === 'object' ? merged[key] : {};
    return merged;
  } catch { return freshState(); }
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* localStorage may be unavailable. */ }
  renderProgress();
  renderModules();
}

function updateStreak() {
  const current = new Date().toISOString().slice(0, 10);
  if (state.lastVisit === current) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  state.streak = state.lastVisit === yesterday.toISOString().slice(0, 10) ? (state.streak || 0) + 1 : 1;
  state.lastVisit = current;
}

function passed(score) { return score > PASS_MARK; }
function isUnlocked(index) { return state.overrideMode || index === 0 || state.completed.includes(moduleFor(index - 1).id); }

function renderProgress() {
  const complete = state.completed.length;
  const percent = Math.round((complete / modules.length) * 100);
  const scores = Object.values(state.scores).filter(score => Number.isFinite(score));
  byId('progressPercent').textContent = `${percent}%`;
  byId('progressBar').style.width = `${percent}%`;
  byId('completedCount').textContent = complete;
  byId('moduleCount').textContent = modules.length;
  byId('streakBadge').textContent = `✦ ${state.streak || 0} day streak`;
  byId('bestAverage').textContent = scores.length ? `${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%` : '—';
  byId('xpValue').textContent = complete * 100;
  byId('modeLabel').textContent = state.overrideMode ? 'Override mode: all quizzes open' : 'Normal mode: score above 70% to unlock';
  byId('overrideToggle').checked = Boolean(state.overrideMode);
}

function renderModules() {
  const grid = byId('moduleGrid');
  grid.innerHTML = modules.map((module, index) => {
    const open = isUnlocked(index);
    const complete = state.completed.includes(module.id);
    const best = state.scores[module.id];
    const latest = state.latest[module.id];
    const attempt = state.attempts[module.id] || 0;
    const status = complete ? '✓ complete' : open ? 'open' : '🔒';
    const scoreText = best === undefined ? '' : ` · best ${best}% · latest ${latest}%`;
    const attemptText = attempt ? ` · ${attempt} attempt${attempt === 1 ? '' : 's'}` : '';
    return `<article class="module-card ${open ? '' : 'locked'}" data-index="${index}" role="article" tabindex="${open ? '0' : '-1'}" aria-disabled="${open ? 'false' : 'true'}" aria-label="${escapeHtml(module.title)}${open ? '' : ' locked'}"><div class="module-number"><span>${escapeHtml(module.week)} · ${escapeHtml(module.chapters)}</span><span>${status}</span></div><div class="module-icon">${module.icon}</div><h3>${escapeHtml(module.title)}</h3><p>${escapeHtml(module.summary)}</p><div class="module-meta">${state.read[module.id] ? 'lesson read' : 'lesson unread'}${scoreText}${attemptText}</div></article>`;
  }).join('');
}

function openModule(index) {
  if (!isUnlocked(index)) { toast('Pass the previous orbit or enable override mode.'); return; }
  activeModule = index;
  const module = moduleFor(index);
  byId('workspaceHeading').textContent = module.title;
  byId('moduleStatus').textContent = state.completed.includes(module.id) ? 'Completed' : state.overrideMode ? 'Override access' : 'Reading required';
  const savedQuiz = state.quiz[module.id];
  quizState = savedQuiz ? { ...savedQuiz, reviewLesson: false } : { question: 0, answers: [], submitted: false, finished: false, reviewLesson: false };
  renderLesson();
  document.querySelector('.workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function visualPanel(module) {
  const visual = module.visual;
  const middle = visual[1] === 'memory' ? 'owner' : visual[1] === 'polymorphism' ? 'virtual call' : visual[1] === 'design' ? 'design' : visual[1];
  return `<aside class="lesson-visual"><div class="visual-label">${escapeHtml(visual[0])}</div><div class="diagram diagram-${escapeHtml(visual[1])}" aria-label="${escapeHtml(visual[0])} diagram"><span class="node">input</span><span class="connector">→</span><span class="node">${escapeHtml(middle)}</span><span class="connector">→</span><span class="node">result</span></div><pre class="code-example"><code>${escapeHtml(visual[2])}</code></pre><p class="visual-caption">Read the code as a model: name the state, the operation, and the guarantee it preserves.</p></aside>`;
}

function practicePanel(module) {
  const practice = module.practice;
  const saved = state.practice[module.id] || {};
  const selected = saved.selected;
  const solved = saved.solved;
  return `<section class="practice-card" aria-labelledby="practiceHeading"><p class="eyebrow">Practical programming lab</p><h4 id="practiceHeading">${escapeHtml(practice.prompt)}</h4><pre class="practice-code"><code>${escapeHtml(practice.code)}</code></pre><div class="practice-options">${practice.options.map((option, index) => `<button type="button" class="practice-option ${selected === index ? 'selected' : ''}" data-practice-answer="${index}">${String.fromCharCode(65 + index)}. ${escapeHtml(option)}</button>`).join('')}</div><button id="practiceCheckButton" class="secondary-button" type="button" ${selected === undefined ? 'disabled' : ''}>Check lab choice</button><div id="practiceResult" class="practice-result ${solved ? 'solved' : ''}" aria-live="polite">${solved ? `<strong>${selected === practice.correct ? 'Nice reasoning.' : 'Try the model again.'}</strong> ${escapeHtml(practice.feedback)}` : 'Use the code and the lesson rule to choose an answer.'}</div></section>`;
}

function saveQuizState(module) {
  if (activeModule === null || !quizState) return;
  state.quiz[module.id] = { question: quizState.question, answers: quizState.answers, submitted: quizState.submitted, finished: quizState.finished };
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* localStorage may be unavailable. */ }
}

function renderLesson() {
  const module = moduleFor(activeModule);
  if (quizState.reviewLesson || !state.read[module.id]) {
    const readingButton = state.read[module.id] ? '<button id="backToQuizButton" class="quiz-button start-quiz" type="button">Back to quiz →</button>' : '<button id="markReadButton" class="quiz-button start-quiz" type="button">I have read this lesson — start quiz →</button>';
    byId('lessonView').className = 'lesson-view';
    byId('lessonView').innerHTML = `<div class="reading-layout"><article class="lesson-intro"><p class="eyebrow">${escapeHtml(module.week)} · ${escapeHtml(module.chapters)} · reading phase</p><h3>${escapeHtml(module.lesson)}</h3>${module.teaching.map(([heading, body]) => `<h4>${escapeHtml(heading)}</h4><p>${escapeHtml(body)}</p>`).join('')}<h4>Learning targets</h4><ul class="concept-list">${module.skills.map(skill => `<li>${escapeHtml(skill)}</li>`).join('')}</ul><div class="read-note"><strong>Required step:</strong> finish this reading and the practical lab before attempting the checkpoint. You can return here at any time.</div>${readingButton}</article><div class="lesson-side">${visualPanel(module)}${practicePanel(module)}</div></div>`;
    attachPracticeHandlers(module);
    const markRead = byId('markReadButton');
    const labSolved = state.practice[module.id]?.solved === true;
    if (markRead) {
      markRead.disabled = !labSolved;
      if (!labSolved) markRead.textContent = 'Complete the practical lab to continue';
      markRead.addEventListener('click', () => {
        if (!state.practice[module.id]?.solved) { toast('Complete the practical lab correctly before starting the quiz.'); return; }
        state.read[module.id] = true; saveState(); quizState.reviewLesson = false; renderLesson();
      });
    }
    const backToQuiz = byId('backToQuizButton');
    if (backToQuiz) backToQuiz.addEventListener('click', () => { quizState.reviewLesson = false; renderQuiz(module); });
    return;
  }
  renderQuiz(module);
}

function attachPracticeHandlers(module) {
  document.querySelectorAll('[data-practice-answer]').forEach(button => button.addEventListener('click', () => {
    const selected = Number(button.dataset.practiceAnswer);
    state.practice[module.id] = { selected, solved: false };
    document.querySelectorAll('[data-practice-answer]').forEach(option => option.classList.toggle('selected', Number(option.dataset.practiceAnswer) === selected));
    byId('practiceCheckButton').disabled = false;
  }));
  const check = byId('practiceCheckButton');
  if (check) check.addEventListener('click', () => {
    const practice = module.practice;
    const selected = state.practice[module.id]?.selected;
    if (selected === undefined) return;
    state.practice[module.id].solved = selected === practice.correct;
    saveState();
    const result = byId('practiceResult');
    result.className = `practice-result ${selected === practice.correct ? 'solved' : 'needs-review'}`;
    result.innerHTML = `<strong>${selected === practice.correct ? 'Nice reasoning.' : 'Try the model again.'}</strong> ${escapeHtml(practice.feedback)}`;
    const markRead = byId('markReadButton');
    if (markRead && selected === practice.correct) { markRead.disabled = false; markRead.textContent = 'I have read this lesson — start quiz →'; }
  });
}

function renderQuiz(module) {
  if (quizState.finished) { renderCompletion(module); return; }
  const question = module.questions[quizState.question];
  const selected = quizState.answers[quizState.question];
  const reviewing = quizState.submitted;
  byId('lessonView').className = 'lesson-view';
  byId('lessonView').innerHTML = `<div class="lesson-layout"><div>${visualPanel(module)}<article class="lesson-intro compact-reading"><p class="eyebrow">Lesson complete</p><h3>Ready to prove it?</h3><p>This short checkpoint checks one idea at a time. Use the hint if you need a nudge, review the lesson when needed, and retake it without limits.</p><button id="reviewLessonButton" class="secondary-button" type="button">Review lesson</button></article></div><article class="quiz-card"><div class="quiz-meta">QUIZ ${quizState.question + 1} OF ${module.questions.length} · PASS MARK ABOVE ${PASS_MARK}%</div><div class="question">${escapeHtml(question[0])}</div><div>${question[1].map((answer, index) => `<button class="answer ${selected === index ? 'selected' : ''} ${reviewing && index === question[2] ? 'correct' : ''} ${reviewing && selected === index && selected !== question[2] ? 'incorrect' : ''}" data-answer="${index}" type="button" ${reviewing ? 'disabled' : ''}>${String.fromCharCode(65 + index)}. ${escapeHtml(answer)}</button>`).join('')}</div><div class="quiz-controls"><button id="hintButton" class="hint-button" type="button">Need a hint?</button>${reviewing ? `<button id="nextQuestionButton" class="quiz-button" type="button">${quizState.question === module.questions.length - 1 ? 'Finish quiz' : 'Next question'}</button>` : '<button id="submitButton" class="quiz-button" type="button" disabled>Check answer</button>'}</div><div id="hint" class="hint" hidden>${escapeHtml(question[3])}</div>${reviewing ? `<div class="result ${selected === question[2] ? 'pass' : 'fail'}" aria-live="polite"><strong>${selected === question[2] ? 'Correct.' : 'Not quite.'}</strong> ${escapeHtml(question[4])}</div>` : ''}</article></div>`;
  document.querySelectorAll('.answer').forEach(button => button.addEventListener('click', () => { quizState.answers[quizState.question] = Number(button.dataset.answer); saveQuizState(module); renderQuiz(module); }));
  byId('hintButton').addEventListener('click', () => { const hint = byId('hint'); hint.hidden = !hint.hidden; });
  byId('reviewLessonButton').addEventListener('click', () => { quizState.reviewLesson = true; renderLesson(); });
  if (reviewing) byId('nextQuestionButton').addEventListener('click', () => { if (quizState.question === module.questions.length - 1) finishQuiz(module); else { quizState.question += 1; quizState.submitted = false; saveQuizState(module); renderQuiz(module); } });
  else { const submit = byId('submitButton'); submit.disabled = selected === undefined; submit.addEventListener('click', checkAnswer); }
}

function checkAnswer() { if (quizState.answers[quizState.question] !== undefined) { quizState.submitted = true; saveQuizState(moduleFor(activeModule)); renderQuiz(moduleFor(activeModule)); } }
function calculateScore(module) { return Math.round((quizState.answers.reduce((total, answer, index) => total + (answer === module.questions[index][2] ? 1 : 0), 0) / module.questions.length) * 100); }

function finishQuiz(module) {
  const score = calculateScore(module);
  state.latest[module.id] = score;
  state.scores[module.id] = Math.max(state.scores[module.id] ?? 0, score);
  state.attempts[module.id] = (state.attempts[module.id] || 0) + 1;
  if (score > PASS_MARK && !state.completed.includes(module.id)) state.completed.push(module.id);
  quizState.finished = true;
  saveQuizState(module);
  saveState();
  renderQuiz(module);
}

function renderCompletion(module) {
  const score = calculateScore(module);
  const didPass = score > PASS_MARK;
  const canContinue = (didPass || state.overrideMode) && activeModule < modules.length - 1;
  byId('lessonView').innerHTML = `<div class="lesson-layout"><div>${visualPanel(module)}</div><article class="quiz-card completion-card"><div class="quiz-meta">QUIZ COMPLETE · ${module.questions.length} QUESTIONS · PASS MARK ABOVE ${PASS_MARK}%</div><h3>${didPass ? 'Orbit cleared!' : 'Keep practicing this orbit.'}</h3><div class="result ${didPass ? 'pass' : 'fail'}" aria-live="polite"><strong>Score: ${score}%</strong><br>${didPass ? 'You scored above 70%, so the next module is unlocked.' : 'You need to score above 70% to advance in normal mode. Review the lesson and retake whenever you are ready.'}${state.overrideMode && !didPass ? '<br>Override mode keeps later lessons open, but does not mark this module complete.' : ''}<br><strong>Latest: ${state.latest[module.id]}% · Best: ${state.scores[module.id]}% · Attempt ${state.attempts[module.id]}</strong></div>${canContinue ? '<button id="nextModuleButton" class="quiz-button next-button" type="button">Continue to next orbit →</button>' : ''}<button id="reviewCompletionButton" class="secondary-button next-button" type="button">Review lesson</button><button id="retryButton" class="quiz-button next-button" type="button">Retake quiz</button></article></div>`;
  byId('retryButton').addEventListener('click', () => { quizState = { question: 0, answers: [], submitted: false, finished: false, reviewLesson: false }; saveQuizState(module); renderQuiz(module); });
  byId('reviewCompletionButton').addEventListener('click', () => { quizState.reviewLesson = true; renderLesson(); });
  const next = byId('nextModuleButton');
  if (next) next.addEventListener('click', () => openModule(activeModule + 1));
}

function resetProgress() {
  if (!window.confirm('Reset all course progress and quiz scores?')) return;
  state = freshState(); activeModule = null; quizState = null;
  byId('workspaceHeading').textContent = 'Ready when you are';
  byId('moduleStatus').textContent = 'Locked path';
  const lesson = byId('lessonView');
  lesson.className = 'lesson-view empty-state';
  lesson.innerHTML = '<div class="empty-icon">✦</div><h3>Select an unlocked module</h3><p>Each orbit has a full concept lesson, a practical lab, and a quiz with unlimited retakes.</p>';
  saveState();
}

function toast(message) {
  const element = byId('toast');
  if (!element) return;
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove('show'), 2600);
}

function init() {
  state = loadState();
  updateStreak();
  saveState();
  byId('resetButton').addEventListener('click', resetProgress);
  byId('overrideToggle').addEventListener('change', event => { state.overrideMode = event.target.checked; saveState(); toast(state.overrideMode ? 'Override mode enabled: all quizzes are open.' : 'Normal gated mode restored.'); });
  const grid = byId('moduleGrid');
  grid.addEventListener('click', event => { const card = event.target.closest('.module-card'); if (card && !card.classList.contains('locked')) openModule(Number(card.dataset.index)); });
  grid.addEventListener('keydown', event => { const card = event.target.closest('.module-card'); if (card && !card.classList.contains('locked') && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openModule(Number(card.dataset.index)); } });
}

init();
