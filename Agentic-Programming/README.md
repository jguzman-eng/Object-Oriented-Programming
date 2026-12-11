## Use of ChatGPT During Development

Note: I asked it summarize what I've told it and to give me a summary.I then  copied and pasted it to minimize time wasted on documentation. Anything from here onward is directly from ChatGPT.

## Use of ChatGPT During Development

I used ChatGPT as a consultant to better understand agentic programming, refine my development document, troubleshoot my development environment, and evaluate my project decisions.

The following entries summarize selected interactions with ChatGPT, not my separate conversations with Codex in VS Code. Some prompts have been lightly edited or shortened for readability; the responses are summaries rather than full transcripts.

### 1. Markdown and Development Document Formatting

**Prompt:**

"How do I make some of this text like a heading and then subheading, etc.?"

**Purpose:**

Learn how to organize my `DevelopmentDoc.md` file.

**Summary of ChatGPT's response:**

Explained Markdown headings, subheadings, lists, tables, and the Markdown preview in VS Code. Suggested organizing the document into clearly defined sections.

---

### 2. Prompting and Communicating with Coding Agents

**Prompt:**

"How do you like to be prompted in VS Code with the development doc?"

**Purpose:**

Understand how to communicate project requirements effectively to an AI coding agent.

**Summary of ChatGPT's response:**

Recommended treating `DevelopmentDoc.md` as the main source of project requirements, making specifications measurable, and using prompts that direct agents to implement, evaluate, test, and document their work. Provided sample prompts and a suggested agent workflow.

---

### 3. Understanding the Assignment Guidelines

**Prompt:**

"This is the guideline my professor gave me. How do I modify this for it to be better and is there any YouTube video or videos I can watch?"

**Purpose:**

Better understand the assignment expectations and find relevant learning resources.

**Summary of ChatGPT's response:**

Explained the importance of acting as the human architect, separating agent responsibilities, defining acceptance criteria, and maintaining genuine development iterations.

Suggested an expanded document outline, example class architecture, agent specifications, and videos about specification-driven development, Codex, and UML.

---

### 4. Reviewing My Initial Development Document

**Prompt:**

"This is my starting point."

**Context:**

I provided a screenshot of my original development document.

**Purpose:**

Receive feedback on the requirements I had already written.

**Summary of ChatGPT's response:**

Identified ambiguous requirements and recommended more specific descriptions of:

- Educational content.
- Inputs and expected outputs.
- Constraints and failure conditions.
- Agent responsibilities.
- Application behavior.

Provided example wording for portions of the document and suggested refining it through meaningful iterations.

---

### 5. Academic Integrity and AI Assistance

**Prompt:**

"Is she okay with using prompts copied from you?"

**Purpose:**

Understand whether using AI-generated prompts and suggested wording was appropriate for the assignment.

**Summary of ChatGPT's response:**

Explained that the assignment encourages AI-assisted development but does not explicitly establish whether copying AI-generated development document sections is allowed.

Recommended that I make the design decisions myself, understand the requirements, and confirm any unclear policy with my professor.

---

### 6. Enabling Automated Browser Testing

**Prompt:**

"Full browser testing remained unavailable. Should I somehow give it access?"

**Purpose:**

Enable the Tester Agent to execute the application rather than relying only on static code inspection.

**Summary of ChatGPT's response:**

Recommended installing Node.js, npm, and Playwright to enable automated browser testing.

Guided me through:

- Installing the necessary software.
- Troubleshooting PowerShell execution policy restrictions.
- Using `npm.cmd` and `npx.cmd`.
- Running sample browser tests.
- Verifying the testing environment.

Also explained how to distinguish successful sample tests from actual application tests.

---

### 7. Understanding GitHub Actions

**Prompt:**

"You sure I shouldn't add a GitHub Actions workflow? What is that? Also, for this project she wants me to do GitHub uploads over time."

**Purpose:**

Understand automated testing on GitHub and how it relates to the required development milestones.

**Summary of ChatGPT's response:**

Explained continuous integration and how GitHub Actions can execute tests after changes are pushed.

Clarified that automated testing does not replace regular commits and pushes, and recommended configuring the workflow for the project's subfolder structure.

---

### 8. Improving the Educational Quality of the Platform

**Prompt:**

"I want it to actually teach the full lesson but it only gives a brief summary of the topic."

**Purpose:**

Address the difference between my intended learning platform and the application I was reviewing.

**Summary of ChatGPT's response:**

Identified that the application was closer to a quiz-based review platform than an independent course.

Suggested improving the educational experience through:

- Detailed instructional material.
- Multiple lessons within each module.
- Worked programming examples.
- Visual explanations.
- Practical exercises.
- Separate instructional and assessment sections.

Provided example requirements and a prompt for improving the lesson structure.

---

### 9. Staying Within the Professor's Original Outline

**Prompt:**

"OK, let's focus first on refining her outline before making any additions. I'm not sure she would want me to add anything."

**Purpose:**

Keep the development document aligned with the original assignment instead of unnecessarily expanding its scope.

**Summary of ChatGPT's response:**

Returned to the three main sections specified by my professor:

1. Purpose.
2. Design.
3. Methods of Execution and Validation.

ChatGPT asked me to clarify the intended purpose and target audience rather than deciding them independently.

**My decisions:**

- The primary purpose is to provide an independent course experience.
- The secondary purpose is to serve as a supplemental review resource.
- The intended audience is students who have completed the prerequisites for ECE 2310.

ChatGPT then provided suggested wording reflecting those decisions.

---

### 10. Refining the Remaining Development Document

**Prompt:**

"Here is the other stuff I got. Give me some feedback to improve this."

**Context:**

I provided a screenshot containing constraints, the course description, learning outcomes, recommended textbooks, and the course schedule.

**Purpose:**

Improve the existing specifications while preserving the course's academic scope.

**Summary of ChatGPT's response:**

Recommended separating constraints from failure conditions, preserving the original course description and learning outcomes, clarifying textbook accessibility, and formatting the course schedule into a table.

Provided example wording and emphasized the importance of specific, testable requirements.

---

### How ChatGPT Influenced My Development

ChatGPT helped me understand:

- Context engineering.
- Requirements specification.
- Agent responsibilities.
- Automated browser testing.
- Continuous integration.
- The importance of human oversight.
- The difference between functional correctness and fulfilling the application's intended purpose.

Our conversation also helped me clarify the difference between an independent learning platform and a supplemental review application.

ChatGPT provided feedback, example prompts for Codex, suggested architecture and requirements, and sample wording for portions of my development document.

These were suggestions for me to review, not a record of which changes were ultimately adopted. My intention was to use ChatGPT as a consultant while remaining responsible for the project's design decisions and specifications.

* End of chatGPT. This is me onward

I used it to figure our which AI model to choose to redo the project. Answered with GPT-6.2 Astra on extra high. Then I ran out of tokens so then I asked which model will be able to finish it without running out and it said GPT6.2 Astra but this time on medium. That completed it and it finished the rest of the software. Other things like any additions to the development doc or the seperation of logs within the 3 agents came from me or from advice from the professor.

In this version, I will apply some object oriented programming lessons within the development doc and then have it update the software.
I asked chat to generate an image that follows the way I setup my classes