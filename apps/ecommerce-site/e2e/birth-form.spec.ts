import { expect, test, type Page } from '@playwright/test';

// The create flow has three steps: identity (step 1), birth details (step 2), preview (step 3).
// Step 1 only asks for the first name; the birth date, time and place are on step 2.
//
// In dev, a click can land before Svelte has attached its handlers. The form then submits
// natively and the page reloads, so each attempt starts again from a fresh /create.
async function reachBirthStep(page: Page) {
	await expect(async () => {
		await page.goto('/create', { waitUntil: 'networkidle' });
		await page.getByLabel('First name').fill('Ana');
		await page.getByRole('button', { name: 'Continue to birth details' }).click();
		await expect(page.getByLabel('Birth place (city, country)')).toBeVisible({ timeout: 4000 });
	}).toPass({ timeout: 40_000 });
}

test('a draft survives a reload', async ({ page }) => {
	await expect(async () => {
		await page.goto('/create', { waitUntil: 'networkidle' });
		await page.getByLabel('First name').fill('Ana');
		// Let the save effect run before reloading.
		await expect
			.poll(() => page.evaluate(() => localStorage.getItem('astralbook.birthDraft.v1')), { timeout: 1000 })
			.toContain('Ana');
	}).toPass({ timeout: 15_000 });

	await page.reload();
	await expect(page.getByLabel('First name')).toHaveValue('Ana');
	await expect(page.getByRole('status')).toHaveText('We restored your unfinished draft.');

	await reachBirthStep(page);
	await page.getByLabel('Birth place (city, country)').fill('Lyon, France');
	await expect.poll(() => page.evaluate(() => localStorage.getItem('astralbook.birthDraft.v1'))).toContain('Lyon');

	await page.reload();
	await reachBirthStep(page);
	await expect(page.getByLabel('Birth place (city, country)')).toHaveValue('Lyon, France');
});

test('an unknown birth time disables the time field', async ({ page }) => {
	await reachBirthStep(page);
	const time = page.getByLabel('Birth time', { exact: true });
	await expect(time).toBeEnabled();
	await page.getByLabel("I don't know my birth time").check();
	await expect(time).toBeDisabled();
});

test('a future birth date is rejected', async ({ page }) => {
	test.setTimeout(120_000);
	await expect(async () => {
		await reachBirthStep(page);
		await page.getByLabel('Birth date').fill('2999-01-01');
		await page.getByLabel('Birth place (city, country)').fill('Lyon');
		// Dismiss the city suggestions, as a visitor would, before using the button they cover.
		await page.keyboard.press('Escape');
		await page.getByRole('button', { name: 'Generate the book preview' }).click();
		await expect(page.locator('#birthDate-error')).toBeVisible({ timeout: 4000 });
	}).toPass({ timeout: 60_000 });
	await expect(page.locator('#birthDate-error')).toHaveText('The birth date cannot be in the future.');
});
