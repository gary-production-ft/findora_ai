import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Phase 1 critical flows', () => {
  test('public home has no serious accessibility violations', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Lost something\? Let intelligence find it\./i }),
    ).toBeVisible();

    const results = await new AxeBuilder({ page }).analyze();
    const seriousOrCritical = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test('register, report lost, report found, and view item', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel(/Full name/i).fill('Rohan Kulkarni');
    await page.getByLabel(/Campus email/i).fill('rohan@campus.edu');
    await page.getByLabel(/^Password/i).fill('Password123!');
    await page.getByLabel(/Confirm password/i).fill('Password123!');
    await page.getByRole('button', { name: /Create account/i }).click();

    await expect(page).toHaveURL(/\/student$/);
    await expect(page.getByRole('heading', { name: /Recovery Overview/i })).toBeVisible();

    // Report lost item via dashboard quick action
    await page.getByRole('link', { name: /I lost something/i }).click();
    await expect(page).toHaveURL(/\/student\/report\/lost$/);
    await page.getByLabel(/Item title/i).fill('Blue Water Bottle');
    await page
      .getByLabel(/Public description/i)
      .fill('Insulated stainless steel bottle with black cap.');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: /Submit report/i }).click();

    await expect(page.getByText(/is safely saved\./i)).toBeVisible();
    await page.getByRole('link', { name: /Go to My Reports/i }).click();
    await expect(page).toHaveURL(/\/student\/reports$/);
    await expect(page.getByText('Blue Water Bottle')).toBeVisible();

    // Report found item via reports header link
    await page
      .getByRole('link', { name: /Report Found/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/student\/report\/found$/);
    await page.getByLabel(/Item title/i).fill('Black Leather Wallet');
    await page
      .getByLabel(/Public description/i)
      .fill('Found near Central Library circulation desk.');
    await page.getByLabel(/Private identifying detail/i).fill('Small coffee stain on inner pocket');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: /Submit report/i }).click();

    await expect(page.getByText(/is safely saved\./i)).toBeVisible();
    await page.getByRole('link', { name: /Go to My Reports/i }).click();
    await expect(page).toHaveURL(/\/student\/reports$/);
    await expect(page.getByText('Black Leather Wallet')).toBeVisible();

    // View item details (private note redacted)
    await page.getByRole('link', { name: 'Black Leather Wallet' }).click();
    await expect(page).toHaveURL(/\/student\/items\//);
    await expect(page.getByText(/Privacy protected/i)).toBeVisible();
    await expect(page.getByText(/Small coffee stain/i)).toHaveCount(0);
  });
});
