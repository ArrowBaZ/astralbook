import { expect, test } from '@playwright/test';

test('a draft survives a reload', async ({ page }) => {
	await page.goto('/create');
	await page.getByLabel('First name').fill('Ana');
	await page.getByLabel('Birth place (city, country)').fill('Lyon, France');
	// Let the save effect run before reloading.
	await expect.poll(() => page.evaluate(() => localStorage.getItem('astralbook.birthDraft.v1'))).toContain('Lyon');

	await page.reload();
	await expect(page.getByLabel('First name')).toHaveValue('Ana');
	await expect(page.getByLabel('Birth place (city, country)')).toHaveValue('Lyon, France');
	await expect(page.getByRole('status')).toHaveText('We restored your unfinished draft.');
});

test('an unknown birth time disables the time field', async ({ page }) => {
	await page.goto('/create');
	const time = page.getByLabel('Birth time', { exact: true });
	await expect(time).toBeEnabled();
	await page.getByLabel("I don't know my birth time").check();
	await expect(time).toBeDisabled();
});

test('a future birth date is rejected', async ({ page }) => {
	await page.goto('/create');
	// Retry the whole entry: a value typed before hydration is reset by the bindings.
	await expect(async () => {
		await page.getByLabel('First name').fill('Ana');
		await page.getByLabel('Birth date').fill('2999-01-01');
		await page.getByLabel('Birth place (city, country)').fill('Lyon');
		await page.getByRole('button', { name: 'Continue' }).click();
		await expect(page.locator('#birthDate-error')).toBeVisible({ timeout: 1000 });
	}).toPass({ timeout: 15_000 });
	await expect(page.locator('#birthDate-error')).toHaveText('The birth date cannot be in the future.');
});
