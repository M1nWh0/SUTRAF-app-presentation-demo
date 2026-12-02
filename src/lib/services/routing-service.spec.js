import { describe, expect, it, vi } from 'vitest';
import { createSeedDataset } from '#lib/data/seed.js';
import {
	buildOsrmRouteUrl,
	buildSchematicRouteFallback,
	buildWaypointsWithShaping,
	fetchOsrmRoute,
	formatOsrmWaypoints,
	parseOsrmRouteResponse
} from './routing-service.js';

describe('OSRM routing service', () => {
	it('formats GeoJSON [lng, lat] waypoints correctly in OSRM URL', () => {
		const url = buildOsrmRouteUrl(
			[
				[3.0556, 36.7689],
				[3.1292, 36.7376]
			],
			{ baseUrl: 'https://osrm.example.org/' }
		);
		expect(url).toBe(
			'https://osrm.example.org/route/v1/driving/3.0556,36.7689;3.1292,36.7376?overview=full&geometries=geojson&steps=false'
		);
	});

	it('rejects malformed or insufficient waypoints', () => {
		expect(() => formatOsrmWaypoints([[3.05, 36.75]])).toThrow();
		expect(() =>
			formatOsrmWaypoints([
				[200, 36.75],
				[3.1, 36.74]
			])
		).toThrow();
	});

	it('parses valid OSRM GeoJSON LineString responses accurately', () => {
		const parsed = parseOsrmRouteResponse({
			code: 'Ok',
			routes: [
				{
					distance: 8420,
					duration: 740,
					geometry: {
						type: 'LineString',
						coordinates: [
							[3.0556, 36.7689],
							[3.0762, 36.7469],
							[3.1292, 36.7376]
						]
					}
				}
			]
		});
		expect(parsed.ok).toBe(true);
		if (parsed.ok) {
			expect(parsed.geometrySource).toBe('osrm');
			expect(parsed.geometry.type).toBe('LineString');
			expect(parsed.geometry.coordinates).toHaveLength(3);
			expect(parsed.distanceKm).toBe(8.42);
			expect(parsed.durationMin).toBe(12);
		}
	});

	it('returns structured failure on invalid or failed OSRM payloads', () => {
		const noRoute = parseOsrmRouteResponse({ code: 'NoRoute', message: 'Impossible route' });
		expect(noRoute.ok).toBe(false);
		expect('code' in noRoute ? noRoute.code : '').toBe('NoRoute');

		const badGeom = parseOsrmRouteResponse({
			code: 'Ok',
			routes: [{ geometry: { type: 'Point', coordinates: [3.05, 36.75] } }]
		});
		expect(badGeom.ok).toBe(false);
		expect('code' in badGeom ? badGeom.code : '').toBe('INVALID_GEOMETRY');
	});

	it('fetches via injected fetchFn and degrades safely on HTTP or network errors', async () => {
		const mockOk = vi.fn(async () => ({
			ok: true,
			status: 200,
			json: async () => ({
				code: 'Ok',
				routes: [
					{
						distance: 1500,
						duration: 180,
						geometry: {
							type: 'LineString',
							coordinates: [
								[6.6122, 36.3666],
								[6.6054, 36.3461]
							]
						}
					}
				]
			})
		}));

		const success = await fetchOsrmRoute(
			[
				[6.6122, 36.3666],
				[6.6054, 36.3461]
			],
			{ fetchFn: /** @type {any} */ (mockOk), baseUrl: 'https://osrm.test' }
		);
		expect(success.ok).toBe(true);
		expect(mockOk).toHaveBeenCalledTimes(1);

		const networkFail = await fetchOsrmRoute(
			[
				[6.6122, 36.3666],
				[6.6054, 36.3461]
			],
			{
				fetchFn: /** @type {any} */ (vi.fn(async () => Promise.reject(new Error('offline'))))
			}
		);
		expect(networkFail.ok).toBe(false);
		expect('code' in networkFail ? networkFail.code : '').toBe('NETWORK_ERROR');
	});

	it('creates schematic fallback cleanly when OSRM is unavailable', () => {
		const fallback = buildSchematicRouteFallback([
			[3.0556, 36.7689],
			[3.1292, 36.7376]
		]);
		expect(fallback.geometrySource).toBe('schematic');
		expect(fallback.geometry.coordinates).toHaveLength(2);
		expect(fallback.distanceKm).toBeGreaterThan(5);
	});

	it('marks selected priority seed routes as osrm and preserves schematic Oran routes accurately', () => {
		const seed = createSeedDataset();
		const osrmUrbanIds = [
			'line-alg-s1',
			'line-alg-s2',
			'line-bez-b1',
			'line-cst-c1',
			'line-bja-b1',
			'line-glm-g1'
		];
		for (const id of osrmUrbanIds) {
			const line = seed.urbanLines.find((l) => l.id === id);
			expect(line?.geometrySource).toBe('osrm');
			expect(line?.geometry.coordinates.length).toBeGreaterThan(50);
		}
		expect(seed.urbanLines.find((l) => l.id === 'line-orn-o1')?.geometrySource).toBe('schematic');

		for (const id of ['ic-alg-bejaia', 'ic-cst-bejaia', 'ic-cst-guelma']) {
			const route = seed.intercityRoutes.find((r) => r.id === id);
			expect(route?.geometrySource).toBe('osrm');
			expect(route?.geometry.coordinates.length).toBeGreaterThan(100);
		}
		expect(seed.intercityRoutes.find((r) => r.id === 'ic-alg-oran')?.geometrySource).toBe(
			'schematic'
		);
	});

	it('inserts intermediate shaping points into nearest corridor segments while keeping stops ordered', () => {
		const waypoints = buildWaypointsWithShaping(
			[
				[3.0, 36.7],
				[4.0, 36.4],
				[5.0, 36.7]
			],
			[[4.5, 36.55]]
		);
		expect(waypoints).toHaveLength(4);
		expect(waypoints[0]).toEqual([3.0, 36.7]);
		expect(waypoints[1]).toEqual([4.0, 36.4]);
		expect(waypoints[2]).toEqual([4.5, 36.55]);
		expect(waypoints[3]).toEqual([5.0, 36.7]);
	});
});
