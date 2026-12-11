'use strict';

class Lesson {
  constructor(slide) {
    Object.assign(this, slide);
  }

  isReady(record, index) {
    return (!this.drill || record.solved[index]) && (!this.lab || record.labs[index]);
  }
}

class Assessment {
  constructor(questions) {
    this.questions = questions;
  }

  hasAllAnswers(selections) {
    return this.questions.every((question, index) => {
      const choice = selections[index];
      return Number.isInteger(choice) && choice >= 0 && choice < question.options.length;
    });
  }

  grade(selections) {
    if (!this.hasAllAnswers(selections)) return null;
    const answers = this.questions.map((question, index) => selections[index]);
    const correct = this.questions.filter((question, index) => answers[index] === question.correct).length;
    const total = this.questions.length;
    return {answers, score: Math.round(correct * 100 / total), passed: correct * 100 > 70 * total};
  }
}

class Module {
  constructor({slides, questions, ...details}) {
    Object.assign(this, details);
    this.lessons = slides.map(slide => new Lesson(slide));
    this.assessment = new Assessment(questions);
  }

  canTakeAssessment(record) {
    return record.furthest === this.lessons.length - 1 &&
      this.lessons.every((lesson, index) => lesson.isReady(record, index));
  }
}

class Curriculum {
  constructor(definitions) {
    this.modules = definitions.map(definition => new Module(definition));
  }

  validationMessage() {
    const syllabus = ['intro', 'control', 'functions', 'pointers', 'arrays', 'classes',
      'relationships', 'inheritance', 'interfaces', 'design', 'gui'];
    const missing = syllabus.filter(id => !this.modules.some(module => module.id === id));
    if (missing.length) return 'Course files are incomplete. Missing modules: ' + missing.join(', ') + '.';
    if (this.modules.length !== syllabus.length || !syllabus.every((id, i) => this.modules[i].id === id)) {
      return 'Course files contain duplicate or out-of-order modules.';
    }
    return '';
  }
}

class ProgressTracker {
  constructor(curriculum) {
    this.curriculum = curriculum;
    this.key = 'bitwise-ece2310-v1';
    this.reset();
    this.restore();
  }

  reset() {
    this.state = {override: false, last: null, records: {}};
  }

  record(module) {
    if (!this.state.records[module.id]) {
      this.state.records[module.id] = {
        position: 0, furthest: 0, solved: {}, drafts: {}, checks: {}, labs: {},
        selections: {}, attempts: 0, best: null, latest: null, completed: false, lastAnswers: null
      };
    }
    return this.state.records[module.id];
  }

  restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.key));
      if (saved?.records && typeof saved.records === 'object') {
        Object.assign(this.state, saved);
        return;
      }
      const legacy = JSON.parse(localStorage.getItem('orbit-oop-progress-v3'));
      if (!legacy) return;
      this.state.override = legacy.overrideMode === true;
      for (const module of this.curriculum.modules) {
        const id = ({arrays: 'collections', inheritance: 'polymorphism'})[module.id] || module.id;
        if (!legacy.attempts?.[id] && !legacy.completed?.includes(id)) continue;
        Object.assign(this.record(module), {
          attempts: legacy.attempts?.[id] || 0, best: legacy.scores?.[id] ?? null,
          latest: legacy.latest?.[id] ?? null, completed: legacy.completed?.includes(id) || false
        });
      }
    } catch { this.reset(); }
  }

  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.state));
      return true;
    } catch { return false; }
  }

  isUnlocked(index) {
    const modules = this.curriculum.modules;
    return this.state.override || index === 0 ||
      this.record(modules[index]).completed || this.record(modules[index - 1]).completed;
  }

  submit(module) {
    const record = this.record(module);
    if (!module.canTakeAssessment(record)) return false;
    const result = module.assessment.grade(record.selections);
    if (!result) return false;
    record.lastAnswers = result.answers;
    record.latest = result.score;
    record.best = Math.max(record.best ?? 0, result.score);
    record.completed = record.completed || result.passed;
    record.attempts++;
    record.selections = {};
    return true;
  }
}
