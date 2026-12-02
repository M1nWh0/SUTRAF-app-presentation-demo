import { createAlgeriaLocations } from '#lib/data/algeria-locations.js';
import { PRECOMPUTED_OSRM_ROUTES } from '#lib/data/precomputed-osrm-routes.js';
import { CURRENT_DATASET_VERSION, createLineString } from '#lib/domain/models.js';
import { measurePolyline } from '#lib/domain/geometry.js';
import {
	computeTripLiveSnapshot,
	DEFAULT_INTERCITY_SPEED_KMH,
	DEFAULT_URBAN_SPEED_KMH,
	seedTimestampsFromProgress
} from '#lib/domain/simulation.js';

/**
 * Resolve seed route geometry from precomputed OSRM output or explicit schematic fallback.
 * @param {string} routeId
 * @param {[number, number][]} fallbackCoords
 */
function resolveRouteGeometry(routeId, fallbackCoords) {
	const precomputed = PRECOMPUTED_OSRM_ROUTES[routeId];
	if (
		precomputed &&
		Array.isArray(precomputed.coordinates) &&
		precomputed.coordinates.length >= 2
	) {
		return {
			geometry: createLineString(precomputed.coordinates),
			geometrySource: /** @type {const} */ ('osrm'),
			osrmMeta: precomputed
		};
	}
	return {
		geometry: createLineString(fallbackCoords),
		geometrySource: /** @type {const} */ ('schematic'),
		osrmMeta: null
	};
}

/**
 * Curated fictional/sample Algerian public-transport demonstration dataset.
 * Routes, schedules, vehicles, drivers, and positions are simulated demo fixtures.
 * Coordinates are [longitude, latitude] in GeoJSON order.
 */

/**
 * @param {number} [nowMs]
 * @returns {import('#lib/domain/models.js').TransportDataset}
 */
