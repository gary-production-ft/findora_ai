import { expect, test } from '@playwright/test';

test.describe('Phase 2 Milestone 1 — AI matching and smart search', () => {
  test('report triggers AI matching step, navigates to match detail, and runs smart search with URL filters', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Fill demo credentials/i }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/student$/);

    // Report lost item -> AI processing step -> View ranked matches
    await page.getByRole('link', { name: /I lost something/i }).click();
    await page.getByLabel(/Item title/i).fill('Wireless Earbuds Case');
    await page
      .getByLabel(/Public description/i)
      .fill('Charcoal matte charging case lost near library periodicals.');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: /Submit report/i }).click();

    await expect(page.getByText(/is safely saved\./i)).toBeVisible();
    await expect(page.getByText('Done')).toBeVisible({ timeout: 6000 });
    await page.getByRole('link', { name: /View ranked matches/i }).click();

    await expect(page).toHaveURL(/\/student\/matches$/);
    await expect(page.getByText('Noise-Cancelling Headphones (Charcoal Case)')).toBeVisible();

    await page
      .getByRole('link', { name: /View details/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/student\/matches\/match-301$/);
    await expect(page.getByText(/Why Findora ranked this match/i)).toBeVisible();
    await expect(page.getByText(/green guitar pick/i)).toHaveCount(0);

    // Smart search with URL filter sync
    await page.getByRole('link', { name: /AI Smart Search/i }).click();
    await expect(page).toHaveURL(/\/student\/search$/);
    await page.getByLabel(/Describe what you are looking for/i).fill('calculator');
    await expect(page).toHaveURL(/q=calculator/);
    await expect(page.getByText('TI-84 Graphing Calculator')).toBeVisible();
  });
});
