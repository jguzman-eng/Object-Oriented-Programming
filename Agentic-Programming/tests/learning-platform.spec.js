const { test, expect } = require('@playwright/test');

// Independent answer key for the measurement lesson. A mis-keyed option must fail grading tests.
const correctIntro = [
  'Link the object containing the matching definition',
  '275 / 100.0',
  'Attempt to extract one more non-whitespace character from the same line stream',
  'Keep the inputs and change the divisor from 2 to 2.0',
  '21 cents',
];
const incorrectIntro = [
  'Set a breakpoint inside minutes',
  '275 % 100',
  'Check whether the integer is positive',
  'Print more trailing zeros',
  '40 cents',
];

const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const heading = (page, name) => page.getByRole('heading', { name, exact: true });
const cards = page => page.locator('#moduleGrid .module-card');
const card = (page, title, locked = false) => page.locator('#moduleGrid').getByRole('article', {
  name: title + (locked ? ' locked' : ''), exact: true,
});
const next = page => button(page, /Next slide/);
const start = page => button(page, 'Start assessment');
const submit = page => button(page, 'Submit assessment');
const fields = page => page.locator('fieldset');
const override = page => page.getByRole('checkbox', { name: 'Override mode' });
const option = (page, index, label) => fields(page).nth(index).getByRole('radio', { name: label, exact: true });
const nav = (page, name) => page.getByRole('navigation').getByRole('link', { name, exact: true });
const completion = (page, count) => expect(page.getByText(count + ' / 11 modules complete', { exact: true })).toBeVisible();

async function course(page) {
  const modules = await page.evaluate(() => window.courseModules);
  expect(modules).toHaveLength(11);
  return modules;
}

async function openModule(page, mod) {
  await card(page, mod.title).getByRole('button').click();
  await expect(heading(page, mod.title)).toBeVisible();
}

async function checkPractice(page, slide) {
  await page.getByLabel('Your answer', { exact: true }).fill(String(slide.drill.answer));
  await button(page, 'Check practice').click();
  await expect(page.locator('#drill-feedback')).toContainText(slide.drill.explanation);
}

async function completeLab(page, lab) {
  const editor = page.getByRole('textbox', { name: 'Your code' });
  await expect(editor).toBeEditable();
  await editor.fill(lab.solution);
  const checks = page.getByRole('checkbox');
  await expect(checks).toHaveCount(lab.checks.length);
  for (const check of await checks.all()) await check.check();
  await button(page, 'Mark lab complete').click();
  await expect(button(page, 'Lab complete')).toBeDisabled();
}

async function workThroughSlide(page, mod, index) {
  const slide = mod.slides[index];
  const advance = index === mod.slides.length - 1 ? start(page) : next(page);
  await expect(heading(page, slide.title)).toBeVisible();
  if (slide.drill || slide.lab) await expect(advance).toBeDisabled();
  if (slide.drill) await checkPractice(page, slide);
  if (slide.lab) await completeLab(page, slide.lab);
  await expect(advance).toBeEnabled();
  await advance.click();
}

async function advanceTo(page, mod, index) {
  for (let i = 0; i < index; i++) await workThroughSlide(page, mod, i);
  await expect(heading(page, mod.slides[index].title)).toBeVisible();
}

async function enterAssessment(page, mod) {
  await openModule(page, mod);
  for (let i = 0; i < mod.slides.length; i++) await workThroughSlide(page, mod, i);
  await expect(fields(page)).toHaveCount(5);
  await expect(submit(page)).toBeDisabled();
}

async function submitIntro(page, correctCount) {
  for (let i = 0; i < 5; i++) {
    const answer = i < correctCount ? correctIntro[i] : incorrectIntro[i];
    await option(page, i, answer).check();
  }
  await expect(submit(page)).toBeEnabled();
  await submit(page).click();
}

async function expectScore(page, latest, best, attempts) {
  await expect(heading(page, latest > 70 ? 'Module passed' : 'Review and try again')).toBeVisible();
  const metrics = page.locator('.results-strip > div');
  await expect(metrics).toHaveText([
    new RegExp('^Latest score\\s*' + latest + '%$'),
    new RegExp('^Highest score\\s*' + best + '%$'),
    new RegExp('^Attempts\\s*' + attempts + '$'),
  ]);
}

