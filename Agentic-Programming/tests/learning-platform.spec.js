import { test, expect } from '@playwright/test';

const firstModule = 'C++ Launchpad';

async function resetProgress(page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

async function openFirstModule(page) {
  await page.getByRole('article', { name: firstModule }).click();
  await expect(page.getByRole('button', { name: /practical lab/i })).toBeVisible();
}

async function startFirstQuiz(page) {
  await openFirstModule(page);
  await expect(page.locator('.lesson-intro > p')).toHaveCount(4);
  await expect(page.locator('.lesson-visual')).toBeVisible();
  await page.locator('.practice-option').nth(1).click();
  await page.getByRole('button', { name: 'Check lab choice' }).click();
  await page.getByRole('button', { name: /read this lesson/i }).click();
  await expect(page.getByText('QUIZ 1 OF 3')).toBeVisible();
}

async function answerCurrentQuestion(page, answerText) {
  const answer = answerText instanceof RegExp
    ? page.getByRole('button', { name: answerText })
    : page.getByRole('button', { name: answerText, exact: true });
  await answer.click();
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeEnabled();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByRole('button', { name: /Next question|Finish quiz/ })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await resetProgress(page);
});

test('loads the course roadmap with only the first module unlocked', async ({ page }) => {
  await expect(page).toHaveTitle(/Orbit OOP/);
  await expect(page.getByRole('heading', { name: 'Choose your next orbit' })).toBeVisible();
  await expect(page.locator('.module-card')).toHaveCount(11);
  await expect(page.getByRole('article', { name: firstModule })).not.toHaveClass(/locked/);
  await expect(page.locator('.module-card.locked')).toHaveCount(10);
  await expect(page.getByText('0 / 11 modules complete')).toBeVisible();
});

test('requires the lesson reading before enabling quiz work', async ({ page }) => {
  await openFirstModule(page);

  await expect(page.getByText('Required step:')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Check answer' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /practical lab/i })).toBeDisabled();
  await page.locator('.practice-option').nth(1).click();
  await page.getByRole('button', { name: 'Check lab choice' }).click();
  await page.getByRole('button', { name: /read this lesson/i }).click();

  await expect(page.getByText('QUIZ 1 OF 3')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Need a hint?' })).toBeVisible();
});

test('checks answers, gives feedback, and records a passing completion', async ({ page }) => {
  await startFirstQuiz(page);

  await answerCurrentQuestion(page, 'B. A reference parameter');
  await expect(page.getByText('Correct.')).toBeVisible();
  await page.getByRole('button', { name: 'Next question' }).click();

  await answerCurrentQuestion(page, 'B. Compile and read diagnostics');
  await page.getByRole('button', { name: 'Next question' }).click();

  await answerCurrentQuestion(page, 'B. Only in its function/block');
  await page.getByRole('button', { name: 'Finish quiz' }).click();

  await expect(page.getByRole('heading', { name: 'Orbit cleared!' })).toBeVisible();
  await expect(page.getByText('Score: 100%')).toBeVisible();
  await expect(page.getByText('Latest: 100% · Best: 100% · Attempt 1')).toBeVisible();
  await expect(page.getByText('1 / 11 modules complete')).toBeVisible();
  await expect(page.getByRole('article', { name: /Control Room/ })).not.toHaveClass(/locked/);
});

test('reports a failing attempt without unlocking the next module and supports retakes', async ({ page }) => {
  await startFirstQuiz(page);

  for (let question = 0; question < 3; question += 1) {
    await answerCurrentQuestion(page, /^A\./);
    const next = page.getByRole('button', { name: /Next question|Finish quiz/ });
    if (question < 2) await next.click();
    else await next.click();
  }

  await expect(page.getByRole('heading', { name: 'Keep practicing this orbit.' })).toBeVisible();
  await expect(page.getByText('Score: 0%')).toBeVisible();
  await expect(page.getByText('Latest: 0% · Best: 0% · Attempt 1')).toBeVisible();
  await expect(page.getByText('0 / 11 modules complete')).toBeVisible();
  await expect(page.getByRole('article', { name: /Control Room locked/ })).toHaveClass(/locked/);

  await page.getByRole('button', { name: 'Retake quiz' }).click();
  await expect(page.getByText('QUIZ 1 OF 3')).toBeVisible();
});

test('override mode opens every module but preserves the reading gate', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Override mode' }).check();
  await expect(page.getByText('Override mode: all quizzes open')).toBeVisible();
  await expect(page.locator('.module-card.locked')).toHaveCount(0);

  await page.getByRole('article', { name: /Interface Universe/ }).click();
  await expect(page.getByRole('button', { name: /practical lab/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Check answer' })).toHaveCount(0);
});

test('persists progress and reset clears the stored course state', async ({ page }) => {
  await startFirstQuiz(page);
  await page.getByRole('button', { name: 'Need a hint?' }).click();
  await expect(page.locator('#hint')).toBeVisible();
  await page.reload();

  await expect(page.getByRole('article', { name: /C\+\+ Launchpad/ })).toContainText('lesson read');
  await page.getByRole('article', { name: firstModule }).click();
  await expect(page.getByText('QUIZ 1 OF 3')).toBeVisible();

  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await expect(page.getByText('0 / 11 modules complete')).toBeVisible();
  await expect(page.getByText('Select an unlocked module')).toBeVisible();
  await expect(page.locator('.module-card.locked')).toHaveCount(10);
  await expect(page.getByRole('article', { name: firstModule })).toContainText('lesson unread');
});
