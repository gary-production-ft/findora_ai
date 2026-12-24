import { expect, test } from '@playwright/test';

test.describe('Phase 2 Milestone 3 — Claims and secure handover', () => {
  test('match to claim (including rejected claim) to QR + wrong OTP + confirmed handover', async ({
    page,
  }) => {
    // 1. Login as student claimant (Aarav)
    await page.goto('/login');
    await page.getByRole('button', { name: /Fill demo credentials/i }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/student$/);

    // 2. Submit a rejected claim on match-302
    await page.getByRole('link', { name: /My Matches/i }).click();
    await expect(page).toHaveURL(/\/student\/matches$/);
    await page
      .getByRole('link', { name: /View details/i })
      .nth(1)
      .click();
    await page.getByRole('button', { name: /Submit claim/i }).click();
    await page.getByLabel(/Describe a private mark/i).fill('unknown guess');
    await page.getByLabel(/Which exact seat/i).fill('Not sure');
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /Submit claim/i })
      .click();

    await expect(page).toHaveURL(/\/student\/claims$/);
    await expect(page.getByText('Rejected').first()).toBeVisible();

    // 3. Open scheduled handover hnd-501 as claimant -> read QR token
    await page
      .getByRole('link', { name: /Open handover/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/student\/handover\/hnd-501$/);
    await expect(page.getByText('FND-QR-501-SIG9A2')).toBeVisible();

    // 4. Sign out and sign in as campus moderator to scan/verify QR + test wrong OTP + confirm OTP
    await page.getByRole('button', { name: /Sign out/i }).click();
    await page.getByLabel(/Campus email/i).fill('moderator@campus.edu');
    await page.getByLabel(/Password/i).fill('Password123!');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/student\/handover\/hnd-501$/);

    await page.getByLabel(/Manual verification code fallback/i).fill('FND-QR-501-SIG9A2');
    await page.getByRole('button', { name: /Verify QR code/i }).click();

    await expect(page.getByLabel(/6-digit handover OTP/i)).toBeVisible();
    await page.getByLabel(/6-digit handover OTP/i).fill('000000');
    await page.getByRole('button', { name: /Confirm handover/i }).click();
    await expect(page.getByText(/Incorrect OTP\. 2 attempt\(s\) remaining/i)).toBeVisible();

    await page.getByLabel(/6-digit handover OTP/i).fill('482913');
    await page.getByRole('button', { name: /Confirm handover/i }).click();
    await expect(page.getByRole('heading', { name: 'Handover confirmed' })).toBeVisible();

    await page
      .getByRole('link', { name: /Recovery History/i })
      .last()
      .click();
    await expect(page).toHaveURL(/\/student\/recovery-history$/);
    await expect(page.getByText('Noise-Cancelling Headphones (Charcoal Case)')).toBeVisible();
  });
});