async function expectProgressRow(page, title, latest, best, attempts) {
  const row = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: title, exact: true }) });
  await expect(row.getByRole('cell')).toHaveText([latest, best, String(attempts)]);
}

test.beforeEach(async ({ page }) => {
  // Each Playwright test receives a fresh browser context. Reloads retain this student's work.
  await page.goto('/');
  await expect(heading(page, 'Object-oriented programming')).toBeVisible();
});

test('home has 11 named modules and only the first can be opened', async ({ page }) => {
  const modules = await course(page);
  await expect(cards(page)).toHaveCount(11);
  await expect(page.locator('#moduleGrid .module-card.locked')).toHaveCount(10);
  await completion(page, 0);
  for (const [i, mod] of modules.entries()) {
    const control = card(page, mod.title, i !== 0).getByRole('button');
    if (i === 0) await expect(control).toBeEnabled();
    else await expect(control).toBeDisabled();
  }
  await button(page, 'Continue learning').click();
  await expect(heading(page, modules[0].slides[0].title)).toBeVisible();
  // A bookmarked URL to a locked module must respect the same gate as its card.
  await page.goto('/#module/' + modules[1].id);
  await expect(heading(page, 'Object-oriented programming')).toBeVisible();
  await expect(card(page, modules[1].title, true).getByRole('button')).toBeDisabled();
});

test('reading is sequential, rejects incorrect practice and allows previous slides', async ({ page }) => {
  const [mod] = await course(page);
  // Try a direct assessment URL before doing the lesson.
  await page.goto('/#module/' + mod.id + '/quiz');
  await expect(heading(page, mod.slides[0].title)).toBeVisible();
  await expect(fields(page)).toHaveCount(0);
  await expect(button(page, /Previous slide/)).toBeDisabled();
  await expect(button(page, new RegExp(escapeRegex(mod.slides.at(-1).title)))).toBeDisabled();
  const i = mod.slides.findIndex(slide => slide.drill);
  expect(i).toBeGreaterThan(0);
  await advanceTo(page, mod, i);
  await page.getByLabel('Your answer').fill('an incorrect practice response');
  await button(page, 'Check practice').click();
  await expect(page.locator('#drill-feedback')).toContainText(/try again/i);
  await expect(next(page)).toBeDisabled();
  await expect(start(page)).toHaveCount(0);
  await checkPractice(page, mod.slides[i]);
  await button(page, /Previous slide/).click();
  await expect(heading(page, mod.slides[i - 1].title)).toBeVisible();
  await next(page).click();
  await expect(page.getByLabel('Your answer')).toHaveValue(String(mod.slides[i].drill.answer));
  await expect(next(page)).toBeEnabled();
});

function escapeRegex(value) {
  return value.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
}

test('five independent answers, hints and explicit submission produce a verified passing record', async ({ page }) => {
  const [mod, second] = await course(page);
  await enterAssessment(page, mod);
  for (let i = 0; i < 5; i++) {
    const group = fields(page).nth(i);
    const hint = group.locator('details');
    await expect(hint.locator('p')).toBeHidden();
    await hint.locator('summary').getByText('Hint', { exact: true }).or(hint.locator('summary').filter({ hasText: /^Hint$/ })).click();
    await expect(hint.locator('p')).toBeVisible();
    await expect(hint.locator('p')).not.toBeEmpty();
    await expect(submit(page)).toBeDisabled();
    await option(page, i, correctIntro[i]).check();
  }
  await option(page, 0, incorrectIntro[0]).check();
  await expect(option(page, 0, correctIntro[0])).not.toBeChecked();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(5);
  await option(page, 0, correctIntro[0]).check();
  await expect(button(page, 'Retake assessment')).toHaveCount(0);
  await submit(page).click();
  await expectScore(page, 100, 100, 1);
  const reviews = page.locator('.answer-review');
  await expect(reviews).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    await expect(reviews.nth(i)).toContainText('Your answer: ' + correctIntro[i]);
    await expect(reviews.nth(i)).toContainText(/CORRECT/);
    await expect(reviews.nth(i)).toContainText(mod.questions[i].explanation);
  }
  await nav(page, 'Curriculum').click();
  await completion(page, 1);
  await expect(card(page, second.title).getByRole('button')).toBeEnabled();
  await expect(page.locator('#moduleGrid .module-card.locked')).toHaveCount(9);
});

