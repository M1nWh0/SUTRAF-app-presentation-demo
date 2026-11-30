import { describe, expect, it } from 'vitest';
import { createSeedDataset } from '#lib/data/seed.js';
import {
	canTransitionTripStatus,
	isValidCoordinates,
	validateIntercityRoute,
	validateTransportDataset,
	validateUrbanLine
} from './validation.js';

describe('domain validation', () => {
	it('validates the full seed dataset with zero referential errors', () => {
		const seed = createSeedDataset();
		const result = validateTransportDataset(seed);
		expect(result.errors).toEqual([]);
		expect(result.valid).toBe(true);
	});

	it('checks [longitude, latitude] coordinate bounds', () => {
		expect(isValidCoordinates([3.0588, 36.7538])).toBe(true);
		expect(isValidCoordinates([200, 36])).toBe(false);
		expect(isValidCoordinates([3, -95])).toBe(false);
	});

	it('rejects duplicate stops in an urban line and identical cities in intercity routes', () => {
		const lineErrors = validateUrbanLine({
			id: 'l1',
			cityId: 'c1',
			wilayaId: 'w1',
			code: 'X1',
			nameEn: 'Test',
			status: 'active',
			stopIds: ['s1', 's1'],
			geometry: {
				type: 'LineString',
				coordinates: [
					[3, 36],
					[3.1, 36.1]
				]
			}
		});
		expect(lineErrors.some((e) => e.includes('duplicates'))).toBe(true);

		const icErrors = validateIntercityRoute({
			id: 'ic1',
			originCityId: 'c1',
			destinationCityId: 'c1',
			nameEn: 'Same city',
			stopIds: ['s1', 's2'],
			geometry: {
				type: 'LineString',
				coordinates: [
					[3, 36],
					[3.1, 36.1]
				]
			}
		});
		expect(icErrors.some((e) => e.includes('must be different'))).toBe(true);
	});

	it('enforces valid trip status transitions', () => {
		expect(canTransitionTripStatus('Scheduled', 'Running')).toBe(true);
		expect(canTransitionTripStatus('Running', 'Paused')).toBe(true);
		expect(canTransitionTripStatus('Scheduled', 'Completed')).toBe(false);
		expect(canTransitionTripStatus('Completed', 'Running')).toBe(false);
	});
});
