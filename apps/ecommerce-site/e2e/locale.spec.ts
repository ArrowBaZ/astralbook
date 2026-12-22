import { expect, test } from '@playwright/test';
import { openLanguageList } from './helpers';

test.describe('first visit', () => {
	test.use({ locale: 'fr-FR' });

	test('sends a French-speaking visitor from / to /fr', async ({ page }) => {
		await page.goto('/');
		await expect(page).toHaveURL(/\/fr$/);
		await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
	});
});

test.describe('English visitor', () => {
	test.use({ locale: 'en-US' });

	test('stays on / in English', async ({ page }) => {
		await page.goto('/');
		await expect(page).toHaveURL(/\/$/);
		await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	});
});

test('switching language keeps the page, query and fragment, and does not reload', async ({ page }) => {
	await page.goto('/create?ref=abc#form');
	await page.evaluate(() => {
		(window as unknown as { marker: number }).marker = 42;
	});

	await openLanguageList(page);
	await page.getByRole('link', { name: 'Deutsch' }).click();

	await expect(page).toHaveURL(/\/de\/create\?ref=abc#form$/);
	await expect(page.locator('html')).toHaveAttribute('lang', 'de');
	// Same JavaScript context: no full page load happened.
	expect(await page.evaluate(() => (window as unknown as { marker: number }).marker)).toBe(42);
});

test('switching language keeps what the visitor typed', async ({ page }) => {
	await page.goto('/create');
	await page.getByLabel('First name').fill('Ana');

	await openLanguageList(page);
	await page.getByRole('link', { name: 'Français' }).click();

	await expect(page).toHaveURL(/\/fr\/create$/);
	await expect(page.getByLabel('Prénom')).toHaveValue('Ana');
});

test('announces the language change in a polite live region', async ({ page }) => {
	await page.goto('/');
	await openLanguageList(page);
	await page.getByRole('link', { name: 'Italiano' }).click();
	await expect(page.locator('[aria-live="polite"]')).toContainText('Italiano');
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('a language URL renders the page in that language, and every language has a crawlable alternate', async ({ page }) => {
		await page.goto('/de/create');
		await expect(page.locator('html')).toHaveAttribute('lang', 'de');
		await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveCount(1);
		await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
	});
});
