import { describe, expect, it } from 'vitest';
import { DEMO_ACCOUNTS, authenticateDemoAccount, getDemoAccountByRole } from './demo-accounts.js';

describe('demo-accounts', () => {
	it('defines the three fixed demo roles', () => {
		expect(DEMO_ACCOUNTS.map((a) => a.role)).toEqual(['passenger', 'driver', 'admin']);
	});

	it('authenticates valid demo credentials case-insensitively on username', () => {
		const account = authenticateDemoAccount(' Passenger ', 'sutraf-demo');
		expect(account?.homePath).toBe('/passenger');
		expect(authenticateDemoAccount('driver', 'wrong')).toBeNull();
		expect(getDemoAccountByRole('admin')?.homePath).toBe('/admin');
	});
});