test('a failed submission gives corrective feedback, keeps the successor locked and permits a blank retake', async ({ page }) => {
  const [mod, second] = await course(page);
  await enterAssessment(page, mod);
  await submitIntro(page, 0);
  await expectScore(page, 0, 0, 1);
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.answer-review').nth(i)).toContainText('Correct answer: ' + correctIntro[i]);
  }
  const resultURL = page.url();
  await nav(page, 'Curriculum').click();
  await completion(page, 0);
  await expect(card(page, second.title, true).getByRole('button')).toBeDisabled();
  await page.goto(resultURL);
  await button(page, 'Retake assessment').click();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(submit(page)).toBeDisabled();
});

test('override opens every module, preserves its learning gate and grants no completion credit', async ({ page }) => {
  const modules = await course(page);
  const last = modules.at(-1);
  await override(page).check();
  await expect(cards(page)).toHaveCount(11);
  await expect(page.locator('#moduleGrid .module-card.locked')).toHaveCount(0);
  await expect(cards(page).getByRole('button', { disabled: false })).toHaveCount(11);
  await openModule(page, last);
  await page.goto('/#module/' + last.id + '/quiz');
  await expect(heading(page, last.slides[0].title)).toBeVisible();
  await expect(fields(page)).toHaveCount(0);
  await nav(page, 'Progress').click();
  await completion(page, 0);
  await expectProgressRow(page, last.title, '—', '—', 0);
  await override(page).uncheck();
  await nav(page, 'Curriculum').click();
  await expect(card(page, last.title, true).getByRole('button')).toBeDisabled();
});

test('reset cancellation preserves work and confirmed reset survives reload', async ({ page }) => {
  const [mod] = await course(page);
  await enterAssessment(page, mod);
  await submitIntro(page, 5);
  await expectScore(page, 100, 100, 1);
  await nav(page, 'Progress').click();
  await override(page).check();
  page.once('dialog', dialog => dialog.dismiss());
  await button(page, 'Reset progress').click();
  await expectProgressRow(page, mod.title, '100%', '100%', 1);
  page.once('dialog', dialog => dialog.accept());
  await button(page, 'Reset progress').click();
  await expect(cards(page)).toHaveCount(11);
  await page.reload();
  await completion(page, 0);
  await expect(override(page)).not.toBeChecked();
  await expect(page.locator('#moduleGrid .module-card.locked')).toHaveCount(10);
  await nav(page, 'Progress').click();
  await expectProgressRow(page, mod.title, '—', '—', 0);
  await nav(page, 'Curriculum').click();
  await openModule(page, mod);
  await expect(heading(page, mod.slides[0].title)).toBeVisible();
  await expect(button(page, new RegExp(escapeRegex(mod.slides.at(-1).title)))).toBeDisabled();
});

test('an edited lab and partial checklist resume where the student left them', async ({ page }) => {
  const [mod] = await course(page);
  const index = mod.slides.findIndex(slide => slide.lab);
  expect(index).toBeGreaterThan(0);
  await openModule(page, mod);
  await advanceTo(page, mod, index);
  const lab = mod.slides[index].lab;
  const editor = page.getByRole('textbox', { name: 'Your code' });
  const mark = button(page, 'Mark lab complete');
  const checks = page.locator('.lab-check');
  await expect(editor).toHaveValue(lab.starter);
  await expect(editor).toBeEditable();
  const draft = lab.solution + '\n// Check the zero-length case separately.';
  await editor.fill(draft);
  await expect(mark).toBeDisabled();
  await expect(checks).toHaveCount(lab.checks.length);
  expect(lab.checks.length).toBeGreaterThan(1);
  await checks.first().check();
  await nav(page, 'Curriculum').click();
  await page.reload();
  await openModule(page, mod);
  await expect(heading(page, mod.slides[index].title)).toBeVisible();
  await expect(editor).toHaveValue(draft);
  await expect(checks.first()).toBeChecked();
  await expect(checks.last()).not.toBeChecked();
  await expect(mark).toBeDisabled();
  await expect(next(page)).toBeDisabled();
  for (const check of await checks.all()) await check.check();
  await expect(mark).toBeEnabled();
  await checks.last().uncheck();
  await expect(mark).toBeDisabled();
  await checks.last().check();
  await expect(next(page)).toBeDisabled();
  await mark.click();
  await next(page).click();
  await button(page, /Previous slide/).click();
  await expect(editor).toHaveValue(draft);
  await expect(button(page, 'Lab complete')).toBeDisabled();
});

