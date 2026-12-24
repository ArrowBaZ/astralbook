import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// WCAG 2.2 AA is the bar (E02). Every page is scanned in English and one other language.
const pages = ['/', '/create'];
const languages = ['', '/fr'];

for (const language of languages) {
	for (const path of pages) {
		test(`no WCAG AA violations on ${language}${path || '/'}`, async ({ page }) => {
			await page.goto(`${language}${path}`);
			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
				.analyze();
			expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
		});
	}
}

test('the form reports errors next to the fields and marks them invalid', async ({ page }) => {
	const firstName = page.getByLabel('First name');
	await expect(async () => {
		await page.goto('/create', { waitUntil: 'networkidle' });
		await page.getByRole('button', { name: 'Continue' }).click();
		await expect(firstName).toHaveAttribute('aria-invalid', 'true', { timeout: 4000 });
	}).toPass({ timeout: 40_000 });
	await expect(page.locator('#firstName-error')).toHaveText('Enter a first name.');
	await expect(firstName).toHaveAttribute('aria-describedby', /firstName-error/);
});
