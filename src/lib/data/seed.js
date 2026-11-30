import { createLineString } from '#lib/domain/models.js';
import { interpolatePointAlongLine } from '#lib/domain/geometry.js';

/**
 * Curated fictional/sample Algerian public-transport demonstration dataset.
 * Routes, schedules, vehicles, drivers, and positions are simulated demo fixtures.
 * Coordinates are [longitude, latitude] in GeoJSON order.
 */

const SEED_UPDATED_AT = '2026-11-30T08:00:00.000Z';

/** @returns {import('#lib/domain/models.js').TransportDataset} */
export function createSeedDataset() {
	/** @type {import('#lib/domain/models.js').Wilaya[]} */
	const wilayas = [
		{ id: 'wilaya-16', code: '16', nameEn: 'Algiers', nameAr: 'الجزائر' },
		{ id: 'wilaya-31', code: '31', nameEn: 'Oran', nameAr: 'وهران' },
		{ id: 'wilaya-25', code: '25', nameEn: 'Constantine', nameAr: 'قسنطينة' },
		{ id: 'wilaya-06', code: '06', nameEn: 'Béjaïa', nameAr: 'بجاية' },
		{ id: 'wilaya-10', code: '10', nameEn: 'Bouira', nameAr: 'البويرة' },
		{ id: 'wilaya-02', code: '02', nameEn: 'Chlef', nameAr: 'الشلف' },
		{ id: 'wilaya-19', code: '19', nameEn: 'Sétif', nameAr: 'سطيف' }
	];

	/** @type {import('#lib/domain/models.js').City[]} */
	const cities = [
		{
			id: 'city-algiers-centre',
			wilayaId: 'wilaya-16',
			nameEn: 'Algiers Centre',
			nameAr: 'الجزائر الوسطى',
			coordinates: [3.0588, 36.7538]
		},
		{
			id: 'city-bab-ezzouar',
			wilayaId: 'wilaya-16',
			nameEn: 'Bab Ezzouar',
			nameAr: 'باب الزوار',
			coordinates: [3.1829, 36.7262]
		},
		{
			id: 'city-cheraga',
			wilayaId: 'wilaya-16',
			nameEn: 'Cheraga',
			nameAr: 'الشراقة',
			coordinates: [2.9592, 36.7678]
		},
		{
			id: 'city-oran-centre',
			wilayaId: 'wilaya-31',
			nameEn: 'Oran Centre',
			nameAr: 'وهران الوسطى',
			coordinates: [-0.6331, 35.6971]
		},
		{
			id: 'city-bir-el-djir',
			wilayaId: 'wilaya-31',
			nameEn: 'Bir El Djir',
			nameAr: 'بئر الجير',
			coordinates: [-0.545, 35.72]
		},
		{
			id: 'city-constantine-centre',
			wilayaId: 'wilaya-25',
			nameEn: 'Constantine Centre',
			nameAr: 'قسنطينة الوسطى',
			coordinates: [6.6147, 36.365]
		},
		{
			id: 'city-ali-mendjeli',
			wilayaId: 'wilaya-25',
			nameEn: 'Ali Mendjeli',
			nameAr: 'علي منجلي',
			coordinates: [6.5714, 36.2464]
		},
		{
			id: 'city-bejaia-centre',
			wilayaId: 'wilaya-06',
			nameEn: 'Béjaïa Centre',
			nameAr: 'بجاية الوسطى',
			coordinates: [5.0556, 36.7515]
		},
		{
			id: 'city-akbou',
			wilayaId: 'wilaya-06',
			nameEn: 'Akbou',
			nameAr: 'أقبو',
			coordinates: [4.5349, 36.4575]
		},
		{
			id: 'city-bouira',
			wilayaId: 'wilaya-10',
			nameEn: 'Bouira',
			nameAr: 'البويرة',
			coordinates: [3.902, 36.3749]
		},
		{
			id: 'city-chlef',
			wilayaId: 'wilaya-02',
			nameEn: 'Chlef',
			nameAr: 'الشلف',
			coordinates: [1.3345, 36.1652]
		},
		{
			id: 'city-setif',
			wilayaId: 'wilaya-19',
			nameEn: 'Sétif',
			nameAr: 'سطيف',
			coordinates: [5.4137, 36.1911]
		}
	];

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
			geometry: createLineString(s1Coords),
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
			geometry: createLineString(s2Coords),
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
			geometry: createLineString(b1Coords),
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
			geometry: createLineString(o1Coords),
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
			geometry: createLineString(c1Coords),
			status: 'limited',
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

	/** @type {import('#lib/domain/models.js').IntercityRoute[]} */
	const intercityRoutes = [
		{
			id: 'ic-alg-bejaia',
			originCityId: 'city-algiers-centre',
			destinationCityId: 'city-bejaia-centre',
			stopIds: ['stop-alg-kharrouba', 'stop-ic-bouira', 'stop-ic-akbou', 'stop-ic-bejaia'],
			geometry: createLineString(icAlgBejaiaCoords),
			nameEn: 'Algiers → Béjaïa (Soummam Corridor)',
			nameAr: 'الجزائر ← بجاية (ممر الصومام)',
			distanceKm: 230,
			estimatedDurationMin: 210,
			isSampleDemo: true
		},
		{
			id: 'ic-alg-oran',
			originCityId: 'city-algiers-centre',
			destinationCityId: 'city-oran-centre',
			stopIds: ['stop-alg-kharrouba', 'stop-ic-chlef', 'stop-orn-bahia'],
			geometry: createLineString(icAlgOranCoords),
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
			geometry: createLineString(icCstBejaiaCoords),
			nameEn: 'Constantine → Béjaïa (Highlands Link)',
			nameAr: 'قسنطينة ← بجاية (رابط الهضاب)',
			distanceKm: 220,
			estimatedDurationMin: 225,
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
			assignedTripIds: ['trip-u-s1-b', 'trip-u-s2-a']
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
			assignedTripIds: ['trip-ic-cst-bej-1']
		}
	];

	/** @type {import('#lib/domain/models.js').Trip[]} */
	const trips = [
		{
			id: 'trip-u-s1-a',
			routeType: 'urban',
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
			status: 'Running',
			isSampleDemo: true
		},
		{
			id: 'trip-u-s1-b',
			routeType: 'urban',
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
			status: 'Running',
			isSampleDemo: true
		},
		{
			id: 'trip-u-s2-a',
			routeType: 'urban',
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
			status: 'Running',
			isSampleDemo: true
		},
		{
			id: 'trip-u-o1-a',
			routeType: 'urban',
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
			status: 'Running',
			isSampleDemo: true
		},
		{
			id: 'trip-ic-alg-bej-1',
			routeType: 'intercity',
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
			status: 'Running',
			isSampleDemo: true
		},
		{
			id: 'trip-ic-alg-bej-2',
			routeType: 'intercity',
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
			status: 'Scheduled',
			isSampleDemo: true
		},
		{
			id: 'trip-ic-alg-orn-1',
			routeType: 'intercity',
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
			status: 'Scheduled',
			isSampleDemo: true
		},
		{
			id: 'trip-ic-cst-bej-1',
			routeType: 'intercity',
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
			status: 'Paused',
			isSampleDemo: true
		}
	];

	/** @type {import('#lib/domain/models.js').VehiclePosition[]} */
	const vehiclePositions = [
		{
			tripId: 'trip-u-s1-a',
			coordinates: interpolatePointAlongLine(s1Coords, 0.36),
			progress: 0.36,
			currentStopIndex: 1,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		},
		{
			tripId: 'trip-u-s1-b',
			coordinates: interpolatePointAlongLine(s1Coords, 0.72),
			progress: 0.72,
			currentStopIndex: 3,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		},
		{
			tripId: 'trip-u-s2-a',
			coordinates: interpolatePointAlongLine(s2Coords, 0.45),
			progress: 0.45,
			currentStopIndex: 1,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		},
		{
			tripId: 'trip-u-o1-a',
			coordinates: interpolatePointAlongLine(o1Coords, 0.5),
			progress: 0.5,
			currentStopIndex: 1,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		},
		{
			tripId: 'trip-ic-alg-bej-1',
			coordinates: interpolatePointAlongLine(icAlgBejaiaCoords, 0.4),
			progress: 0.4,
			currentStopIndex: 1,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		},
		{
			tripId: 'trip-ic-alg-bej-2',
			coordinates: icAlgBejaiaCoords[0],
			progress: 0,
			currentStopIndex: 0,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		},
		{
			tripId: 'trip-ic-alg-orn-1',
			coordinates: icAlgOranCoords[0],
			progress: 0,
			currentStopIndex: 0,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		},
		{
			tripId: 'trip-ic-cst-bej-1',
			coordinates: interpolatePointAlongLine(icCstBejaiaCoords, 0.28),
			progress: 0.28,
			currentStopIndex: 0,
			updatedAt: SEED_UPDATED_AT,
			isSimulated: true
		}
	];

	return {
		version: 1,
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
