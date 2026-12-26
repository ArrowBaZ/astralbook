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

test('the day list follows the month and year', async ({ page }) => {
	await reachBirthStep(page);
	const day = page.getByLabel('Day', { exact: true });
	await page.getByLabel('Year', { exact: true }).selectOption('2023');
	await page.getByLabel('Month', { exact: true }).selectOption('2');
	// 28 days in February 2023, plus the empty placeholder option.
	await expect(day.locator('option')).toHaveCount(29);
	await day.selectOption('28');
	await page.getByLabel('Month', { exact: true }).selectOption('4');
	await expect(day.locator('option')).toHaveCount(31);
	await expect(day).toHaveValue('28');
});
