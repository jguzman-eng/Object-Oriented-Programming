# ECE 2310 Learning Platform

## Purpose
### Project Description

Create an interactive learning platform based on the ECE 2310 Object-Oriented Programming course at Cal Poly Pomona.

The primary purpose of the platform is to provide an independent learning experience comparable in scope and rigor to taking ECE 2310 in person. The secondary purpose is to serve as a supplemental resource for students who wish to review individual course concepts.

The target audience consists of students who have completed the prerequisites for ECE 2310.

The platform should be fun, visually appealing, interactive, and capable of tracking student progress.

The emphasis must be on teaching the material rather than simply assessing the student's existing knowledge. Students should be able to understand and practically apply all concepts outlined in the course's student learning outcomes.

Each module shall include comprehensive instructional material followed by an interactive assessment. Students must score above 70% to progress to the next module. Assessments shall provide optional hints, allow unlimited retakes, and maintain both the student's highest and latest scores.

The modules should consist of multiple slide that cover all the topics about each module in depth. The information should make the reading of the textbook/s unecessary and be no need for any external follow up research. It should consist of various coding practices throughout the lesson. I repeat. The lesson should cover EVERYTHING necessary about the topic without a need for any external learning or use of the textbook. It is better to make the lesson too long than too short. An example is that it should have a similiar amount of material that would be covered in the actual class within the same time frame. Look at the course schdule section for reference. It is rougly a week's time of lesson for each lesson with two class sessions a week, consisting of around 75 minutes each session. The PRIMARY PURPOSE of this software is to teach, not to test. The testing is to reinforce the teaching.

### Examples and References
teacher.dev, Potential inspiration: interactive programming lessons and hands-on learning.
NeetCode, Potential inspiration: structured curriculum, learning roadmaps and programming exercises.
3Blue1Brown, Potential inspiration: visual explanations, animations and developing conceptual intuition.

## Design 
### Inputs and Expected Outputs
Inputs from user should consist of clicking into each module, being able to click the override button, click through the lessons, click on the multiple choice questions' answers, click on the hint button to drop down, click on the submit button after finshing answering the quiz
Outputs

### Constraints
- The educational material must align with the ECE 2310 course description, learning outcomes, and course schedule.
- All assessed concepts must be taught before they are assessed.
- Students must score above 70% on a module assessment to unlock the next module.
- Students must be allowed unlimited assessment attempts.
- Both the highest and latest assessment scores must be maintained.
- Previously completed material must remain accessible.
- An override mode must be available to bypass progression restrictions for testing and review purposes.

### Failure Conditions
- Educational content is factually incorrect.
- Instructional material only summarizes concepts rather than adequately teaching them.
- Students encounter assessment questions on material that has not been taught.
- Students cannot revisit completed lessons.
- Interactive elements fail to perform their intended functions.
- Student progress or assessment scores are lost unexpectedly.
- Module progression restrictions do not operate as intended.

### Course Description
Use the course description to help guide you: This course applies class encapsulation, inheritance, polymorphism, object storage
management, and exception handling. Additionally, it goes over program debugging, software reuse and
object-oriented programming. 

### Student Learning Outcomes
1. Apply C++/C# features including inline functions and reference parameters to create reliable code
and be able to use scope rules to control the visibility of a variable in a program.
2. Transform a recursive definition into a recursion function and be able to express a generic computation
as a single template function that will work with different data types
3. Apply inheritance concepts to increase code reusability and polymorphism for design flexibility and
decoupling between classes
4. Design class(es) that model real world objects given a set of constraints and evaluate design tradeoffs
5. Operate under SOLID principles of Object Oriented Programming
More additional info are the recommended class textbooks use them as your primary sources: 

### Design
Make the theme black and orange. With any symbols/design that are about in the computer science or computer engineering realm. Avoid any designs that might look like another realm of science such as chemistry.

### Recommended Textbooks
P. Deitel and H. Deitel, “C++ How to Program: Late Objects Version,” (7th Edition), Prentice-
Hall/Pearson Education, 2011. ISBN-13: 978-0-13-216541-9

J. Sharp Microsoft Visual C# Step by Step (10th Edition), Microsoft Press, 2022

### Course Schedule
The following tentative course schedule shall guide the organization and sequencing of the learning platform's educational content.

Module 1: Chapter 1, 2 Intro to C++ (Week 1)
Module 2: Chapter 3, 4 Control Flow (Week 2)
Module 3: Chapter 5 Functions (Week 2)
Module 4: Chapter 7 Pointers (Week 3)
Module 5: Chapter 6 Arrays and Vectors (Week 4)
Module 6: Chapter 9, 10 Classes (Week 5)
Module 7: Chapter 11, 12 omposition and Association Class Relationships (Week
6, 8)
Module 8: Chapter 13, 14 Inheritance and Polymorphism (Week 9, 10)
Module 9: Chapter 8, 15, 16 Interfaces or Purely Virtual(Week 11)
Module 10: Chapter 5, 19 Object Oriented Programming Design Patterns, Templates
(Week 12, 13)
Module 11: Chapter 19, 20 Graphical User Interfaces (Week 15)

### Priorities and Expected Behaivior
- Educational Accuracy
- Depth of instruction
- Practical programing experience
- Student engagement and fun
- Functional reliability
- Visual appearance

### Class Design and Relationships
Make a class for the whole curriculum. Curicullum contains the 11 modules. Then create a class for module that includes all the seperate modules and curriculum inherits from those modules. Within that module it should include all the content necessary. Make a class for the lesson that gives information to the module class. There should be multiple lessons. Create an assessments class that has all the assessments. The module should be composed of the lesson and assessment classes. The lesson and assessment should belong to each module. There should be a class for the progress tracker that tracks progress of the latest and highest scores and interacts with the modules and assessments.

## 3 Agents
Seperate some task within 3 seperat3 agents:
The Developer Agent
The Evaluator Agent
The Tester Agent

The main purpose of the developer agent is to well develop the learning platform using the DevelopmentDoc.md and it should output it's progress in a seperate file. Like some sort of log

The main purpose of the evaluator agent is to verify the changes to the code made by the developer agent and make sure they are what the developer desires and follows the purpose in DevelopmentDoc.md

The main purpose of the tester agent is to run the program and evaluate it to ensure ut runs as it is intended based on DevelopmentDoc.md. It needs that the program runs consistently smoothly and make sure there are no edge cases that can break it.

Each agent should have their own log file to show what it is they did.