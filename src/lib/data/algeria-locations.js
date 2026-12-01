/**
 * Complete administrative dataset of all 69 Algerian wilayas (codes 01–69),
 * including the 11 wilayas added under Algeria's 2026 territorial reform (59–69),
 * paired with 1–2 verified cities/localities per wilaya (preserving the 3 existing Algiers demo cities).
 * Coordinates use GeoJSON [longitude, latitude] order.
 */

/** @type {readonly import('#lib/domain/models.js').Wilaya[]} */
export const ALGERIA_WILAYAS = [
	{ id: 'wilaya-01', code: '01', nameEn: 'Adrar', nameAr: 'أدرار' },
	{ id: 'wilaya-02', code: '02', nameEn: 'Chlef', nameAr: 'الشلف' },
	{ id: 'wilaya-03', code: '03', nameEn: 'Laghouat', nameAr: 'الأغواط' },
	{ id: 'wilaya-04', code: '04', nameEn: 'Oum El Bouaghi', nameAr: 'أم البواقي' },
	{ id: 'wilaya-05', code: '05', nameEn: 'Batna', nameAr: 'باتنة' },
	{ id: 'wilaya-06', code: '06', nameEn: 'Béjaïa', nameAr: 'بجاية' },
	{ id: 'wilaya-07', code: '07', nameEn: 'Biskra', nameAr: 'بسكرة' },
	{ id: 'wilaya-08', code: '08', nameEn: 'Béchar', nameAr: 'بشار' },
	{ id: 'wilaya-09', code: '09', nameEn: 'Blida', nameAr: 'البليدة' },
	{ id: 'wilaya-10', code: '10', nameEn: 'Bouira', nameAr: 'البويرة' },
	{ id: 'wilaya-11', code: '11', nameEn: 'Tamanrasset', nameAr: 'تمنراست' },
	{ id: 'wilaya-12', code: '12', nameEn: 'Tébessa', nameAr: 'تبسة' },
	{ id: 'wilaya-13', code: '13', nameEn: 'Tlemcen', nameAr: 'تلمسان' },
	{ id: 'wilaya-14', code: '14', nameEn: 'Tiaret', nameAr: 'تيارت' },
	{ id: 'wilaya-15', code: '15', nameEn: 'Tizi Ouzou', nameAr: 'تيزي وزو' },
	{ id: 'wilaya-16', code: '16', nameEn: 'Algiers', nameAr: 'الجزائر' },
	{ id: 'wilaya-17', code: '17', nameEn: 'Djelfa', nameAr: 'الجلفة' },
	{ id: 'wilaya-18', code: '18', nameEn: 'Jijel', nameAr: 'جيجل' },
	{ id: 'wilaya-19', code: '19', nameEn: 'Sétif', nameAr: 'سطيف' },
	{ id: 'wilaya-20', code: '20', nameEn: 'Saïda', nameAr: 'سعيدة' },
	{ id: 'wilaya-21', code: '21', nameEn: 'Skikda', nameAr: 'سكيكدة' },
	{ id: 'wilaya-22', code: '22', nameEn: 'Sidi Bel Abbès', nameAr: 'سيدي بلعباس' },
	{ id: 'wilaya-23', code: '23', nameEn: 'Annaba', nameAr: 'عنابة' },
	{ id: 'wilaya-24', code: '24', nameEn: 'Guelma', nameAr: 'قالمة' },
	{ id: 'wilaya-25', code: '25', nameEn: 'Constantine', nameAr: 'قسنطينة' },
	{ id: 'wilaya-26', code: '26', nameEn: 'Médéa', nameAr: 'المدية' },
	{ id: 'wilaya-27', code: '27', nameEn: 'Mostaganem', nameAr: 'مستغانم' },
	{ id: 'wilaya-28', code: '28', nameEn: "M'Sila", nameAr: 'المسيلة' },
	{ id: 'wilaya-29', code: '29', nameEn: 'Mascara', nameAr: 'معسكر' },
	{ id: 'wilaya-30', code: '30', nameEn: 'Ouargla', nameAr: 'ورقلة' },
	{ id: 'wilaya-31', code: '31', nameEn: 'Oran', nameAr: 'وهران' },
	{ id: 'wilaya-32', code: '32', nameEn: 'El Bayadh', nameAr: 'البيض' },
	{ id: 'wilaya-33', code: '33', nameEn: 'Illizi', nameAr: 'إليزي' },
	{ id: 'wilaya-34', code: '34', nameEn: 'Bordj Bou Arréridj', nameAr: 'برج بوعريريج' },
	{ id: 'wilaya-35', code: '35', nameEn: 'Boumerdès', nameAr: 'بومرداس' },
	{ id: 'wilaya-36', code: '36', nameEn: 'El Tarf', nameAr: 'الطارف' },
	{ id: 'wilaya-37', code: '37', nameEn: 'Tindouf', nameAr: 'تندوف' },
	{ id: 'wilaya-38', code: '38', nameEn: 'Tissemsilt', nameAr: 'تيسمسيلت' },
	{ id: 'wilaya-39', code: '39', nameEn: 'El Oued', nameAr: 'الوادي' },
	{ id: 'wilaya-40', code: '40', nameEn: 'Khenchela', nameAr: 'خنشلة' },
	{ id: 'wilaya-41', code: '41', nameEn: 'Souk Ahras', nameAr: 'سوق أهراس' },
	{ id: 'wilaya-42', code: '42', nameEn: 'Tipaza', nameAr: 'تيبازة' },
	{ id: 'wilaya-43', code: '43', nameEn: 'Mila', nameAr: 'ميلة' },
	{ id: 'wilaya-44', code: '44', nameEn: 'Aïn Defla', nameAr: 'عين الدفلى' },
	{ id: 'wilaya-45', code: '45', nameEn: 'Naâma', nameAr: 'النعامة' },
	{ id: 'wilaya-46', code: '46', nameEn: 'Aïn Témouchent', nameAr: 'عين تموشنت' },
	{ id: 'wilaya-47', code: '47', nameEn: 'Ghardaïa', nameAr: 'غرداية' },
	{ id: 'wilaya-48', code: '48', nameEn: 'Relizane', nameAr: 'غليزان' },
	{ id: 'wilaya-49', code: '49', nameEn: 'Timimoun', nameAr: 'تيميمون' },
	{ id: 'wilaya-50', code: '50', nameEn: 'Bordj Badji Mokhtar', nameAr: 'برج باجي مختار' },
	{ id: 'wilaya-51', code: '51', nameEn: 'Ouled Djellal', nameAr: 'أولاد جلال' },
	{ id: 'wilaya-52', code: '52', nameEn: 'Béni Abbès', nameAr: 'بني عباس' },
	{ id: 'wilaya-53', code: '53', nameEn: 'In Salah', nameAr: 'عين صالح' },
	{ id: 'wilaya-54', code: '54', nameEn: 'In Guezzam', nameAr: 'عين قزام' },
	{ id: 'wilaya-55', code: '55', nameEn: 'Touggourt', nameAr: 'تقرت' },
	{ id: 'wilaya-56', code: '56', nameEn: 'Djanet', nameAr: 'جانت' },
	{ id: 'wilaya-57', code: '57', nameEn: "El M'Ghair", nameAr: 'المغير' },
	{ id: 'wilaya-58', code: '58', nameEn: 'El Meniaa', nameAr: 'المنيعة' },
	{ id: 'wilaya-59', code: '59', nameEn: 'Aflou', nameAr: 'أفلو' },
	{ id: 'wilaya-60', code: '60', nameEn: 'Barika', nameAr: 'بريكة' },
	{ id: 'wilaya-61', code: '61', nameEn: 'El Kantara', nameAr: 'القنطرة' },
	{ id: 'wilaya-62', code: '62', nameEn: 'Bir El Ater', nameAr: 'بئر العاتر' },
	{ id: 'wilaya-63', code: '63', nameEn: 'El Aricha', nameAr: 'العريشة' },
	{ id: 'wilaya-64', code: '64', nameEn: 'Ksar Chellala', nameAr: 'قصر الشلالة' },
	{ id: 'wilaya-65', code: '65', nameEn: 'Aïn Ouessara', nameAr: 'عين وسارة' },
	{ id: 'wilaya-66', code: '66', nameEn: 'Messaad', nameAr: 'مسعد' },
	{ id: 'wilaya-67', code: '67', nameEn: 'Ksar El Boukhari', nameAr: 'قصر البخاري' },
	{ id: 'wilaya-68', code: '68', nameEn: 'Bou Saâda', nameAr: 'بوسعادة' },
	{ id: 'wilaya-69', code: '69', nameEn: 'El Abiodh Sidi Cheikh', nameAr: 'الأبيض سيدي الشيخ' }
];

