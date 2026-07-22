import { test, expect } from '@playwright/test';

test.describe('Landing page (US2)', () => {
  test('renders hero and scroll tour, with no walkthrough video', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /done in a few taps/i }),
    ).toBeVisible();

    // The walkthrough video has been removed.
    await expect(page.locator('video')).toHaveCount(0);
    await expect(page.getByTestId('walkthrough-video')).toHaveCount(0);

    // Scroll-driven feature/booking tour is present.
    await expect(page.getByRole('heading', { name: /how it works/i })).toBeVisible();
    await expect(page.getByTestId('feature-tour')).toBeVisible();
  });

  test('primary CTA navigates to the catalog', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /browse services/i }).first().click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(page.locator('[data-testid="service-card"]').first()).toBeVisible();
  });

  test('closing CTA also reaches the catalog', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /explore all services/i }).click();
    await expect(page).toHaveURL(/\/services$/);
  });
});