test('three of five stays locked and four of five unlocks the next module', async ({ page }) => {
  const [mod, second] = await course(page);
  await enterAssessment(page, mod);
  await submitIntro(page, 3);
  await expectScore(page, 60, 60, 1);
  const resultsURL = page.url();
  await nav(page, 'Curriculum').click();
  await completion(page, 0);
  await expect(card(page, second.title, true).getByRole('button')).toBeDisabled();
  await page.goto(resultsURL);
  await button(page, 'Retake assessment').click();
  await submitIntro(page, 4);
  await expectScore(page, 80, 80, 2);
  await nav(page, 'Curriculum').click();
  await completion(page, 1);
  await expect(card(page, second.title).getByRole('button')).toBeEnabled();
});

test('a lower retake persists latest, highest, attempts and completed-lesson review', async ({ page }) => {
  const [mod, second] = await course(page);
  await enterAssessment(page, mod);
  await submitIntro(page, 5);
  await expectScore(page, 100, 100, 1);
  await button(page, 'Retake assessment').click();
  await option(page, 0, correctIntro[0]).check();
  await option(page, 1, incorrectIntro[1]).check();
  await page.reload();
  await expect(option(page, 0, correctIntro[0])).toBeChecked();
  await expect(option(page, 1, incorrectIntro[1])).toBeChecked();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(2);
  await expect(submit(page)).toBeDisabled();
  await submitIntro(page, 1);
  await expectScore(page, 20, 100, 2);
  await page.reload();
  await expectScore(page, 20, 100, 2);
  await button(page, 'Review lesson').click();
  await expect(heading(page, mod.slides[0].title)).toBeVisible();
  await next(page).click();
  await expect(heading(page, mod.slides[1].title)).toBeVisible();
  await nav(page, 'Progress').click();
  await override(page).check();
  await expectProgressRow(page, mod.title, '20%', '100%', 2);
  await override(page).uncheck();
  await nav(page, 'Curriculum').click();
  await completion(page, 1);
  await expect(card(page, second.title).getByRole('button')).toBeEnabled();
  await openModule(page, mod);
  await expect(heading(page, mod.slides[1].title)).toBeVisible();
});

test('a returning student keeps saved scores, unlocked modules and reading position', async ({ page }) => {
  const [intro, control] = await course(page);
  // Snapshot in the format written before the class model was introduced.
  await page.evaluate(() => {
    const record = {
      position: 1, furthest: 1, solved: {}, drafts: {}, checks: {}, labs: {},
      selections: {}, attempts: 2, best: 100, latest: 60, completed: true,
      lastAnswers: null,
    };
    localStorage.setItem('bitwise-ece2310-v1', JSON.stringify({
      override: false, last: 'intro', records: { intro: record },
    }));
  });
  await page.reload();
  await completion(page, 1);
  await expect(card(page, control.title).getByRole('button')).toBeEnabled();
  await nav(page, 'Progress').click();
  await expectProgressRow(page, intro.title, '60%', '100%', 2);
  await nav(page, 'Curriculum').click();
  await openModule(page, intro);
  await expect(heading(page, intro.slides[1].title)).toBeVisible();
});

test('assessment grading requires valid answers and strictly more than 70 percent', async ({ page }) => {
  const results = await page.evaluate(() => {
    const assessment = new Assessment(Array.from({ length: 10 }, () => ({
      options: ['correct', 'incorrect'], correct: 0,
    })));
    const answers = Array(10).fill(1).fill(0, 0, 7);
    const exact = assessment.grade(answers);
    answers[7] = 0;
    const above = assessment.grade(answers);
    answers[9] = 2;
    return { exact, above, invalid: assessment.grade(answers), partial: assessment.grade([0]) };
  });
  expect(results.exact).toMatchObject({ score: 70, passed: false });
  expect(results.above).toMatchObject({ score: 80, passed: true });
  expect(results.invalid).toBeNull();
  expect(results.partial).toBeNull();
});
