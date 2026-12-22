import { expect, type Page } from '@playwright/test';

// In dev, a page can be visible before Svelte has attached its handlers (the first request
// compiles the route). A click in that window does nothing, so we click again until the UI reacts.
export async function openLanguageList(page: Page) {
	const button = page.getByRole('button', { name: /Language/ });
	const list = page.locator('#language-list');
	await expect(async () => {
		await button.click();
		await expect(list).toBeVisible({ timeout: 1000 });
	}).toPass({ timeout: 15_000 });
	return list;
}
