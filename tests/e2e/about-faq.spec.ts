import { test, expect } from '@playwright/test';

// Opens the mobile menu when the hamburger toggle is visible, so the same
// test works on both desktop (inline nav) and mobile (collapsed menu).
async function openMenuIfNeeded(page: import('@playwright/test').Page) {
  const toggle = page.getByRole('button', { name: /toggle menu/i });
  if (await toggle.isVisible()) {
    await toggle.click();
  }
}

test.describe('About & FAQ pages (US3)', () => {
  test('navigates to About from the nav and renders content', async ({ page }) => {
    await page.goto('/');
    await openMenuIfNeeded(page);
    await page.getByRole('banner').getByRole('link', { name: /about/i }).click();
    await page.waitForURL(/\/about$/, { timeout: 20000 });
    await expect(page.getByRole('heading', { name: /home help, made easy/i })).toBeVisible();
    await expect(page.getByText(/what we offer/i)).toBeVisible();
  });

  test('navigates to FAQ from the nav and expands an entry', async ({ page }) => {
    await page.goto('/');
    await openMenuIfNeeded(page);
    await page.getByRole('banner').getByRole('link', { name: /faq/i }).click();
    await page.waitForURL(/\/faq$/, { timeout: 20000 });
    await expect(
      page.getByRole('heading', { name: /frequently asked questions/i }),
    ).toBeVisible();

    const firstQuestion = page.getByRole('button', { name: /how do i book a service/i });
    await expect(firstQuestion).toHaveAttribute('aria-expanded', 'false');
    await firstQuestion.click();
    await expect(firstQuestion).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText(/browse our catalogue/i)).toBeVisible();
  });
});