/** @type {readonly import('#lib/domain/models.js').City[]} */
export const ALGERIA_CITIES = [
	// 01 Adrar
	{
		id: 'city-adrar',
		wilayaId: 'wilaya-01',
		nameEn: 'Adrar',
		nameAr: 'أدرار',
		coordinates: [-0.2939, 27.8742]
	},
	{
		id: 'city-aoulef',
		wilayaId: 'wilaya-01',
		nameEn: 'Aoulef',
		nameAr: 'أولف',
		coordinates: [1.0833, 26.9667]
	},
	// 02 Chlef
	{
		id: 'city-chlef',
		wilayaId: 'wilaya-02',
		nameEn: 'Chlef',
		nameAr: 'الشلف',
		coordinates: [1.3345, 36.1652]
	},
	{
		id: 'city-tenes',
		wilayaId: 'wilaya-02',
		nameEn: 'Ténès',
		nameAr: 'تنس',
		coordinates: [1.3106, 36.5072]
	},
	// 03 Laghouat
	{
		id: 'city-laghouat',
		wilayaId: 'wilaya-03',
		nameEn: 'Laghouat',
		nameAr: 'الأغواط',
		coordinates: [2.8651, 33.8]
	},
	{
		id: 'city-hassi-rmel',
		wilayaId: 'wilaya-03',
		nameEn: "Hassi R'Mel",
		nameAr: 'حاسي الرمل',
		coordinates: [3.2725, 32.9278]
	},
	// 04 Oum El Bouaghi
	{
		id: 'city-oum-el-bouaghi',
		wilayaId: 'wilaya-04',
		nameEn: 'Oum El Bouaghi',
		nameAr: 'أم البواقي',
		coordinates: [7.1135, 35.8754]
	},
	{
		id: 'city-ain-mlila',
		wilayaId: 'wilaya-04',
		nameEn: "Aïn M'lila",
		nameAr: 'عين مليلة',
		coordinates: [6.575, 36.0389]
	},
	// 05 Batna
	{
		id: 'city-batna',
		wilayaId: 'wilaya-05',
		nameEn: 'Batna',
		nameAr: 'باتنة',
		coordinates: [6.1741, 35.5559]
	},
	{
		id: 'city-arris',
		wilayaId: 'wilaya-05',
		nameEn: 'Arris',
		nameAr: 'أريس',
		coordinates: [6.3489, 35.2581]
	},
	// 06 Béjaïa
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
	// 07 Biskra
	{
		id: 'city-biskra',
		wilayaId: 'wilaya-07',
		nameEn: 'Biskra',
		nameAr: 'بسكرة',
		coordinates: [5.728, 34.8481]
	},
	{
		id: 'city-tolga',
		wilayaId: 'wilaya-07',
		nameEn: 'Tolga',
		nameAr: 'طولقة',
		coordinates: [5.3786, 34.7222]
	},
	// 08 Béchar
	{
		id: 'city-bechar',
		wilayaId: 'wilaya-08',
		nameEn: 'Béchar',
		nameAr: 'بشار',
		coordinates: [-2.2167, 31.6167]
	},
	{
		id: 'city-kenadsa',
		wilayaId: 'wilaya-08',
		nameEn: 'Kenadsa',
		nameAr: 'القنادسة',
		coordinates: [-2.4239, 31.5594]
	},
	// 09 Blida
	{
		id: 'city-blida',
		wilayaId: 'wilaya-09',
		nameEn: 'Blida',
		nameAr: 'البليدة',
		coordinates: [2.8277, 36.47]
	},
	{
		id: 'city-boufarik',
		wilayaId: 'wilaya-09',
		nameEn: 'Boufarik',
		nameAr: 'بوفاريك',
		coordinates: [2.9121, 36.5741]
	},
	// 10 Bouira
	{
		id: 'city-bouira',
		wilayaId: 'wilaya-10',
		nameEn: 'Bouira',
		nameAr: 'البويرة',
		coordinates: [3.902, 36.3749]
	},
	{
		id: 'city-lakhdaria',
		wilayaId: 'wilaya-10',
		nameEn: 'Lakhdaria',
		nameAr: 'الأخضرية',
		coordinates: [3.5933, 36.5647]
	},
	// 11 Tamanrasset
	{
		id: 'city-tamanrasset',
		wilayaId: 'wilaya-11',
		nameEn: 'Tamanrasset',
		nameAr: 'تمنراست',
		coordinates: [5.5228, 22.785]
	},
	{
		id: 'city-tazrouk',
		wilayaId: 'wilaya-11',
		nameEn: 'Tazrouk',
		nameAr: 'تاظروك',
		coordinates: [6.2564, 23.425]
	},
	// 12 Tébessa
	{
		id: 'city-tebessa',
		wilayaId: 'wilaya-12',
		nameEn: 'Tébessa',
		nameAr: 'تبسة',
		coordinates: [8.1242, 35.4042]
	},
	{
		id: 'city-cheria',
		wilayaId: 'wilaya-12',
		nameEn: 'Chéria',
		nameAr: 'الشريعة',
		coordinates: [7.7525, 35.2731]
	},
	// 13 Tlemcen
	{
		id: 'city-tlemcen',
		wilayaId: 'wilaya-13',
		nameEn: 'Tlemcen',
		nameAr: 'تلمسان',
		coordinates: [-1.315, 34.8783]
	},
	{
		id: 'city-maghnia',
		wilayaId: 'wilaya-13',
		nameEn: 'Maghnia',
		nameAr: 'مغنية',
		coordinates: [-1.7278, 34.8497]
	},
	// 14 Tiaret
	{
		id: 'city-tiaret',
		wilayaId: 'wilaya-14',
		nameEn: 'Tiaret',
		nameAr: 'تيارت',
		coordinates: [1.317, 35.371]
	},
	{
		id: 'city-frenda',
		wilayaId: 'wilaya-14',
		nameEn: 'Frenda',
		nameAr: 'فرندة',
		coordinates: [1.0494, 35.0611]
	},
	// 15 Tizi Ouzou
	{
		id: 'city-tizi-ouzou',
		wilayaId: 'wilaya-15',
		nameEn: 'Tizi Ouzou',
		nameAr: 'تيزي وزو',
		coordinates: [4.0459, 36.7118]
	},
	{
		id: 'city-azazga',
		wilayaId: 'wilaya-15',
		nameEn: 'Azazga',
		nameAr: 'عزازقة',
		coordinates: [4.3722, 36.7447]
	},
	// 16 Algiers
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
	// 17 Djelfa
	{
		id: 'city-djelfa',
		wilayaId: 'wilaya-17',
		nameEn: 'Djelfa',
		nameAr: 'الجلفة',
		coordinates: [3.263, 34.6728]
	},
	{
		id: 'city-hassi-bahbah',
		wilayaId: 'wilaya-17',
		nameEn: 'Hassi Bahbah',
		nameAr: 'حاسي بحبح',
		coordinates: [3.0253, 35.075]
	},
	// 18 Jijel
	{
		id: 'city-jijel',
		wilayaId: 'wilaya-18',
		nameEn: 'Jijel',
		nameAr: 'جيجل',
		coordinates: [5.7667, 36.8206]
	},
	{
		id: 'city-el-milia',
		wilayaId: 'wilaya-18',
		nameEn: 'El Milia',
		nameAr: 'الميلية',
		coordinates: [6.2764, 36.7478]
	},
	// 19 Sétif
	{
		id: 'city-setif',
		wilayaId: 'wilaya-19',
		nameEn: 'Sétif',
		nameAr: 'سطيف',
		coordinates: [5.4137, 36.1911]
	},
	{
		id: 'city-el-eulma',
		wilayaId: 'wilaya-19',
		nameEn: 'El Eulma',
		nameAr: 'العلمة',
		coordinates: [5.6902, 36.1528]
	},
	// 20 Saïda
	{
		id: 'city-saida',
		wilayaId: 'wilaya-20',
		nameEn: 'Saïda',
		nameAr: 'سعيدة',
		coordinates: [0.1517, 34.8303]
	},
	{
		id: 'city-ain-el-hadjar',
		wilayaId: 'wilaya-20',
		nameEn: 'Aïn El Hadjar',
		nameAr: 'عين الحجر',
		coordinates: [0.1453, 34.7586]
	},
	// 21 Skikda
	{
		id: 'city-skikda',
		wilayaId: 'wilaya-21',
		nameEn: 'Skikda',
		nameAr: 'سكيكدة',
		coordinates: [6.9092, 36.8762]
	},
	{
		id: 'city-azzaba',
		wilayaId: 'wilaya-21',
		nameEn: 'Azzaba',
		nameAr: 'عزابة',
		coordinates: [7.1053, 36.7394]
	},
	// 22 Sidi Bel Abbès
	{
		id: 'city-sidi-bel-abbes',
		wilayaId: 'wilaya-22',
		nameEn: 'Sidi Bel Abbès',
		nameAr: 'سيدي بلعباس',
		coordinates: [-0.6309, 35.1899]
	},
	{
		id: 'city-telagh',
		wilayaId: 'wilaya-22',
		nameEn: 'Télagh',
		nameAr: 'تلاغ',
		coordinates: [-0.5736, 34.7836]
	},
	// 23 Annaba
	{
		id: 'city-annaba',
		wilayaId: 'wilaya-23',
		nameEn: 'Annaba',
		nameAr: 'عنابة',
		coordinates: [7.7667, 36.9]
	},
	{
		id: 'city-el-hadjar',
		wilayaId: 'wilaya-23',
		nameEn: 'El Hadjar',
		nameAr: 'الحجار',
		coordinates: [7.7375, 36.8031]
	},
	// 24 Guelma
	{
		id: 'city-guelma',
		wilayaId: 'wilaya-24',
		nameEn: 'Guelma',
		nameAr: 'قالمة',
		coordinates: [7.4264, 36.4621]
	},
	{
		id: 'city-oued-zenati',
		wilayaId: 'wilaya-24',
		nameEn: 'Oued Zenati',
		nameAr: 'وادي الزناتي',
		coordinates: [7.1636, 36.3164]
	},
	// 25 Constantine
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
	// 26 Médéa
	{
		id: 'city-medea',
		wilayaId: 'wilaya-26',
		nameEn: 'Médéa',
		nameAr: 'المدية',
		coordinates: [2.7539, 36.2642]
	},
	{
		id: 'city-berrouaghia',
		wilayaId: 'wilaya-26',
		nameEn: 'Berrouaghia',
		nameAr: 'البرواقية',
		coordinates: [2.9108, 36.1353]
	},
	// 27 Mostaganem
	{
		id: 'city-mostaganem',
		wilayaId: 'wilaya-27',
		nameEn: 'Mostaganem',
		nameAr: 'مستغانم',
		coordinates: [0.0892, 35.9311]
	},
	{
		id: 'city-sidi-ali',
		wilayaId: 'wilaya-27',
		nameEn: 'Sidi Ali',
		nameAr: 'سيدي علي',
		coordinates: [0.4178, 36.0989]
	},
	// 28 M'Sila
	{
		id: 'city-msila',
		wilayaId: 'wilaya-28',
		nameEn: "M'Sila",
		nameAr: 'المسيلة',
		coordinates: [4.5419, 35.7058]
	},
	{
		id: 'city-sidi-aissa',
		wilayaId: 'wilaya-28',
		nameEn: 'Sidi Aïssa',
		nameAr: 'سيدي عيسى',
		coordinates: [3.7725, 35.8856]
	},
	// 29 Mascara
	{
		id: 'city-mascara',
		wilayaId: 'wilaya-29',
		nameEn: 'Mascara',
		nameAr: 'معسكر',
		coordinates: [0.1403, 35.3966]
	},
	{
		id: 'city-sig',
		wilayaId: 'wilaya-29',
		nameEn: 'Sig',
		nameAr: 'سيق',
		coordinates: [-0.1936, 35.5283]
	},
	// 30 Ouargla
	{
		id: 'city-ouargla',
		wilayaId: 'wilaya-30',
		nameEn: 'Ouargla',
		nameAr: 'ورقلة',
		coordinates: [5.325, 31.9493]
	},
	{
		id: 'city-hassi-messaoud',
		wilayaId: 'wilaya-30',
		nameEn: 'Hassi Messaoud',
		nameAr: 'حاسي مسعود',
		coordinates: [6.0728, 31.6804]
	},
	// 31 Oran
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
	// 32 El Bayadh
	{
		id: 'city-el-bayadh',
		wilayaId: 'wilaya-32',
		nameEn: 'El Bayadh',
		nameAr: 'البيض',
		coordinates: [1.0193, 33.6832]
	},
	{
		id: 'city-bougtob',
		wilayaId: 'wilaya-32',
		nameEn: 'Bougtob',
		nameAr: 'بوقطب',
		coordinates: [0.0911, 34.0439]
	},
	// 33 Illizi
	{
		id: 'city-illizi',
		wilayaId: 'wilaya-33',
		nameEn: 'Illizi',
		nameAr: 'إليزي',
		coordinates: [8.4667, 26.4833]
	},
	{
		id: 'city-in-amenas',
		wilayaId: 'wilaya-33',
		nameEn: 'In Amenas',
		nameAr: 'إن أمناس',
		coordinates: [9.5667, 28.0333]
	},
	// 34 Bordj Bou Arréridj
	{
		id: 'city-bba',
		wilayaId: 'wilaya-34',
		nameEn: 'Bordj Bou Arréridj',
		nameAr: 'برج بوعريريج',
		coordinates: [4.7611, 36.0732]
	},
	{
		id: 'city-ras-el-oued',
		wilayaId: 'wilaya-34',
		nameEn: 'Ras El Oued',
		nameAr: 'رأس الوادي',
		coordinates: [5.0314, 35.9442]
	},
	// 35 Boumerdès
	{
		id: 'city-boumerdes',
		wilayaId: 'wilaya-35',
		nameEn: 'Boumerdès',
		nameAr: 'بومرداس',
		coordinates: [3.4772, 36.7664]
	},
	{
		id: 'city-thenia',
		wilayaId: 'wilaya-35',
		nameEn: 'Thénia',
		nameAr: 'الثنية',
		coordinates: [3.5567, 36.7253]
	},
	// 36 El Tarf
	{
		id: 'city-el-tarf',
		wilayaId: 'wilaya-36',
		nameEn: 'El Tarf',
		nameAr: 'الطارف',
		coordinates: [8.3138, 36.7672]
	},
	{
		id: 'city-el-kala',
		wilayaId: 'wilaya-36',
		nameEn: 'El Kala',
		nameAr: 'القالة',
		coordinates: [8.4433, 36.8956]
	},
	// 37 Tindouf
	{
		id: 'city-tindouf',
		wilayaId: 'wilaya-37',
		nameEn: 'Tindouf',
		nameAr: 'تندوف',
		coordinates: [-8.1474, 27.6711]
	},
	// 38 Tissemsilt
	{
		id: 'city-tissemsilt',
		wilayaId: 'wilaya-38',
		nameEn: 'Tissemsilt',
		nameAr: 'تيسمسيلت',
		coordinates: [1.8108, 35.6072]
	},
	{
		id: 'city-theniet-el-had',
		wilayaId: 'wilaya-38',
		nameEn: 'Theniet El Had',
		nameAr: 'ثنية الحد',
		coordinates: [2.0281, 35.8711]
	},
	// 39 El Oued
	{
		id: 'city-el-oued',
		wilayaId: 'wilaya-39',
		nameEn: 'El Oued',
		nameAr: 'الوادي',
		coordinates: [6.8632, 33.3561]
	},
	{
		id: 'city-guemar',
		wilayaId: 'wilaya-39',
		nameEn: 'Guemar',
		nameAr: 'قمار',
		coordinates: [6.7794, 33.4894]
	},
	// 40 Khenchela
	{
		id: 'city-khenchela',
		wilayaId: 'wilaya-40',
		nameEn: 'Khenchela',
		nameAr: 'خنشلة',
		coordinates: [7.1433, 35.4358]
	},
	{
		id: 'city-kais',
		wilayaId: 'wilaya-40',
		nameEn: 'Kaïs',
		nameAr: 'قايس',
		coordinates: [6.9258, 35.4956]
	},
	// 41 Souk Ahras
	{
		id: 'city-souk-ahras',
		wilayaId: 'wilaya-41',
		nameEn: 'Souk Ahras',
		nameAr: 'سوق أهراس',
		coordinates: [7.9511, 36.2864]
	},
	{
		id: 'city-sedrata',
		wilayaId: 'wilaya-41',
		nameEn: 'Sedrata',
		nameAr: 'سدراتة',
		coordinates: [7.5339, 36.1286]
	},
	// 42 Tipaza
	{
		id: 'city-tipaza',
		wilayaId: 'wilaya-42',
		nameEn: 'Tipaza',
		nameAr: 'تيبازة',
		coordinates: [2.4475, 36.5897]
	},
	{
		id: 'city-kolea',
		wilayaId: 'wilaya-42',
		nameEn: 'Koléa',
		nameAr: 'القليعة',
		coordinates: [2.7689, 36.6389]
	},
	// 43 Mila
	{
		id: 'city-mila',
		wilayaId: 'wilaya-43',
		nameEn: 'Mila',
		nameAr: 'ميلة',
		coordinates: [6.2644, 36.4503]
	},
	{
		id: 'city-chelghoum-laid',
		wilayaId: 'wilaya-43',
		nameEn: 'Chelghoum Laïd',
		nameAr: 'شلغوم العيد',
		coordinates: [6.1661, 36.1628]
	},
	// 44 Aïn Defla
	{
		id: 'city-ain-defla',
		wilayaId: 'wilaya-44',
		nameEn: 'Aïn Defla',
		nameAr: 'عين الدفلى',
		coordinates: [1.9679, 36.2641]
	},
	{
		id: 'city-khemis-miliana',
		wilayaId: 'wilaya-44',
		nameEn: 'Khemis Miliana',
		nameAr: 'خميس مليانة',
		coordinates: [2.2202, 36.261]
	},
	// 45 Naâma
	{
		id: 'city-naama',
		wilayaId: 'wilaya-45',
		nameEn: 'Naâma',
		nameAr: 'النعامة',
		coordinates: [-0.3167, 33.2667]
	},
	{
		id: 'city-mecheria',
		wilayaId: 'wilaya-45',
		nameEn: 'Mécheria',
		nameAr: 'المشرية',
		coordinates: [-0.2833, 33.55]
	},
	// 46 Aïn Témouchent
	{
		id: 'city-ain-temouchent',
		wilayaId: 'wilaya-46',
		nameEn: 'Aïn Témouchent',
		nameAr: 'عين تموشنت',
		coordinates: [-1.1404, 35.2975]
	},
	{
		id: 'city-beni-saf',
		wilayaId: 'wilaya-46',
		nameEn: 'Béni Saf',
		nameAr: 'بني صاف',
		coordinates: [-1.3822, 35.3017]
	},
	// 47 Ghardaïa
	{
		id: 'city-ghardaia',
		wilayaId: 'wilaya-47',
		nameEn: 'Ghardaïa',
		nameAr: 'غرداية',
		coordinates: [3.6735, 32.4909]
	},
	{
		id: 'city-guerrara',
		wilayaId: 'wilaya-47',
		nameEn: 'Guerrara',
		nameAr: 'القرارة',
		coordinates: [4.4922, 32.7903]
	},
	// 48 Relizane
	{
		id: 'city-relizane',
		wilayaId: 'wilaya-48',
		nameEn: 'Relizane',
		nameAr: 'غليزان',
		coordinates: [0.556, 35.7373]
	},
	{
		id: 'city-oued-rhiou',
		wilayaId: 'wilaya-48',
		nameEn: 'Oued Rhiou',
		nameAr: 'وادي رهيو',
		coordinates: [0.9189, 35.9617]
	},
	// 49 Timimoun
	{
		id: 'city-timimoun',
		wilayaId: 'wilaya-49',
		nameEn: 'Timimoun',
		nameAr: 'تيميمون',
		coordinates: [0.23, 29.2639]
	},
	{
		id: 'city-charouine',
		wilayaId: 'wilaya-49',
		nameEn: 'Charouine',
		nameAr: 'شروين',
		coordinates: [-0.2667, 29.0167]
	},
	// 50 Bordj Badji Mokhtar
	{
		id: 'city-bbm',
		wilayaId: 'wilaya-50',
		nameEn: 'Bordj Badji Mokhtar',
		nameAr: 'برج باجي مختار',
		coordinates: [0.9467, 21.3278]
	},
	// 51 Ouled Djellal
	{
		id: 'city-ouled-djellal',
		wilayaId: 'wilaya-51',
		nameEn: 'Ouled Djellal',
		nameAr: 'أولاد جلال',
		coordinates: [5.0636, 34.4328]
	},
	{
		id: 'city-sidi-khaled',
		wilayaId: 'wilaya-51',
		nameEn: 'Sidi Khaled',
		nameAr: 'سيدي خالد',
		coordinates: [4.985, 34.3867]
	},
	// 52 Béni Abbès
	{
		id: 'city-beni-abbes',
		wilayaId: 'wilaya-52',
		nameEn: 'Béni Abbès',
		nameAr: 'بني عباس',
		coordinates: [-2.1667, 30.1333]
	},
	{
		id: 'city-igli',
		wilayaId: 'wilaya-52',
		nameEn: 'Igli',
		nameAr: 'إقلي',
		coordinates: [-2.2833, 30.4667]
	},
	// 53 In Salah
	{
		id: 'city-in-salah',
		wilayaId: 'wilaya-53',
		nameEn: 'In Salah',
		nameAr: 'عين صالح',
		coordinates: [2.4607, 27.1935]
	},
	{
		id: 'city-foggaret-ezzoua',
		wilayaId: 'wilaya-53',
		nameEn: 'Foggaret Ezzoua',
		nameAr: 'فقارة الزوى',
		coordinates: [2.8833, 27.3667]
	},
	// 54 In Guezzam
	{
		id: 'city-in-guezzam',
		wilayaId: 'wilaya-54',
		nameEn: 'In Guezzam',
		nameAr: 'عين قزام',
		coordinates: [5.7722, 19.5722]
	},
	// 55 Touggourt
	{
		id: 'city-touggourt',
		wilayaId: 'wilaya-55',
		nameEn: 'Touggourt',
		nameAr: 'تقرت',
		coordinates: [6.058, 33.1053]
	},
	{
		id: 'city-temacine',
		wilayaId: 'wilaya-55',
		nameEn: 'Témacine',
		nameAr: 'تماسين',
		coordinates: [6.0236, 33.0167]
	},
	// 56 Djanet
	{
		id: 'city-djanet',
		wilayaId: 'wilaya-56',
		nameEn: 'Djanet',
		nameAr: 'جانت',
		coordinates: [9.4844, 24.5542]
	},
	{
		id: 'city-bordj-el-haouas',
		wilayaId: 'wilaya-56',
		nameEn: 'Bordj El Haouas',
		nameAr: 'برج الحواس',
		coordinates: [8.4333, 24.8833]
	},
	// 57 El M'Ghair
	{
		id: 'city-el-mghair',
		wilayaId: 'wilaya-57',
		nameEn: "El M'Ghair",
		nameAr: 'المغير',
		coordinates: [5.9244, 33.9506]
	},
	{
		id: 'city-djamaa',
		wilayaId: 'wilaya-57',
		nameEn: 'Djamaâ',
		nameAr: 'جامعة',
		coordinates: [5.9936, 33.5356]
	},
	// 58 El Meniaa
	{
		id: 'city-el-meniaa',
		wilayaId: 'wilaya-58',
		nameEn: 'El Meniaa',
		nameAr: 'المنيعة',
		coordinates: [2.8833, 30.5792]
	},
	{
		id: 'city-hassi-el-gara',
		wilayaId: 'wilaya-58',
		nameEn: 'Hassi El Gara',
		nameAr: 'حاسي القارة',
		coordinates: [2.875, 30.5333]
	},
	// 59 Aflou
	{
		id: 'city-aflou',
		wilayaId: 'wilaya-59',
		nameEn: 'Aflou',
		nameAr: 'أفلو',
		coordinates: [2.1, 34.1128]
	},
	{
		id: 'city-gueltat-sidi-saad',
		wilayaId: 'wilaya-59',
		nameEn: 'Gueltat Sidi Saâd',
		nameAr: 'قلتة سيدي سعد',
		coordinates: [1.95, 34.25]
	},
	// 60 Barika
	{
		id: 'city-barika',
		wilayaId: 'wilaya-60',
		nameEn: 'Barika',
		nameAr: 'بريكة',
		coordinates: [5.3656, 35.3894]
	},
	{
		id: 'city-seggana',
		wilayaId: 'wilaya-60',
		nameEn: 'Seggana',
		nameAr: 'سقانة',
		coordinates: [5.595, 35.42]
	},
	// 61 El Kantara
	{
		id: 'city-el-kantara',
		wilayaId: 'wilaya-61',
		nameEn: 'El Kantara',
		nameAr: 'القنطرة',
		coordinates: [5.7061, 35.22]
	},
	{
		id: 'city-ain-zaatout',
		wilayaId: 'wilaya-61',
		nameEn: 'Aïn Zaatout',
		nameAr: 'عين زعطوط',
		coordinates: [5.8333, 35.1417]
	},
	// 62 Bir El Ater
	{
		id: 'city-bir-el-ater',
		wilayaId: 'wilaya-62',
		nameEn: 'Bir El Ater',
		nameAr: 'بئر العاتر',
		coordinates: [8.0603, 34.7444]
	},
	{
		id: 'city-negrine',
		wilayaId: 'wilaya-62',
		nameEn: 'Negrine',
		nameAr: 'نقرين',
		coordinates: [7.5167, 34.4833]
	},
	// 63 El Aricha
	{
		id: 'city-el-aricha',
		wilayaId: 'wilaya-63',
		nameEn: 'El Aricha',
		nameAr: 'العريشة',
		coordinates: [-1.2578, 34.2219]
	},
	// 64 Ksar Chellala
	{
		id: 'city-ksar-chellala',
		wilayaId: 'wilaya-64',
		nameEn: 'Ksar Chellala',
		nameAr: 'قصر الشلالة',
		coordinates: [2.3189, 35.2122]
	},
	{
		id: 'city-zmalet-el-emir-abdelkader',
		wilayaId: 'wilaya-64',
		nameEn: 'Zmalet El Emir Abdelkader',
		nameAr: 'زمالة الأمير عبد القادر',
		coordinates: [2.3167, 34.8833]
	},
	// 65 Aïn Ouessara
	{
		id: 'city-ain-ouessara',
		wilayaId: 'wilaya-65',
		nameEn: 'Aïn Ouessara',
		nameAr: 'عين وسارة',
		coordinates: [2.9044, 35.4494]
	},
	{
		id: 'city-guernini',
		wilayaId: 'wilaya-65',
		nameEn: 'Guernini',
		nameAr: 'قرنيني',
		coordinates: [2.75, 35.3833]
	},
	// 66 Messaad
	{
		id: 'city-messaad',
		wilayaId: 'wilaya-66',
		nameEn: 'Messaad',
		nameAr: 'مسعد',
		coordinates: [3.5031, 34.1544]
	},
	{
		id: 'city-deldoul',
		wilayaId: 'wilaya-66',
		nameEn: 'Deldoul',
		nameAr: 'دلدول',
		coordinates: [3.45, 33.9]
	},
	// 67 Ksar El Boukhari
	{
		id: 'city-ksar-el-boukhari',
		wilayaId: 'wilaya-67',
		nameEn: 'Ksar El Boukhari',
		nameAr: 'قصر البخاري',
		coordinates: [2.7492, 35.8886]
	},
	{
		id: 'city-ouled-antar',
		wilayaId: 'wilaya-67',
		nameEn: 'Ouled Antar',
		nameAr: 'أولاد عنتر',
		coordinates: [2.55, 35.9333]
	},
	// 68 Bou Saâda
	{
		id: 'city-bou-saada',
		wilayaId: 'wilaya-68',
		nameEn: 'Bou Saâda',
		nameAr: 'بوسعادة',
		coordinates: [4.1794, 35.2094]
	},
	{
		id: 'city-ouled-sidi-brahim',
		wilayaId: 'wilaya-68',
		nameEn: 'Ouled Sidi Brahim',
		nameAr: 'أولاد سيدي إبراهيم',
		coordinates: [4.0667, 35.3667]
	},
	// 69 El Abiodh Sidi Cheikh
	{
		id: 'city-el-abiodh-sidi-cheikh',
		wilayaId: 'wilaya-69',
		nameEn: 'El Abiodh Sidi Cheikh',
		nameAr: 'الأبيض سيدي الشيخ',
		coordinates: [0.5486, 32.8931]
	},
	{
		id: 'city-arbaouat',
		wilayaId: 'wilaya-69',
		nameEn: 'Arbaouat',
		nameAr: 'عرباوات',
		coordinates: [0.5833, 33.0833]
	}
];

/**
 * Create cloned mutable arrays of all 69 Algerian wilayas and their cities.
 * @returns {{ wilayas: import('#lib/domain/models.js').Wilaya[], cities: import('#lib/domain/models.js').City[] }}
 */
export function createAlgeriaLocations() {
	return {
		wilayas: ALGERIA_WILAYAS.map((w) => ({ ...w })),
		cities: ALGERIA_CITIES.map((c) => ({
			...c,
			coordinates: /** @type {[number, number]} */ ([...c.coordinates])
		}))
	};
}
