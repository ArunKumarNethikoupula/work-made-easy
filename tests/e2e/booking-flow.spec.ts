import { test, expect } from '@playwright/test';

test.describe('Booking flow (US1)', () => {
  test('browse, filter, book a service and see confirmation', async ({ page }) => {
    await page.goto('/services');

    // Catalog renders services
    await expect(page.getByRole('heading', { name: /services/i })).toBeVisible();
    await expect(page.locator('[data-testid="service-card"]').first()).toBeVisible();

    // Search filter
    await page.getByPlaceholder(/search services/i).fill('deep');
    await expect(page.locator('[data-testid="service-card"]').first()).toContainText(/deep/i);

    // Open a service detail
    await page.getByRole('link', { name: /Full Home Deep Cleaning/i }).first().click();
    await expect(page.getByRole('heading', { name: /Full Home Deep Cleaning/i })).toBeVisible();

    // Fill booking form
    const future = new Date();
    future.setDate(future.getDate() + 5);
    const dateStr = future.toISOString().slice(0, 10);

    await page.getByLabel(/date/i).fill(dateStr);
    await page.getByLabel(/time slot/i).selectOption({ index: 5 });
    await page.getByLabel(/address/i).fill('12 Maple Street');
    await page.getByLabel(/city/i).fill('Manchester');
    await page.getByLabel(/postcode/i).fill('M1 2AB');
    await page.getByLabel(/name/i).fill('Alex Doe');
    await page.getByLabel(/phone/i).fill('+44 7700 900123');

    await page.getByRole('button', { name: /confirm booking/i }).click();

    // Confirmation
    await expect(page.getByText(/booking confirmed/i)).toBeVisible();
    await expect(
      page.getByTestId('booking-confirmation').getByText(/Full Home Deep Cleaning/i),
    ).toBeVisible();
  });

  test('empty state when no services match', async ({ page }) => {
    await page.goto('/services');
    await page.getByPlaceholder(/search services/i).fill('zzzznomatch');
    await expect(page.getByText(/no services found/i)).toBeVisible();
  });
});
