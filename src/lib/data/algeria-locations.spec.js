import { describe, expect, it } from 'vitest';
import { ALGERIA_CITIES, ALGERIA_WILAYAS } from './algeria-locations.js';
import { createSeedDataset } from './seed.js';
import { isValidCoordinates, validateTransportDataset } from '#lib/domain/validation.js';

describe('Algerian 69-wilaya location dataset', () => {
	it('contains all 69 wilayas numbered 01 through 69 with unique IDs and bilingual names', () => {
		expect(ALGERIA_WILAYAS).toHaveLength(69);

		const ids = new Set();
		const codes = new Set();
		for (let i = 1; i <= 69; i++) {
			const expectedCode = String(i).padStart(2, '0');
			const wilaya = ALGERIA_WILAYAS.find((w) => w.code === expectedCode);
			expect(wilaya, `Missing wilaya ${expectedCode}`).toBeDefined();
			expect(wilaya?.id).toBe(`wilaya-${expectedCode}`);
			expect(wilaya?.nameEn.trim().length).toBeGreaterThan(1);
			expect(wilaya?.nameAr.trim().length).toBeGreaterThan(1);
			ids.add(wilaya?.id);
			codes.add(wilaya?.code);
		}

		expect(ids.size).toBe(69);
		expect(codes.size).toBe(69);
	});

	it('includes the 11 new 2026 wilayas (59-69) and preserves all existing demo city IDs', () => {
		const codeToName = new Map(ALGERIA_WILAYAS.map((w) => [w.code, w.nameEn]));
		expect(codeToName.get('59')).toBe('Aflou');
		expect(codeToName.get('60')).toBe('Barika');
		expect(codeToName.get('61')).toBe('El Kantara');
		expect(codeToName.get('62')).toBe('Bir El Ater');
		expect(codeToName.get('63')).toBe('El Aricha');
		expect(codeToName.get('64')).toBe('Ksar Chellala');
		expect(codeToName.get('65')).toBe('Aïn Ouessara');
		expect(codeToName.get('66')).toBe('Messaad');
		expect(codeToName.get('67')).toBe('Ksar El Boukhari');
		expect(codeToName.get('68')).toBe('Bou Saâda');
		expect(codeToName.get('69')).toBe('El Abiodh Sidi Cheikh');

		const cityIds = new Set(ALGERIA_CITIES.map((c) => c.id));
		for (const requiredId of [
			'city-algiers-centre',
			'city-bab-ezzouar',
			'city-cheraga',
			'city-oran-centre',
			'city-bir-el-djir',
			'city-constantine-centre',
			'city-ali-mendjeli',
			'city-bejaia-centre',
			'city-akbou',
			'city-bouira',
			'city-chlef',
			'city-setif',
			'city-guelma'
		]) {
			expect(cityIds.has(requiredId), `Missing preserved city ${requiredId}`).toBe(true);
		}
	});

	it('gives every wilaya at least 1 valid city within Algeria geographic bounds', () => {
		const wilayaIds = new Set(ALGERIA_WILAYAS.map((w) => w.id));
		const cityIds = new Set();

		for (const city of ALGERIA_CITIES) {
			expect(cityIds.has(city.id)).toBe(false);
			cityIds.add(city.id);
			expect(wilayaIds.has(city.wilayaId)).toBe(true);
			expect(city.nameEn.trim().length).toBeGreaterThan(1);
			expect(city.nameAr.trim().length).toBeGreaterThan(1);
			expect(isValidCoordinates(city.coordinates)).toBe(true);
			const [lng, lat] = city.coordinates;
			expect(lng, `${city.id} lng`).toBeGreaterThanOrEqual(-9);
			expect(lng, `${city.id} lng`).toBeLessThanOrEqual(12.2);
			expect(lat, `${city.id} lat`).toBeGreaterThanOrEqual(18.8);
			expect(lat, `${city.id} lat`).toBeLessThanOrEqual(37.2);
		}

		for (const wilaya of ALGERIA_WILAYAS) {
			const count = ALGERIA_CITIES.filter((c) => c.wilayaId === wilaya.id).length;
			expect(count, `City count for ${wilaya.code} ${wilaya.nameEn}`).toBeGreaterThanOrEqual(1);
			expect(count, `City count for ${wilaya.code} ${wilaya.nameEn}`).toBeLessThanOrEqual(3);
		}
	});

	it('produces a valid full seed dataset with zero referential errors', () => {
		const seed = createSeedDataset();
		expect(seed.wilayas).toHaveLength(69);
		const result = validateTransportDataset(seed);
		expect(result.errors).toEqual([]);
		expect(result.valid).toBe(true);
	});
});
