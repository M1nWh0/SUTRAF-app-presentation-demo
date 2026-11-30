/**
 * Centralized demonstration account configuration.
 *
 * NOTE: These are fixed frontend presentation credentials, NOT real authentication
 * or security controls. They exist solely to demonstrate separate role workspaces.
 */

export const DEMO_ACCOUNTS = [
	{
		id: 'demo-passenger',
		role: 'passenger',
		username: 'passenger',
		password: 'sutraf-demo',
		homePath: '/passenger',
		badgeKey: 'roles.passenger.badge',
		titleKey: 'roles.passenger.title',
		descriptionKey: 'roles.passenger.description'
	},
	{
		id: 'demo-driver',
		role: 'driver',
		username: 'driver',
		password: 'sutraf-demo',
		homePath: '/driver',
		driverId: 'drv-1',
		badgeKey: 'roles.driver.badge',
		titleKey: 'roles.driver.title',
		descriptionKey: 'roles.driver.description'
	},
	{
		id: 'demo-admin',
		role: 'admin',
		username: 'admin',
		password: 'sutraf-demo',
		homePath: '/admin',
		badgeKey: 'roles.admin.badge',
		titleKey: 'roles.admin.title',
		descriptionKey: 'roles.admin.description'
	}
];

/**
 * Validate a demo username and password against the fixed demo accounts.
 * @param {string} username
 * @param {string} password
 * @returns {(typeof DEMO_ACCOUNTS)[number] | null}
 */
export function authenticateDemoAccount(username, password) {
	const normalized = String(username ?? '')
		.trim()
		.toLowerCase();
	const match = DEMO_ACCOUNTS.find(
		(account) => account.username === normalized && account.password === String(password ?? '')
	);
	return match ?? null;
}

/**
 * Lookup a demo account by role name.
 * @param {string} role
 * @returns {(typeof DEMO_ACCOUNTS)[number] | undefined}
 */
export function getDemoAccountByRole(role) {
	return DEMO_ACCOUNTS.find((account) => account.role === role);
}