export function createSeedDataset(nowMs = Date.now()) {
	const { wilayas, cities } = createAlgeriaLocations();

	/** @type {import('#lib/domain/models.js').Stop[]} */
	const stops = [
		// Algiers Centre Urban Line S1 (Audin <-> Tafourah <-> Hussein Dey <-> El Harrach)
		{
			id: 'stop-alg-audin',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Place Audin',
			nameAr: 'ساحة أودان',
			coordinates: [3.0556, 36.7689],
			kind: 'urban'
		},
		{
			id: 'stop-alg-1mai',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Place 1er Mai',
			nameAr: 'ساحة أول ماي',
			coordinates: [3.0581, 36.7547],
			kind: 'hub'
		},
		{
			id: 'stop-alg-hamma',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Jardin d’Essai Hamma',
			nameAr: 'حديقة التجارب الحامة',
			coordinates: [3.0762, 36.7469],
			kind: 'urban'
		},
		{
			id: 'stop-alg-hussein-dey',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Hussein Dey Station',
			nameAr: 'محطة حسين داي',
			coordinates: [3.1025, 36.7412],
			kind: 'urban'
		},
		{
			id: 'stop-alg-kharrouba',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Kharrouba Terminal',
			nameAr: 'المحطة البرية خروبة',
			coordinates: [3.1292, 36.7376],
			kind: 'hub'
		},
		// Algiers Centre Line S2 (Martyrs Square <-> El Biar <-> Ben Aknoun)
		{
			id: 'stop-alg-martyrs',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Martyrs Square',
			nameAr: 'ساحة الشهداء',
			coordinates: [3.0623, 36.7852],
			kind: 'urban'
		},
		{
			id: 'stop-alg-telemly',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Telemly',
			nameAr: 'تيليملي',
			coordinates: [3.0468, 36.7662],
			kind: 'urban'
		},
		{
			id: 'stop-alg-el-biar',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'El Biar Place',
			nameAr: 'ساحة الأبيار',
			coordinates: [3.0315, 36.7676],
			kind: 'urban'
		},
		{
			id: 'stop-alg-ben-aknoun',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Ben Aknoun Campus',
			nameAr: 'قطب بن عكنون',
			coordinates: [3.0086, 36.7582],
			kind: 'urban'
		},
		// Bab Ezzouar Line B1
		{
			id: 'stop-bez-usthb',
			cityId: 'city-bab-ezzouar',
			wilayaId: 'wilaya-16',
			nameEn: 'USTHB University Gate',
			nameAr: 'بوابة جامعة هواري بومدين',
			coordinates: [3.1825, 36.7145],
			kind: 'urban'
		},
		{
			id: 'stop-bez-centre',
			cityId: 'city-bab-ezzouar',
			wilayaId: 'wilaya-16',
			nameEn: 'Bab Ezzouar Centre',
			nameAr: 'وسط باب الزوار',
			coordinates: [3.1839, 36.7259],
			kind: 'urban'
		},
		{
			id: 'stop-bez-rabia',
			cityId: 'city-bab-ezzouar',
			wilayaId: 'wilaya-16',
			nameEn: 'Rabia Tahar Hub',
			nameAr: 'محور رابعة طاهر',
			coordinates: [3.1965, 36.7294],
			kind: 'urban'
		},
		// Oran Urban Line O1
		{
			id: 'stop-orn-1nov',
			cityId: 'city-oran-centre',
			wilayaId: 'wilaya-31',
			nameEn: 'Place 1er Novembre',
			nameAr: 'ساحة أول نوفمبر',
			coordinates: [-0.6492, 35.7024],
			kind: 'urban'
		},
		{
			id: 'stop-orn-front',
			cityId: 'city-oran-centre',
			wilayaId: 'wilaya-31',
			nameEn: 'Front de Mer',
			nameAr: 'الواجهة البحرية',
			coordinates: [-0.6355, 35.7068],
			kind: 'urban'
		},
		{
			id: 'stop-orn-bahia',
			cityId: 'city-oran-centre',
			wilayaId: 'wilaya-31',
			nameEn: 'El Bahia Terminal',
			nameAr: 'محطة الباهية',
			coordinates: [-0.6132, 35.6941],
			kind: 'hub'
		},
		// Constantine Urban Line C1
		{
			id: 'stop-cst-breche',
			cityId: 'city-constantine-centre',
			wilayaId: 'wilaya-25',
			nameEn: 'Place de la Brèche',
			nameAr: 'ساحة لابريش',
			coordinates: [6.6122, 36.3666],
			kind: 'urban'
		},
		{
			id: 'stop-cst-palma',
			cityId: 'city-constantine-centre',
			wilayaId: 'wilaya-25',
			nameEn: 'Palma Station',
			nameAr: 'محطة بالما',
			coordinates: [6.6054, 36.3461],
			kind: 'hub'
		},
		{
			id: 'stop-cst-zouaghi',
			cityId: 'city-constantine-centre',
			wilayaId: 'wilaya-25',
			nameEn: 'Zouaghi Slimane',
			nameAr: 'زواغي سليمان',
			coordinates: [6.602, 36.3195],
			kind: 'urban'
		},
		// Béjaïa Urban Line BJ1
		{
			id: 'stop-bja-targa',
			cityId: 'city-bejaia-centre',
			wilayaId: 'wilaya-06',
			nameEn: 'Targa Ouzemmour Campus',
			nameAr: 'القطب الجامعي تارقة أوزمور',
			coordinates: [5.0408, 36.7508],
			kind: 'urban'
		},
		{
			id: 'stop-bja-gueydon',
			cityId: 'city-bejaia-centre',
			wilayaId: 'wilaya-06',
			nameEn: 'Place Gueydon Port',
			nameAr: 'ساحة غيدون الميناء',
			coordinates: [5.0836, 36.7525],
			kind: 'urban'
		},
		// Guelma Urban Line G1 & Intercity Stop
		{
			id: 'stop-glm-univ',
			cityId: 'city-guelma',
			wilayaId: 'wilaya-24',
			nameEn: 'Université 8 Mai 1945',
			nameAr: 'جامعة 8 ماي 1945',
			coordinates: [7.4178, 36.4539],
			kind: 'urban'
		},
		{
			id: 'stop-glm-centre',
			cityId: 'city-guelma',
			wilayaId: 'wilaya-24',
			nameEn: 'Place 19 Mars Centre',
			nameAr: 'ساحة 19 مارس',
			coordinates: [7.4264, 36.4621],
			kind: 'urban'
		},
		{
			id: 'stop-glm-gare',
			cityId: 'city-guelma',
			wilayaId: 'wilaya-24',
			nameEn: 'Guelma Gare Routière',
			nameAr: 'المحطة البرية قالمة',
			coordinates: [7.4347, 36.4714],
			kind: 'hub'
		},
		{
			id: 'stop-ic-oued-zenati',
			cityId: 'city-oued-zenati',
			wilayaId: 'wilaya-24',
			nameEn: 'Oued Zenati Junction',
			nameAr: 'محطة وادي الزناتي',
			coordinates: [7.1636, 36.3164],
			kind: 'intercity'
		},
		// Intercity hubs
		{
			id: 'stop-ic-chlef',
			cityId: 'city-chlef',
			wilayaId: 'wilaya-02',
			nameEn: 'Chlef Intercity Station',
			nameAr: 'محطة المسافرين الشلف',
			coordinates: [1.341, 36.1664],
			kind: 'intercity'
		},
		{
			id: 'stop-ic-bouira',
			cityId: 'city-bouira',
			wilayaId: 'wilaya-10',
			nameEn: 'Bouira East Terminal',
			nameAr: 'محطة البويرة الشرقية',
			coordinates: [3.9112, 36.3735],
			kind: 'intercity'
		},
		{
			id: 'stop-ic-akbou',
			cityId: 'city-akbou',
			wilayaId: 'wilaya-06',
			nameEn: 'Akbou Junction',
			nameAr: 'مفترق أقبو',
			coordinates: [4.5382, 36.4589],
			kind: 'intercity'
		},
		{
			id: 'stop-ic-bejaia',
			cityId: 'city-bejaia-centre',
			wilayaId: 'wilaya-06',
			nameEn: 'Béjaïa Gare Routière',
			nameAr: 'المحطة البرية بجاية',
			coordinates: [5.0604, 36.7486],
			kind: 'intercity'
		},
		{
			id: 'stop-ic-setif',
			cityId: 'city-setif',
			wilayaId: 'wilaya-19',
			nameEn: 'Sétif West Station',
			nameAr: 'المحطة الغربية سطيف',
			coordinates: [5.398, 36.1912],
			kind: 'intercity'
		}
	];

	const s1Coords = /** @type {[number, number][]} */ ([
		[3.0556, 36.7689],
		[3.0568, 36.7615],
		[3.0581, 36.7547],
		[3.0675, 36.7501],
		[3.0762, 36.7469],
		[3.089, 36.744],
		[3.1025, 36.7412],
		[3.1165, 36.7392],
		[3.1292, 36.7376]
	]);

	const s2Coords = /** @type {[number, number][]} */ ([
		[3.0623, 36.7852],
		[3.0552, 36.7745],
		[3.0468, 36.7662],
		[3.038, 36.7669],
		[3.0315, 36.7676],
		[3.0202, 36.7634],
		[3.0086, 36.7582]
	]);

	const b1Coords = /** @type {[number, number][]} */ ([
		[3.1825, 36.7145],
		[3.1831, 36.7204],
		[3.1839, 36.7259],
		[3.1904, 36.7278],
		[3.1965, 36.7294]
	]);

	const o1Coords = /** @type {[number, number][]} */ ([
		[-0.6492, 35.7024],
		[-0.642, 35.7052],
		[-0.6355, 35.7068],
		[-0.6241, 35.7005],
		[-0.6132, 35.6941]
	]);

	const c1Coords = /** @type {[number, number][]} */ ([
		[6.6122, 36.3666],
		[6.6088, 36.356],
		[6.6054, 36.3461],
		[6.6035, 36.332],
		[6.602, 36.3195]
	]);

	const bjaB1Fallback = /** @type {[number, number][]} */ ([
		[5.0408, 36.7508],
		[5.0604, 36.7486],
		[5.0836, 36.7525]
	]);

	const glmG1Fallback = /** @type {[number, number][]} */ ([
		[7.4178, 36.4539],
		[7.4264, 36.4621],
		[7.4347, 36.4714]
	]);

	const s1Resolved = resolveRouteGeometry('line-alg-s1', s1Coords);
	const s2Resolved = resolveRouteGeometry('line-alg-s2', s2Coords);
	const b1Resolved = resolveRouteGeometry('line-bez-b1', b1Coords);
	const o1Resolved = resolveRouteGeometry('line-orn-o1', o1Coords);
	const c1Resolved = resolveRouteGeometry('line-cst-c1', c1Coords);
	const bjaB1Resolved = resolveRouteGeometry('line-bja-b1', bjaB1Fallback);
	const glmG1Resolved = resolveRouteGeometry('line-glm-g1', glmG1Fallback);

	/** @type {import('#lib/domain/models.js').UrbanLine[]} */
	const urbanLines = [
		{
			id: 'line-alg-s1',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			code: 'S1',
			nameEn: 'Audin — Kharrouba Express',
			nameAr: 'أودان — خروبة السريع',
			color: '#15803d',
			originLabelEn: 'Place Audin',
			originLabelAr: 'ساحة أودان',
			destinationLabelEn: 'Kharrouba Terminal',
			destinationLabelAr: 'محطة خروبة',
			descriptionEn: 'Sample coastal urban corridor connecting central Algiers to Kharrouba hub.',
			descriptionAr: 'مسار حضري تجريبي يربط وسط الجزائر بمحطة خروبة.',
			stopIds: [
				'stop-alg-audin',
				'stop-alg-1mai',
				'stop-alg-hamma',
				'stop-alg-hussein-dey',
				'stop-alg-kharrouba'
			],
			geometry: s1Resolved.geometry,
			geometrySource: s1Resolved.geometrySource,
			shapingPoints: [],
			status: 'active',
			isSampleDemo: true
		},
		{
			id: 'line-alg-s2',
			cityId: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			code: 'S2',
			nameEn: 'Martyrs — Ben Aknoun Hills',
			nameAr: 'ساحة الشهداء — بن عكنون',
			color: '#0d9488',
			originLabelEn: 'Martyrs Square',
			originLabelAr: 'ساحة الشهداء',
			destinationLabelEn: 'Ben Aknoun Campus',
			destinationLabelAr: 'قطب بن عكنون',
			descriptionEn: 'Sample hillside urban line serving Telemly, El Biar, and university campus.',
			descriptionAr: 'خط حضري تجريبي عبر تيليملي والأبيار نحو القطب الجامعي.',
			stopIds: ['stop-alg-martyrs', 'stop-alg-telemly', 'stop-alg-el-biar', 'stop-alg-ben-aknoun'],
			geometry: s2Resolved.geometry,
			geometrySource: s2Resolved.geometrySource,
			shapingPoints: [],
			status: 'active',
			isSampleDemo: true
		},
		{
			id: 'line-bez-b1',
			cityId: 'city-bab-ezzouar',
			wilayaId: 'wilaya-16',
			code: 'B1',
			nameEn: 'USTHB — Rabia Loop',
			nameAr: 'الجامعة — رابعة طاهر',
			color: '#16a34a',
			originLabelEn: 'USTHB University',
			originLabelAr: 'جامعة هواري بومدين',
			destinationLabelEn: 'Rabia Tahar Hub',
			destinationLabelAr: 'محور رابعة طاهر',
			descriptionEn: 'Sample campus connector across Bab Ezzouar.',
			descriptionAr: 'خط ربط جامعي تجريبي في باب الزوار.',
			stopIds: ['stop-bez-usthb', 'stop-bez-centre', 'stop-bez-rabia'],
			geometry: b1Resolved.geometry,
			geometrySource: b1Resolved.geometrySource,
			shapingPoints: [],
			status: 'active',
			isSampleDemo: true
		},
		{
			id: 'line-orn-o1',
			cityId: 'city-oran-centre',
			wilayaId: 'wilaya-31',
			code: 'O1',
			nameEn: '1er Novembre — El Bahia',
			nameAr: 'أول نوفمبر — الباهية',
			color: '#059669',
			originLabelEn: 'Place 1er Novembre',
			originLabelAr: 'ساحة أول نوفمبر',
			destinationLabelEn: 'El Bahia Terminal',
			destinationLabelAr: 'محطة الباهية',
			descriptionEn: 'Sample waterfront urban corridor in central Oran.',
			descriptionAr: 'خط ساحلي تجريبي في وسط وهران.',
			stopIds: ['stop-orn-1nov', 'stop-orn-front', 'stop-orn-bahia'],
			geometry: o1Resolved.geometry,
			geometrySource: o1Resolved.geometrySource,
			shapingPoints: [
				[-0.642, 35.7052],
				[-0.6241, 35.7005]
			],
			status: 'active',
			isSampleDemo: true
		},
		{
			id: 'line-cst-c1',
			cityId: 'city-constantine-centre',
			wilayaId: 'wilaya-25',
			code: 'C1',
			nameEn: 'La Brèche — Zouaghi',
			nameAr: 'لابريش — زواغي',
			color: '#15803d',
			originLabelEn: 'Place de la Brèche',
			originLabelAr: 'ساحة لابريش',
			destinationLabelEn: 'Zouaghi Slimane',
			destinationLabelAr: 'زواغي سليمان',
			descriptionEn: 'Sample central Constantine ridge connector.',
			descriptionAr: 'خط تجريبي يربط وسط قسنطينة بزواغي سليمان.',
			stopIds: ['stop-cst-breche', 'stop-cst-palma', 'stop-cst-zouaghi'],
			geometry: c1Resolved.geometry,
			geometrySource: c1Resolved.geometrySource,
			shapingPoints: [],
			status: 'limited',
			isSampleDemo: true
		},
		{
			id: 'line-bja-b1',
			cityId: 'city-bejaia-centre',
			wilayaId: 'wilaya-06',
			code: 'BJ1',
			nameEn: 'Targa Ouzemmour — Place Gueydon',
			nameAr: 'تارقة أوزمور — ساحة غيدون',
			color: '#0284c7',
			originLabelEn: 'Targa Ouzemmour Campus',
			originLabelAr: 'تارقة أوزمور',
			destinationLabelEn: 'Place Gueydon Port',
			destinationLabelAr: 'ساحة غيدون',
			descriptionEn: 'Sample Béjaïa urban corridor linking campus, station, and harbor.',
			descriptionAr: 'خط حضري تجريبي يربط القطب الجامعي والمحطة البرية بميناء بجاية.',
			stopIds: ['stop-bja-targa', 'stop-ic-bejaia', 'stop-bja-gueydon'],
			geometry: bjaB1Resolved.geometry,
			geometrySource: bjaB1Resolved.geometrySource,
			shapingPoints: [],
			status: 'active',
			isSampleDemo: true
		},
		{
			id: 'line-glm-g1',
			cityId: 'city-guelma',
			wilayaId: 'wilaya-24',
			code: 'G1',
			nameEn: 'Université — Gare Routière Guelma',
			nameAr: 'الجامعة — المحطة البرية قالمة',
			color: '#0d9488',
			originLabelEn: 'Université 8 Mai 1945',
			originLabelAr: 'جامعة 8 ماي 1945',
			destinationLabelEn: 'Guelma Gare Routière',
			destinationLabelAr: 'المحطة البرية قالمة',
			descriptionEn: 'Sample Guelma urban line linking university, city centre, and bus station.',
			descriptionAr: 'خط حضري تجريبي يربط الجامعة ووسط مدينة قالمة بالمحطة البرية.',
			stopIds: ['stop-glm-univ', 'stop-glm-centre', 'stop-glm-gare'],
			geometry: glmG1Resolved.geometry,
			geometrySource: glmG1Resolved.geometrySource,
			shapingPoints: [],
			status: 'active',
			isSampleDemo: true
		}
	];

	const icAlgBejaiaCoords = /** @type {[number, number][]} */ ([
		[3.1292, 36.7376],
		[3.52, 36.56],
		[3.9112, 36.3735],
		[4.24, 36.41],
		[4.5382, 36.4589],
		[4.82, 36.61],
		[5.0604, 36.7486]
	]);

	const icAlgOranCoords = /** @type {[number, number][]} */ ([
		[3.1292, 36.7376],
		[2.32, 36.41],
		[1.341, 36.1664],
		[0.45, 35.92],
		[-0.6132, 35.6941]
	]);

	const icCstBejaiaCoords = /** @type {[number, number][]} */ ([
		[6.6054, 36.3461],
		[5.95, 36.26],
		[5.398, 36.1912],
		[5.18, 36.48],
		[5.0604, 36.7486]
	]);

	const icCstGuelmaFallback = /** @type {[number, number][]} */ ([
		[6.6054, 36.3461],
		[7.1636, 36.3164],
		[7.4347, 36.4714]
	]);

	const icAlgBejResolved = resolveRouteGeometry('ic-alg-bejaia', icAlgBejaiaCoords);
	const icAlgOrnResolved = resolveRouteGeometry('ic-alg-oran', icAlgOranCoords);
	const icCstBejResolved = resolveRouteGeometry('ic-cst-bejaia', icCstBejaiaCoords);
	const icCstGlmResolved = resolveRouteGeometry('ic-cst-guelma', icCstGuelmaFallback);

	/** @type {import('#lib/domain/models.js').IntercityRoute[]} */
	const intercityRoutes = [
		{
			id: 'ic-alg-bejaia',
			originCityId: 'city-algiers-centre',
			destinationCityId: 'city-bejaia-centre',
			stopIds: ['stop-alg-kharrouba', 'stop-ic-bouira', 'stop-ic-akbou', 'stop-ic-bejaia'],
			geometry: icAlgBejResolved.geometry,
			geometrySource: icAlgBejResolved.geometrySource,
			shapingPoints: [],
			nameEn: 'Algiers → Béjaïa (Soummam Corridor)',
			nameAr: 'الجزائر ← بجاية (ممر الصومام)',
			distanceKm: icAlgBejResolved.osrmMeta?.distanceKm ?? 230,
			estimatedDurationMin: icAlgBejResolved.osrmMeta?.estimatedDurationMin ?? 210,
			isSampleDemo: true
		},
		{
			id: 'ic-alg-oran',
			originCityId: 'city-algiers-centre',
			destinationCityId: 'city-oran-centre',
			stopIds: ['stop-alg-kharrouba', 'stop-ic-chlef', 'stop-orn-bahia'],
			geometry: icAlgOrnResolved.geometry,
			geometrySource: icAlgOrnResolved.geometrySource,
			shapingPoints: [
				[2.32, 36.41],
				[0.45, 35.92]
			],
			nameEn: 'Algiers → Oran (East-West Express)',
			nameAr: 'الجزائر ← وهران (السريع شرق-غرب)',
			distanceKm: 415,
			estimatedDurationMin: 315,
			isSampleDemo: true
		},
		{
			id: 'ic-cst-bejaia',
			originCityId: 'city-constantine-centre',
			destinationCityId: 'city-bejaia-centre',
			stopIds: ['stop-cst-palma', 'stop-ic-setif', 'stop-ic-bejaia'],
			geometry: icCstBejResolved.geometry,
			geometrySource: icCstBejResolved.geometrySource,
			shapingPoints: [],
			nameEn: 'Constantine → Béjaïa (Highlands Link)',
			nameAr: 'قسنطينة ← بجاية (رابط الهضاب)',
			distanceKm: icCstBejResolved.osrmMeta?.distanceKm ?? 220,
			estimatedDurationMin: icCstBejResolved.osrmMeta?.estimatedDurationMin ?? 225,
			isSampleDemo: true
		},
		{
			id: 'ic-cst-guelma',
			originCityId: 'city-constantine-centre',
			destinationCityId: 'city-guelma',
			stopIds: ['stop-cst-palma', 'stop-ic-oued-zenati', 'stop-glm-gare'],
			geometry: icCstGlmResolved.geometry,
			geometrySource: icCstGlmResolved.geometrySource,
			shapingPoints: [],
			nameEn: 'Constantine → Guelma (Seybouse Link)',
			nameAr: 'قسنطينة ← قالمة (محور سيبوس)',
			distanceKm: icCstGlmResolved.osrmMeta?.distanceKm ?? 106,
			estimatedDurationMin: icCstGlmResolved.osrmMeta?.estimatedDurationMin ?? 96,
			isSampleDemo: true
		}
	];

	/** @type {import('#lib/domain/models.js').Bus[]} */
	const buses = [
		{
			id: 'bus-101',
			label: 'STF-101 (16)',
			model: 'SNVI Safir City 12m',
			capacity: 42,
			status: 'active',
			notes: 'Assigned to Algiers S1 demonstration corridor'
		},
		{
			id: 'bus-102',
			label: 'STF-102 (16)',
			model: 'Mercedes-Benz Conecto Demo',
			capacity: 38,
			status: 'active',
			notes: 'Second bus on Algiers S1 corridor'
		},
		{
			id: 'bus-104',
			label: 'STF-104 (16)',
			model: 'SNVI Low-Floor Demo',
			capacity: 36,
			status: 'active',
			notes: 'Algiers S2 hills route'
		},
		{
			id: 'bus-201',
			label: 'STF-201 (31)',
			model: 'Yutong Urban Demo',
			capacity: 40,
			status: 'active',
			notes: 'Oran O1 demonstration fleet'
		},
		{
			id: 'bus-202',
			label: 'STF-202 (06)',
			model: 'SNVI Urban Béjaïa Demo',
			capacity: 40,
			status: 'active',
			notes: 'Béjaïa BJ1 demonstration fleet'
		},
		{
			id: 'bus-203',
			label: 'STF-203 (24)',
			model: 'Yutong Guelma Demo',
			capacity: 38,
			status: 'active',
			notes: 'Guelma G1 demonstration fleet'
		},
		{
			id: 'bus-204',
			label: 'STF-204 (25)',
			model: 'SNVI Constantine Demo',
			capacity: 40,
			status: 'active',
			notes: 'Constantine C1 demonstration fleet'
		},
		{
			id: 'bus-301',
			label: 'STF-301 (IC)',
			model: 'Yutong ZK6122 Coach',
			capacity: 48,
			status: 'active',
			notes: 'Intercity demonstration coach'
		},
		{
			id: 'bus-302',
			label: 'STF-302 (IC)',
			model: 'Higer Touring Coach',
			capacity: 45,
			status: 'idle',
			notes: 'Reserve intercity coach'
		}
	];

	/** @type {import('#lib/domain/models.js').Driver[]} */
	const drivers = [
		{
			id: 'drv-1',
			displayNameEn: 'Karim Benali (Demo)',
			displayNameAr: 'كريم بن علي (تجريبي)',
			avatar: 'KB',
			contactLabel: 'Radio #104 · Demo Dispatch',
			licenseCategory: 'Category D — Passenger Coach',
			assignedTripIds: ['trip-u-s1-a', 'trip-ic-alg-bej-1']
		},
		{
			id: 'drv-2',
			displayNameEn: 'Yacine Mansouri (Demo)',
			displayNameAr: 'ياسين منصوري (تجريبي)',
			avatar: 'YM',
			contactLabel: 'Radio #108 · Demo Dispatch',
			licenseCategory: 'Category D — Urban Transit',
			assignedTripIds: ['trip-u-s1-b', 'trip-u-s2-a', 'trip-u-bja-1']
		},
		{
			id: 'drv-3',
			displayNameEn: 'Nabil Khelifi (Demo)',
			displayNameAr: 'نبيل خليفي (تجريبي)',
			avatar: 'NK',
			contactLabel: 'Radio #203 · Oran Demo',
			licenseCategory: 'Category D — Urban Transit',
			assignedTripIds: ['trip-u-o1-a', 'trip-ic-alg-orn-1']
		},
		{
			id: 'drv-4',
			displayNameEn: 'Samir Boudiaf (Demo)',
			displayNameAr: 'سمير بوضياف (تجريبي)',
			avatar: 'SB',
			contactLabel: 'Radio #312 · East Demo',
			licenseCategory: 'Category D — Long Distance',
			assignedTripIds: ['trip-ic-cst-bej-1', 'trip-ic-cst-glm-1', 'trip-u-cst-1', 'trip-u-glm-1']
		}
	];

	const seedTripFixtures = [
		{
			id: 'trip-u-s1-a',
			routeType: /** @type {const} */ ('urban'),
			routeId: 'line-alg-s1',
			busId: 'bus-101',
			driverId: 'drv-1',
			operatorName: 'SUTRAF Urban Algiers (Demo)',
			departureTime: '08:00',
			stopTimes: [
				{ stopId: 'stop-alg-audin', plannedArrival: '08:00', plannedDeparture: '08:02' },
				{ stopId: 'stop-alg-1mai', plannedArrival: '08:09', plannedDeparture: '08:10' },
				{ stopId: 'stop-alg-hamma', plannedArrival: '08:17', plannedDeparture: '08:18' },
				{ stopId: 'stop-alg-hussein-dey', plannedArrival: '08:25', plannedDeparture: '08:26' },
				{ stopId: 'stop-alg-kharrouba', plannedArrival: '08:33', plannedDeparture: '08:33' }
			],
			availableSeats: 16,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.18,
			isSampleDemo: true
		},
		{
			id: 'trip-u-s1-b',
			routeType: /** @type {const} */ ('urban'),
			routeId: 'line-alg-s1',
			busId: 'bus-102',
			driverId: 'drv-2',
			operatorName: 'SUTRAF Urban Algiers (Demo)',
			departureTime: '08:20',
			stopTimes: [
				{ stopId: 'stop-alg-audin', plannedArrival: '08:20', plannedDeparture: '08:22' },
				{ stopId: 'stop-alg-1mai', plannedArrival: '08:29', plannedDeparture: '08:30' },
				{ stopId: 'stop-alg-hamma', plannedArrival: '08:37', plannedDeparture: '08:38' },
				{ stopId: 'stop-alg-hussein-dey', plannedArrival: '08:45', plannedDeparture: '08:46' },
				{ stopId: 'stop-alg-kharrouba', plannedArrival: '08:53', plannedDeparture: '08:53' }
			],
			availableSeats: 27,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.56,
			isSampleDemo: true
		},
		{
			id: 'trip-u-s2-a',
			routeType: /** @type {const} */ ('urban'),
			routeId: 'line-alg-s2',
			busId: 'bus-104',
			driverId: 'drv-2',
			operatorName: 'SUTRAF Urban Algiers (Demo)',
			departureTime: '08:15',
			stopTimes: [
				{ stopId: 'stop-alg-martyrs', plannedArrival: '08:15', plannedDeparture: '08:17' },
				{ stopId: 'stop-alg-telemly', plannedArrival: '08:25', plannedDeparture: '08:26' },
				{ stopId: 'stop-alg-el-biar', plannedArrival: '08:33', plannedDeparture: '08:34' },
				{ stopId: 'stop-alg-ben-aknoun', plannedArrival: '08:44', plannedDeparture: '08:44' }
			],
			availableSeats: 21,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.24,
			isSampleDemo: true
		},
		{
			id: 'trip-u-o1-a',
			routeType: /** @type {const} */ ('urban'),
			routeId: 'line-orn-o1',
			busId: 'bus-201',
			driverId: 'drv-3',
			operatorName: 'SUTRAF Urban Oran (Demo)',
			departureTime: '08:10',
			stopTimes: [
				{ stopId: 'stop-orn-1nov', plannedArrival: '08:10', plannedDeparture: '08:12' },
				{ stopId: 'stop-orn-front', plannedArrival: '08:19', plannedDeparture: '08:20' },
				{ stopId: 'stop-orn-bahia', plannedArrival: '08:30', plannedDeparture: '08:30' }
			],
			availableSeats: 24,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.3,
			isSampleDemo: true
		},
		{
			id: 'trip-ic-alg-bej-1',
			routeType: /** @type {const} */ ('intercity'),
			routeId: 'ic-alg-bejaia',
			busId: 'bus-301',
			driverId: 'drv-1',
			operatorName: 'SUTRAF Express Coach (Demo)',
			departureTime: '09:00',
			stopTimes: [
				{ stopId: 'stop-alg-kharrouba', plannedArrival: '08:45', plannedDeparture: '09:00' },
				{ stopId: 'stop-ic-bouira', plannedArrival: '10:25', plannedDeparture: '10:35' },
				{ stopId: 'stop-ic-akbou', plannedArrival: '11:30', plannedDeparture: '11:40' },
				{ stopId: 'stop-ic-bejaia', plannedArrival: '12:30', plannedDeparture: '12:30' }
			],
			availableSeats: 19,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.28,
			isSampleDemo: true
		},
		{
			id: 'trip-ic-alg-bej-2',
			routeType: /** @type {const} */ ('intercity'),
			routeId: 'ic-alg-bejaia',
			busId: 'bus-302',
			driverId: 'drv-4',
			operatorName: 'Soummam Voyages (Demo)',
			departureTime: '14:30',
			stopTimes: [
				{ stopId: 'stop-alg-kharrouba', plannedArrival: '14:15', plannedDeparture: '14:30' },
				{ stopId: 'stop-ic-bouira', plannedArrival: '15:55', plannedDeparture: '16:05' },
				{ stopId: 'stop-ic-akbou', plannedArrival: '17:00', plannedDeparture: '17:10' },
				{ stopId: 'stop-ic-bejaia', plannedArrival: '18:00', plannedDeparture: '18:00' }
			],
			availableSeats: 34,
			status: /** @type {const} */ ('Scheduled'),
			initialProgress: 0,
			isSampleDemo: true
		},
		{
			id: 'trip-ic-alg-orn-1',
			routeType: /** @type {const} */ ('intercity'),
			routeId: 'ic-alg-oran',
			busId: 'bus-301',
			driverId: 'drv-3',
			operatorName: 'SUTRAF West Express (Demo)',
			departureTime: '10:15',
			stopTimes: [
				{ stopId: 'stop-alg-kharrouba', plannedArrival: '10:00', plannedDeparture: '10:15' },
				{ stopId: 'stop-ic-chlef', plannedArrival: '12:45', plannedDeparture: '13:00' },
				{ stopId: 'stop-orn-bahia', plannedArrival: '15:30', plannedDeparture: '15:30' }
			],
			availableSeats: 28,
			status: /** @type {const} */ ('Scheduled'),
			initialProgress: 0,
			isSampleDemo: true
		},
		{
			id: 'trip-ic-cst-bej-1',
			routeType: /** @type {const} */ ('intercity'),
			routeId: 'ic-cst-bejaia',
			busId: 'bus-302',
			driverId: 'drv-4',
			operatorName: 'Numidia Coach (Demo)',
			departureTime: '11:00',
			stopTimes: [
				{ stopId: 'stop-cst-palma', plannedArrival: '10:45', plannedDeparture: '11:00' },
				{ stopId: 'stop-ic-setif', plannedArrival: '12:40', plannedDeparture: '12:55' },
				{ stopId: 'stop-ic-bejaia', plannedArrival: '14:45', plannedDeparture: '14:45' }
			],
			availableSeats: 31,
			status: /** @type {const} */ ('Paused'),
			initialProgress: 0.28,
			isSampleDemo: true
		},
		{
			id: 'trip-u-cst-1',
			routeType: /** @type {const} */ ('urban'),
			routeId: 'line-cst-c1',
			busId: 'bus-204',
			driverId: 'drv-4',
			operatorName: 'SUTRAF Constantine (Demo)',
			departureTime: '08:30',
			stopTimes: [
				{ stopId: 'stop-cst-breche', plannedArrival: '08:30', plannedDeparture: '08:32' },
				{ stopId: 'stop-cst-palma', plannedArrival: '08:40', plannedDeparture: '08:42' },
				{ stopId: 'stop-cst-zouaghi', plannedArrival: '08:52', plannedDeparture: '08:52' }
			],
			availableSeats: 22,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.22,
			isSampleDemo: true
		},
		{
			id: 'trip-u-bja-1',
			routeType: /** @type {const} */ ('urban'),
			routeId: 'line-bja-b1',
			busId: 'bus-202',
			driverId: 'drv-2',
			operatorName: 'SUTRAF Béjaïa (Demo)',
			departureTime: '08:25',
			stopTimes: [
				{ stopId: 'stop-bja-targa', plannedArrival: '08:25', plannedDeparture: '08:26' },
				{ stopId: 'stop-ic-bejaia', plannedArrival: '08:33', plannedDeparture: '08:35' },
				{ stopId: 'stop-bja-gueydon', plannedArrival: '08:44', plannedDeparture: '08:44' }
			],
			availableSeats: 26,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.2,
			isSampleDemo: true
		},
		{
			id: 'trip-u-glm-1',
			routeType: /** @type {const} */ ('urban'),
			routeId: 'line-glm-g1',
			busId: 'bus-203',
			driverId: 'drv-4',
			operatorName: 'SUTRAF Guelma (Demo)',
			departureTime: '08:40',
			stopTimes: [
				{ stopId: 'stop-glm-univ', plannedArrival: '08:40', plannedDeparture: '08:41' },
				{ stopId: 'stop-glm-centre', plannedArrival: '08:47', plannedDeparture: '08:48' },
				{ stopId: 'stop-glm-gare', plannedArrival: '08:55', plannedDeparture: '08:55' }
			],
			availableSeats: 24,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.26,
			isSampleDemo: true
		},
		{
			id: 'trip-ic-cst-glm-1',
			routeType: /** @type {const} */ ('intercity'),
			routeId: 'ic-cst-guelma',
			busId: 'bus-302',
			driverId: 'drv-4',
			operatorName: 'Seybouse Coach (Demo)',
			departureTime: '09:30',
			stopTimes: [
				{ stopId: 'stop-cst-palma', plannedArrival: '09:15', plannedDeparture: '09:30' },
				{ stopId: 'stop-ic-oued-zenati', plannedArrival: '10:25', plannedDeparture: '10:32' },
				{ stopId: 'stop-glm-gare', plannedArrival: '11:15', plannedDeparture: '11:15' }
			],
			availableSeats: 29,
			status: /** @type {const} */ ('Running'),
			initialProgress: 0.24,
			isSampleDemo: true
		}
	];

	const stopMap = new Map(stops.map((s) => [s.id, s]));
	const urbanMap = new Map(urbanLines.map((l) => [l.id, l]));
	const intercityMap = new Map(intercityRoutes.map((r) => [r.id, r]));
	const seedIsoNow = new Date(nowMs).toISOString();

	/** @type {import('#lib/domain/models.js').Trip[]} */
	const trips = seedTripFixtures.map(({ initialProgress, ...base }) => {
		const route =
			base.routeType === 'urban' ? urbanMap.get(base.routeId) : intercityMap.get(base.routeId);
		const coords = route?.geometry.coordinates ?? [];
		const { totalKm } = measurePolyline(coords);
		const speedKmh =
			base.routeType === 'intercity' ? DEFAULT_INTERCITY_SPEED_KMH : DEFAULT_URBAN_SPEED_KMH;
		const sim = seedTimestampsFromProgress({
			status: base.status,
			speedKmh,
			totalKm,
			progress: initialProgress,
			nowMs
		});
		return {
			...base,
			...sim
		};
	});

	/** @type {import('#lib/domain/models.js').VehiclePosition[]} */
	const vehiclePositions = trips.map((trip) => {
		const route =
			trip.routeType === 'urban' ? urbanMap.get(trip.routeId) : intercityMap.get(trip.routeId);
		const orderedStops = /** @type {import('#lib/domain/models.js').Stop[]} */ (
			(route?.stopIds ?? []).map((id) => stopMap.get(id)).filter(Boolean)
		);
		const snap = computeTripLiveSnapshot(
			trip,
			route?.geometry.coordinates ?? [],
			orderedStops,
			nowMs
		);
		return {
			tripId: trip.id,
			coordinates: snap.coordinates,
			progress: snap.progress,
			currentStopIndex: snap.currentStopIndex,
			updatedAt: seedIsoNow,
			isSimulated: true
		};
	});

	return {
		version: CURRENT_DATASET_VERSION,
		deletedSeedIds: [],
		wilayas,
		cities,
		stops,
		urbanLines,
		intercityRoutes,
		buses,
		drivers,
		trips,
		vehiclePositions,
		passengerIntents: []
	};
}
