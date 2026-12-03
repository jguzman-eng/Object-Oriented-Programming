# ECE 2310 Learning Platform

## Purpose
Create a learning platform of the ECE 2310 class from CPP. A learning platform that tracks your progress, is fun, and looks neat. Enpahses on the platform being fun. Teach concepts about each module with an interactive quiz at the end, that only allows you to move forward if you get over a 70%. If needed give hints along the way. The quiz should also be able to be repeated an unlimited amount of times with maintaing your highest and latest score. The platform has to give you the same amount of skills, experience, as taking this class in person. It should make it so you can basically finish this platform and colleges should be able to reliably count it towards credits for this class.
Update: This is a learning platform. The material must be taight befor it is quizzed

## Design
Make it similiar to: teacher.dev, Neetcode, and 3b1B.

Use the course description to help guide you: This course applies class encapsulation, inheritance, polymorphism, object storage
management, and exception handling. Additionally, it goes over program debugging, software reuse and
object-oriented programming. 

Additionally use the Objectives and Student Learning Outcomes: 
1. Apply C++/C# features including inline functions and reference parameters to create reliable code
and be able to use scope rules to control the visibility of a variable in a program.
2. Transform a recursive definition into a recursion function and be able to express a generic computation
as a single template function that will work with different data types
3. Apply inheritance concepts to increase code reusability and polymorphism for design flexibility and
decoupling between classes
4. Design class(es) that model real world objects given a set of constraints and evaluate design tradeoffs
5. Operate under SOLID principles of Object Oriented Programming
More additional info are the recommended class textbooks use them as your primary sources: 
P. Deitel and H. Deitel, “C++ How to Program: Late Objects Version,” (7th Edition), Prentice-
Hall/Pearson Education, 2011. ISBN-13: 978-0-13-216541-9
• J. Sharp Microsoft Visual C# Step by Step (10th Edition), Microsoft Press, 2022

Also keep in mind the tentative course schedule:
Chapter 1, 2 u Intro to C++ (Week 1)
Chapter 3, 4 u Control Flow (Week 2)
Chapter 5 u Functions (Week 2)
Chapter 7 u Pointers (Week 3)
Chapter 6 u Arrays and Vectors (Week 4)
Chapter 9, 10 u Classes (Week 5)
Chapter 11, 12 u Composition and Association Class Relationships (Week
6, 8)
Chapter 13, 14 u Inheritance and Polymorphism (Week 9, 10)
Chapter 8, 15, 16 u Interfaces or Purely Virtual(Week 11)
Chapter 5, 19 u Object Oriented Programming Design Patterns, Templates
(Week 12, 13)
Chapter 19, 20 u Graphical User Interfaces (Week 15)

Update: Have the student read a bit, maybe include some immages, or example code if it helps. Also allow for a override function where i can go threw all the quizzes without having to pass them first.

## 3 Agents
Seperate some task within 3 seperat3 agents:
The Developer Agent
The Evaluator Agent
The Tester Agent

The main purpose of the developer agent is to well develop the learning platform using the DevelopmentDoc.md and it should output it's progress in a seperate file. Like some sort of log

The main purpose of the evaluator agent is to verify the changes to the code made by the developer agent and make sure they are what the developer desires and follows the purpose in DevelopmentDoc.md

The main purpose of the tester agent is to run the program and evaluate it to ensure ut runs as it is intended based on DevelopmentDoc.md. It needs that the program runs consistently smoothly and make sure there are no edge cases that can break it.

## Problems that have shown up and need fixing.
Fix these issues
Once the lesson is read it no longer allows you to click on that box.
The check answer button for the quiz no longer does anything.
The amount of information before the quiz is lackluster. You have to go significantly more in depth. The quiz should be a smaller part of it with multiple questions for each topic.

