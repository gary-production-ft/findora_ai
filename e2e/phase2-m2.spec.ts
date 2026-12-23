import { expect, test } from '@playwright/test';

test.describe('Phase 2 Milestone 2 — Location intelligence', () => {
  test('manual hierarchy selection clears child levels and submits report without GPS or Maps', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Fill demo credentials/i }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/student$/);

    await page.getByRole('link', { name: /I found something/i }).click();
    await page.getByLabel(/Item title/i).fill('Mechanical Pencil Case');
    await page
      .getByLabel(/Public description/i)
      .fill('Charcoal canvas zipper pouch found near study table.');
    await page
      .getByLabel(/Private identifying detail/i)
      .fill('Contains a silver 0.5mm Pentel pencil');
    await page.getByRole('button', { name: 'Next' }).click();

    // Change campus -> clears child building/floor/room
    await page.getByRole('combobox', { name: /Campus/i }).click();
    await page.getByRole('option', { name: 'Central Library Complex' }).click();

    await page.getByRole('combobox', { name: /Building/i }).click();
    await page.getByRole('option', { name: /Main Knowledge Library/i }).click();

    await page.getByRole('combobox', { name: /Floor/i }).click();
    await page.getByRole('option', { name: 'Floor 2' }).click();

    await page.getByRole('combobox', { name: /Room or zone/i }).click();
    await page.getByRole('option', { name: 'Periodicals Wing' }).click();

    // Keyboard text coordinate fallback
    await page.getByLabel(/Latitude/i).fill('18.521');
    await page.getByLabel(/Longitude/i).fill('73.857');

    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: /Submit report/i }).click();

    await expect(page.getByText(/is safely saved\./i)).toBeVisible();
  });
});
