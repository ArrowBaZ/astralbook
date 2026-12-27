import { describe, expect, it } from 'vitest';
import { eventBody } from './analytics.js';

describe('eventBody', () => {
	it('keeps only the fields the table accepts', () => {
		expect(eventBody('create_step', '/create', 'fr', 'abc12345', 1)).toEqual({
			session_id: 'abc12345',
			name: 'create_step',
			route: '/create',
			step: 1,
			locale: 'fr'
		});
	});

	it('sends step as null when the event has none', () => {
		expect(eventBody('cart_add', '/preview', 'en', 'abc12345').step).toBeNull();
	});
});
