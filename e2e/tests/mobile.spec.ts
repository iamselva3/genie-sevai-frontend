import { createCustomer, expect, test, useCustomerSession } from './fixtures';

test.describe('phone layout', () => {
  test('keeps the bottom navigation visible on phones', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('banner').getByRole('navigation', { name: 'Primary' });
    await expect(nav).toHaveCount(1);
    for (const label of ['Home', 'Explore', 'Bookings', 'Account']) {
      await expect(nav.getByRole('link', { name: label })).toBeVisible();
    }
    await nav.getByRole('link', { name: 'Explore' }).click();
    await expect(page).toHaveURL(/\/explore$/);
    await expect(nav.getByRole('link', { name: 'Explore' })).toHaveAttribute('aria-current', 'page');
  });

  test('home displays illustrated services three across', async ({page}) => {
    await page.goto('/');
    const tiles = page.getByTestId('category-grid').getByTestId('category-tile');
    await expect(tiles).toHaveCount(10);
    const top = await tiles.evaluateAll(links => links.map(link => link.getBoundingClientRect().top));
    expect(top.filter(y => y === top[0])).toHaveLength(3);
    await tiles.locator('img.directory-art').first().waitFor({state:'attached'});
    await tiles.filter({hasText:'Home Cleaning'}).click();
    await expect(page).toHaveURL(/\/c\/cleaning$/);
  });

  test('no page scrolls sideways', async ({ page, request }) => {
    const customer = await createCustomer(request, 'Phone Tester');
    await useCustomerSession(page, customer.token);
    for (const path of ['/', '/explore', '/c/cleaning', '/c/salon-women', '/cart', '/bookings', '/account', '/help', '/pro', '/terms', '/privacy', '/missing-page']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveTitle(/GenieOne/);
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      // clientWidth, not innerWidth: a too-wide page makes phones zoom out, which grows innerWidth too.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
    }
  });

  test('checkout fits the screen (date chips scroll inside their card)', async ({ page, request }) => {
    const customer = await createCustomer(request, 'Checkout Width');
    await useCustomerSession(page, customer.token);
    await page.goto('/c/cleaning');
    await page.getByRole('button', { name: 'Add Bathroom deep cleaning' }).click();
    await page.goto('/checkout');
    await expect(page.getByTestId('slot-picker')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const card = await page.getByTestId('slot-picker').boundingBox();
    expect(card!.x + card!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  });

  test('cart pill and sticky checkout bar', async ({ page }) => {
    await page.goto('/c/salon-women');
    await expect(page.getByRole('navigation', { name: 'Service groups' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Add Fruit cleanup' }).click();
    await page.getByRole('button', { name: 'Add one more Fruit cleanup' }).click();
    const pill = page.getByTestId('cart-pill');
    await expect(pill).toContainText('2 items · ₹1,198');
    await pill.click();
    const bar = page.getByTestId('mobile-bar');
    await expect(bar).toBeVisible();
    await expect(bar).toContainText('₹1,198');
    await bar.getByRole('button', { name: 'Choose slot' }).click();
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  });

  test('search opens full screen', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Search services' }).click();
    await page.locator('#search-input').fill('fan');
    await expect(page.getByTestId('search-results')).toContainText('Ceiling fan installation');
    await page.getByRole('button', { name: 'Close search' }).click();
    await expect(page.locator('#search-input')).toHaveCount(0);
  });
});
