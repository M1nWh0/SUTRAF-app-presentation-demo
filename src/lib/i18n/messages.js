export const messages = {
	en: {
		app: {
			name: 'SUTRAF',
			subtitle: 'Algerian Public Transport Demo',
			demoNotice:
				'Interactive frontend demonstration using simulated mock data stored locally in this browser.',
			switchRole: 'Switch role',
			languageToggle: 'العربية',
			languageShort: 'AR',
			themeToDark: 'Switch to dark theme',
			themeToLight: 'Switch to light theme',
			loading: 'Loading...',
			emptyTitle: 'Nothing to show yet',
			errorTitle: 'Something went wrong',
			retry: 'Try again',
			back: 'Back',
			close: 'Close',
			save: 'Save',
			cancel: 'Cancel',
			simulated: 'Simulated',
			sampleDemo: 'Sample demo data',
			wilayaPrefix: 'Wilaya'
		},
		landing: {
			heroTitle: 'Choose a demo workspace',
			heroBody:
				'Explore SUTRAF from three perspectives: Passenger mobility, Driver trip simulation, and Operator route administration.',
			quickEnter: 'Enter workspace',
			demoAccessTitle: 'Demo credentials',
			demoAccessNote:
				'Presentation access only — these fixed credentials demonstrate separate workspaces and are not real security.',
			usernameLabel: 'Demo username',
			passwordLabel: 'Demo password',
			signInButton: 'Open workspace with credentials',
			invalidCredentials:
				'Invalid demo credentials. Try passenger, driver, or admin with sutraf-demo.',
			prefill: 'Fill',
			mobileFrameNote: 'Mobile-first frame preserved on desktop screens.'
		},
		roles: {
			passenger: {
				badge: 'Passenger',
				title: 'Passenger App',
				description: 'Browse urban bus lines, intercity routes, stops, and simulated arrival times.'
			},
			driver: {
				badge: 'Driver',
				title: 'Driver Console',
				description: 'View assigned vehicle and trip, and step through simulated route progress.'
			},
			admin: {
				badge: 'Admin',
				title: 'Operations Studio',
				description:
					'Create and edit urban/intercity routes, stops, buses, drivers, and simulations.'
			}
		},
		nav: {
			passenger: {
				home: 'Home',
				urban: 'Urban',
				intercity: 'Intercity',
				profile: 'Profile'
			},
			driver: {
				trip: 'Trip',
				profile: 'Profile'
			},
			admin: {
				overview: 'Overview',
				routes: 'Routes',
				fleet: 'Fleet',
				monitor: 'Monitor'
			}
		},
		area: {
			currentArea: 'Current area',
			changeArea: 'Change area',
			modalTitle: 'Select city & wilaya',
			modalDescription:
				'Location is optional. You can detect your nearest sample area or pick a wilaya and city manually.',
			whyLocationTitle: 'Why location is optional',
			whyLocationBody:
				'If allowed, your browser coordinates are matched locally against sample cities. Coordinates are never sent to a backend.',
			detectButton: 'Use my location',
			detecting: 'Checking location...',
			statusGranted: 'Location matched',
			statusDenied: 'Location denied — manual active',
			statusUnavailable: 'Location unavailable — manual active',
			statusPrompt: 'Manual selection',
			matchedNote: 'Matched nearest sample area',
			deniedNote:
				'Browser location permission was denied. You can continue using manual wilaya and city selection without interruption.',
			unavailableNote:
				'Device location is currently unavailable. Please choose your wilaya and city manually.',
			stepWilaya: '1. Select wilaya',
			stepCity: '2. Select city / municipality',
			searchWilaya: 'Search wilaya by name or code...',
			searchCity: 'Search city in selected wilaya...',
			noCitiesInWilaya: 'No cities listed for this wilaya.',
			applyArea: 'Use selected city'
		},
		passengerHome: {
			greeting: 'Where are you heading?',
			subGreeting: 'Explore simulated urban bus corridors and intercity journeys.',
			urbanTitle: 'Urban buses',
			urbanDesc: 'City lines, stops & simulated arrivals',
			intercityTitle: 'Intercity trips',
			intercityDesc: 'City-to-city routes & boarding stops',
			linesInCity: 'Urban lines in this city',
			viewAll: 'See all',
			noLinesTitle: 'No urban lines in this city yet',
			noLinesDesc:
				'Try switching to Algiers Centre, Bab Ezzouar, Oran Centre, or Constantine Centre, or add a line in Admin.',
			switchToAlgiers: 'Switch to Algiers Centre',
			nearbyStops: 'Sample stops in this city',
			popularIntercity: 'Popular intercity routes',
			stopsCount: 'stops',
			activeBuses: 'active buses'
		},
		urban: {
			title: 'Urban transport',
			cityScope: 'In selected city',
			allCitiesScope: 'All demo cities',
			lineStatus: {
				active: 'Active',
				limited: 'Limited',
				inactive: 'Inactive'
			},
			selectLineHint: 'Tap a line to inspect stops, simulated buses, and map.',
			selectedLine: 'Selected line',
			backToLines: 'All lines',
			orderedStops: 'Ordered stops',
			simulatedBuses: 'Simulated buses on line',
			noBusesOnLine: 'No active buses currently assigned to this line.',
			simulateStep: 'Step bus',
			autoSimOn: 'Auto-sim: On',
			autoSimOff: 'Auto-sim: Off',
			busDetailsTitle: 'Bus & Trip Details',
			stopDetailsTitle: 'Stop Arrival Estimate',
			driverLabel: 'Driver',
			vehicleLabel: 'Vehicle',
			seatsLabel: 'Available seats',
			statusLabel: 'Trip status',
			progressLabel: 'Simulated progress',
			nextStopLabel: 'Next stop',
			etaMinutes: 'min (simulated)',
			stopPassed: 'Passed by bus',
			noRunningBus: 'No running bus on this line right now.',
			tapOrHoldHint: 'Tap or hold a bus/stop on the map or list for details.',
			mapLoading: 'Loading interactive map...',
			mapFallbackTitle: 'Map preview unavailable',
			mapFallbackDesc:
				'WebGL or map tiles could not be loaded here. You can still inspect every stop, bus, and simulated ETA below.',
			fitRoute: 'Fit route',
			zoomStopsHint: 'Zoom in to reveal all stop markers',
			tileOfflineNote: 'Map tiles unreachable — showing route overlay'
		},
		intercity: {
			title: 'Intercity journeys',
			subtitle: 'Search sample routes between Algerian cities and choose your boarding stop.',
			fromLabel: 'From city',
			toLabel: 'To city',
			selectCityPlaceholder: 'Choose city...',
			searchCityPlaceholder: 'Search city or wilaya...',
			swapCities: 'Swap cities',
			sameCityError: 'Origin and destination cities must be different.',
			selectBothHint: 'Choose both origin and destination cities to view sample trips.',
			noTripsTitle: 'No matching sample trips',
			noTripsDesc:
				'Try Algiers Centre → Béjaïa Centre, Algiers Centre → Oran Centre, or Constantine Centre → Béjaïa Centre (or add a route in Admin).',
			matchingTrips: 'Matching sample trips',
			seatsAvailable: 'seats available',
			intermediateStops: 'intermediate stops',
			departure: 'Departure',
			plannedArrival: 'Planned arrival',
			backToSearch: 'Back to search',
			plannedVsSimulatedNote:
				'Planned schedule times are sample fixtures; live arrival estimates reflect local simulated progress.',
			plannedTimeLabel: 'Planned',
			simulatedEtaLabel: 'Simulated ETA',
			chooseBoardingStop: 'Select boarding stop (origin or intermediate)',
			boardingStopLabel: 'Boarding stop',
			waitHereButton: "I'll wait here",
			waitingConfirmedTitle: 'Waiting intent recorded locally',
			waitingConfirmedDesc:
				'Demonstration state only — not a ticket, reservation, or message to a real operator.',
			clearIntent: 'Clear intent',
			destinationOnlyHint: 'Final destination (disembark only)'
		},
		driver: {
			consoleTitle: 'Driver Trip Console',
			simulatedBanner:
				'Simulated trip telemetry — manual progress updates sync locally to Passenger views in this browser. No background GPS is used.',
			assignedTrips: 'Your assigned trips',
			noTripsTitle: 'No trips assigned',
			noTripsDesc: 'Ask the Admin workspace to assign a trip to this demo driver.',
			assignedVehicle: 'Assigned vehicle',
			routeLabel: 'Assigned route',
			currentStop: 'Current / passed stop',
			nextStop: 'Next stop',
			tripControls: 'Trip state controls',
			startTrip: 'Start trip',
			pauseTrip: 'Pause',
			resumeTrip: 'Resume',
			finishTrip: 'Finish trip',
			resetScheduled: 'Reset to scheduled',
			progressControl: 'Simulated route progress',
			stepBack: '-10%',
			stepForward: '+10%',
			nextStopJump: 'Advance to next stop',
			toggleMapPreview: 'Route map preview',
			hideMap: 'Hide map',
			showMap: 'Show map',
			profileTitle: 'Driver Profile',
			contactLabel: 'Dispatch contact (demo)',
			licenseLabel: 'Licence category',
			assignedCount: 'Assigned demonstration trips',
			coordinatesLabel: 'Simulated coordinates'
		},
		profile: {
			title: 'Profile & Settings',
			demoUserTitle: 'Demo Passenger Profile',
			demoUserSubtitle: 'Fixed frontend demonstration identity — no personal account data stored.',
			areaSection: 'Area & Location',
			urbanCardSection: 'Urban Card (Demo)',
			scanCardButton: 'Scan urban card',
			scanCardHint: 'Camera preview demonstration only — card format & fares are not implemented.',
			qrModalTitle: 'Scan urban card',
			qrModalDesc:
				'Camera permission is requested only when you tap below. Card validation, balance, and fare logic are intentionally not implemented in this phase.',
			startCamera: 'Start camera preview',
			stopCamera: 'Stop camera',
			cameraReady: 'Camera preview active (demonstration only — QR decoding not implemented).',
			cameraDenied:
				'Camera permission was denied or blocked. You can still use every SUTRAF feature without scanning.',
			cameraUnavailable: 'No camera device was detected in this browser environment.',
			cameraIdle: 'Camera is off. Tap "Start camera preview" to test optional permission UX.'
		},
		shell: {
			passengerIntercityReady:
				'Intercity journeys workspace shell active. City-to-city search, trip map, and boarding intent will appear here.',
			driverTripReady:
				'Driver trip workspace shell active. Assigned bus, route controls, and simulated trip progression will appear here.',
			driverProfileReady:
				'Driver profile shell active. Assigned demonstration driver details and vehicle summary will appear here.',
			adminOverviewReady:
				'Admin operations overview shell active. Fleet, route, and simulation summaries will appear here.',
			adminRoutesReady:
				'Admin route editor shell active. Interactive urban & intercity route and stop editing will appear here.',
			adminFleetReady:
				'Admin fleet & driver shell active. Mock bus, driver, and trip assignment tools will appear here.',
			adminMonitorReady:
				'Admin simulation monitor shell active. Active mock trip status and manual simulation controls will appear here.'
		},
		settings: {
			appearance: 'Appearance',
			theme: 'Theme',
			light: 'Light',
			dark: 'Dark',
			language: 'Language',
			english: 'English',
			arabic: 'العربية'
		}
	},
	ar: {
		app: {
			name: 'سوتراف',
			subtitle: 'عرض تجريبي للنقل العمومي الجزائري',
			demoNotice:
				'عرض واجهة أمامية تفاعلي يعتمد على بيانات محاكاة تجريبية محفوظة محلياً في هذا المتصفح.',
			switchRole: 'تبديل الدور',
			languageToggle: 'English',
			languageShort: 'EN',
			themeToDark: 'التبديل إلى الوضع الداكن',
			themeToLight: 'التبديل إلى الوضع الفاتح',
			loading: 'جاري التحميل...',
			emptyTitle: 'لا توجد عناصر للعرض حالياً',
			errorTitle: 'حدث خطأ ما',
			retry: 'إعادة المحاولة',
			back: 'رجوع',
			close: 'إغلاق',
			save: 'حفظ',
			cancel: 'إلغاء',
			simulated: 'محاكاة',
			sampleDemo: 'بيانات تجريبية',
			wilayaPrefix: 'ولاية'
		},
		landing: {
			heroTitle: 'اختر مساحة العمل التجريبية',
			heroBody:
				'استكشف تطبيق سوتراف من ثلاثة منظورات: تجربة المسافر، محاكاة رحلة السائق، وإدارة الخطوط والأسطول.',
			quickEnter: 'دخول مباشر',
			demoAccessTitle: 'بيانات الدخول التجريبية',
			demoAccessNote:
				'للعرض التقديمي فقط — هذه البيانات الثابتة تفصل بين مساحات العرض ولا تمثل نظام حماية حقيقياً.',
			usernameLabel: 'اسم المستخدم التجريبي',
			passwordLabel: 'كلمة المرور التجريبية',
			signInButton: 'فتح مساحة العمل بالبيانات',
			invalidCredentials:
				'بيانات غير صحيحة. جرّب passenger أو driver أو admin مع كلمة المرور sutraf-demo.',
			prefill: 'تعبئة',
			mobileFrameNote: 'يحافظ التطبيق على أبعاد الهاتف المحمول حتى على الشاشات الكبيرة.'
		},
		roles: {
			passenger: {
				badge: 'مسافر',
				title: 'تطبيق المسافر',
				description: 'تصفح الخطوط الحضرية والرحلات ما بين الولايات والمحطات وأوقات الوصول المحاكاة.'
			},
			driver: {
				badge: 'سائق',
				title: 'واجهة السائق',
				description: 'عرض الحافلة والرحلة المسندة، والتحكم في تقدم المسار المحاكى.'
			},
			admin: {
				badge: 'إدارة',
				title: 'استوديو العمليات',
				description: 'إنشاء وتعديل الخطوط الحضرية وما بين الولايات والمحطات والحافلات والسائقين.'
			}
		},
		nav: {
			passenger: {
				home: 'الرئيسية',
				urban: 'الحضري',
				intercity: 'بين المدن',
				profile: 'الحساب'
			},
			driver: {
				trip: 'الرحلة',
				profile: 'الملف'
			},
			admin: {
				overview: 'نظرة عامة',
				routes: 'الخطوط',
				fleet: 'الأسطول',
				monitor: 'المراقبة'
			}
		},
		area: {
			currentArea: 'المنطقة الحالية',
			changeArea: 'تغيير المنطقة',
			modalTitle: 'اختيار المدينة والولاية',
			modalDescription:
				'تحديد الموقع اختياري. يمكنك مطابقة أقرب مدينة تجريبية أو اختيار الولاية والمدينة يدوياً.',
			whyLocationTitle: 'لماذا الموقع اختياري',
			whyLocationBody:
				'عند السماح، تتم مطابقة إحداثيات المتصفح محلياً مع المدن التجريبية دون إرسالها لأي خادم.',
			detectButton: 'تحديد موقعي',
			detecting: 'جاري التحقق من الموقع...',
			statusGranted: 'تمت مطابقة الموقع',
			statusDenied: 'تم رفض الموقع — الاختيار اليدوي مفعل',
			statusUnavailable: 'الموقع غير متاح — الاختيار اليدوي مفعل',
			statusPrompt: 'اختيار يدوي',
			matchedNote: 'تمت مطابقة أقرب منطقة تجريبية',
			deniedNote:
				'تم رفض إذن الموقع في المتصفح. يمكنك الاستمرار باستخدام اختيار الولاية والمدينة يدوياً.',
			unavailableNote: 'خدمة الموقع غير متاحة حالياً. يرجى اختيار الولاية والمدينة يدوياً.',
			stepWilaya: '1. اختر الولاية',
			stepCity: '2. اختر المدينة / البلدية',
			searchWilaya: 'ابحث عن الولاية بالاسم أو الرمز...',
			searchCity: 'ابحث عن المدينة داخل الولاية المختارة...',
			noCitiesInWilaya: 'لا توجد مدن مسجلة في هذه الولاية.',
			applyArea: 'اعتماد المدينة المختارة'
		},
		passengerHome: {
			greeting: 'إلى أين تتجه اليوم؟',
			subGreeting: 'استكشف خطوط النقل الحضري والرحلات المحاكاة بين المدن.',
			urbanTitle: 'النقل الحضري',
			urbanDesc: 'خطوط المدينة والمحطات وأوقات الوصول المحاكاة',
			intercityTitle: 'رحلات بين المدن',
			intercityDesc: 'مسارات بين الولايات واختيار محطة الركوب',
			linesInCity: 'الخطوط الحضرية في هذه المدينة',
			viewAll: 'عرض الكل',
			noLinesTitle: 'لا توجد خطوط حضرية في هذه المدينة بعد',
			noLinesDesc:
				'جرّب التبديل إلى الجزائر الوسطى أو باب الزوار أو وهران أو قسنطينة، أو أضف خطاً من واجهة الإدارة.',
			switchToAlgiers: 'الانتقال إلى الجزائر الوسطى',
			nearbyStops: 'محطات تجريبية في هذه المدينة',
			popularIntercity: 'مسارات شائعة بين المدن',
			stopsCount: 'محطات',
			activeBuses: 'حافلات نشطة'
		},
		urban: {
			title: 'النقل الحضري',
			cityScope: 'في المدينة المختارة',
			allCitiesScope: 'كل المدن التجريبية',
			lineStatus: {
				active: 'نشط',
				limited: 'محدود',
				inactive: 'متوقف'
			},
			selectLineHint: 'اضغط على خط لمعاينة المحطات والحافلات المحاكاة والخريطة.',
			selectedLine: 'الخط المختار',
			backToLines: 'كل الخطوط',
			orderedStops: 'المحطات المرتبة',
			simulatedBuses: 'الحافلات المحاكاة على الخط',
			noBusesOnLine: 'لا توجد حافلات نشطة مسندة لهذا الخط حالياً.',
			simulateStep: 'تقديم الحافلة',
			autoSimOn: 'محاكاة تلقائية: مفعلة',
			autoSimOff: 'محاكاة تلقائية: متوقفة',
			busDetailsTitle: 'تفاصيل الحافلة والرحلة',
			stopDetailsTitle: 'تقدير الوصول للمحطة',
			driverLabel: 'السائق',
			vehicleLabel: 'المركبة',
			seatsLabel: 'المقاعد المتاحة',
			statusLabel: 'حالة الرحلة',
			progressLabel: 'التقدم المحاكى',
			nextStopLabel: 'المحطة القادمة',
			etaMinutes: 'دقيقة (محاكاة)',
			stopPassed: 'تجاوزتها الحافلة',
			noRunningBus: 'لا توجد حافلة قيد التشغيل على هذا الخط حالياً.',
			tapOrHoldHint: 'اضغط أو استمر بالضغط على حافلة أو محطة في الخريطة أو القائمة لعرض التفاصيل.',
			mapLoading: 'جاري تحميل الخريطة التفاعلية...',
			mapFallbackTitle: 'تعذر عرض الخريطة',
			mapFallbackDesc:
				'تعذر تحميل WebGL أو خرائط الخلفية حالياً. يمكنك متابعة تصفح المحطات والحافلات وأوقات الوصول أدناه.',
			fitRoute: 'ملاءمة المسار',
			zoomStopsHint: 'قرّب الخريطة لإظهار جميع المحطات',
			tileOfflineNote: 'تعذر تحميل خلفية الخريطة — يتم عرض طبقة المسار'
		},
		intercity: {
			title: 'رحلات بين المدن',
			subtitle: 'ابحث عن مسارات تجريبية بين المدن الجزائرية واختر محطة الركوب المناسبة.',
			fromLabel: 'من مدينة',
			toLabel: 'إلى مدينة',
			selectCityPlaceholder: 'اختر المدينة...',
			searchCityPlaceholder: 'ابحث عن المدينة أو الولاية...',
			swapCities: 'تبديل المدينتين',
			sameCityError: 'يجب أن تختلف مدينة الانطلاق عن مدينة الوصول.',
			selectBothHint: 'اختر مدينة الانطلاق والوصول لعرض الرحلات التجريبية المتاحة.',
			noTripsTitle: 'لا توجد رحلات مطابقة حالياً',
			noTripsDesc:
				'جرّب الجزائر الوسطى ← بجاية الوسطى، أو الجزائر الوسطى ← وهران الوسطى، أو قسنطينة الوسطى ← بجاية الوسطى.',
			matchingTrips: 'الرحلات التجريبية المطابقة',
			seatsAvailable: 'مقعداً متاحاً',
			intermediateStops: 'محطات وسيطة',
			departure: 'الانطلاق',
			plannedArrival: 'الوصول المخطط',
			backToSearch: 'العودة للبحث',
			plannedVsSimulatedNote:
				'الأوقات المخططة بيانات تجريبية ثابتة؛ التقديرات الحية تعكس التقدم المحاكى محلياً.',
			plannedTimeLabel: 'المخطط',
			simulatedEtaLabel: 'الوصول المحاكى',
			chooseBoardingStop: 'اختر محطة الركوب (نقطة البداية أو محطة وسيطة)',
			boardingStopLabel: 'محطة الركوب',
			waitHereButton: 'سأنتظر هنا',
			waitingConfirmedTitle: 'تم تسجيل نية الانتظار محلياً',
			waitingConfirmedDesc:
				'حالة عرض تجريبية فقط — لا تمثل تذكرة أو حجزاً أو إشعاراً لشركة نقل حقيقية.',
			clearIntent: 'إلغاء النية',
			destinationOnlyHint: 'الوجهة النهائية (نزول فقط)'
		},
		driver: {
			consoleTitle: 'لوحة تحكم السائق',
			simulatedBanner:
				'بيانات رحلة محاكاة — تحديثات التقدم اليدوية تظهر محلياً في واجهة المسافر ضمن نفس المتصفح. لا يتم استخدام GPS في الخلفية.',
			assignedTrips: 'رحلاتك المسندة',
			noTripsTitle: 'لا توجد رحلات مسندة',
			noTripsDesc: 'يمكنك إسناد رحلة لهذا السائق التجريبي من واجهة الإدارة.',
			assignedVehicle: 'الحافلة المسندة',
			routeLabel: 'المسار المسند',
			currentStop: 'المحطة الحالية / المجتازة',
			nextStop: 'المحطة القادمة',
			tripControls: 'التحكم في حالة الرحلة',
			startTrip: 'بدء الرحلة',
			pauseTrip: 'إيقاف مؤقت',
			resumeTrip: 'استئناف',
			finishTrip: 'إنهاء الرحلة',
			resetScheduled: 'إعادة لوضع مجدول',
			progressControl: 'تقدم المسار المحاكى',
			stepBack: '-10%',
			stepForward: '+10%',
			nextStopJump: 'الانتقال للمحطة التالية',
			toggleMapPreview: 'معاينة خريطة المسار',
			hideMap: 'إخفاء الخريطة',
			showMap: 'إظهار الخريطة',
			profileTitle: 'ملف السائق',
			contactLabel: 'جهة الاتصال (تجريبي)',
			licenseLabel: 'فئة الرخصة',
			assignedCount: 'الرحلات التجريبية المسندة',
			coordinatesLabel: 'الإحداثيات المحاكاة'
		},
		profile: {
			title: 'الحساب والإعدادات',
			demoUserTitle: 'ملف مسافر تجريبي',
			demoUserSubtitle: 'هوية عرض ثابتة في الواجهة — لا يتم حفظ أي بيانات شخصية حقيقية.',
			areaSection: 'المنطقة والموقع',
			urbanCardSection: 'البطاقة الحضرية (تجريبي)',
			scanCardButton: 'مسح البطاقة الحضرية',
			scanCardHint: 'عرض تجريبي للكاميرا فقط — لم يتم تنفيذ تنسيق البطاقة أو التسعير.',
			qrModalTitle: 'مسح البطاقة الحضرية',
			qrModalDesc:
				'يتم طلب إذن الكاميرا فقط عند الضغط أدناه. التحقق من البطاقة والرصيد والتسعير غير منفذة عمداً في هذه المرحلة.',
			startCamera: 'تشغيل معاينة الكاميرا',
			stopCamera: 'إيقاف الكاميرا',
			cameraReady: 'معاينة الكاميرا نشطة (عرض تجريبي فقط — فك تشفير QR غير منفذ).',
			cameraDenied: 'تم رفض أو حظر إذن الكاميرا. يمكنك استخدام جميع ميزات سوتراف بدون مسح البطاقة.',
			cameraUnavailable: 'لم يتم العثور على كاميرا في بيئة المتصفح هذه.',
			cameraIdle: 'الكاميرا متوقفة. اضغط على "تشغيل معاينة الكاميرا" لتجربة طلب الإذن الاختياري.'
		},
		shell: {
			passengerIntercityReady:
				'هيكل النقل بين المدن جاهز. سيظهر هنا البحث بين المدن وخريطة الرحلة وتأكيد الانتظار.',
			driverTripReady:
				'هيكل لوحة السائق جاهز. ستظهر هنا الحافلة المسندة وأدوات التحكم في تقدم الرحلة.',
			driverProfileReady:
				'هيكل ملف السائق جاهز. ستظهر هنا بيانات السائق التجريبي والحافلة المسندة.',
			adminOverviewReady:
				'هيكل النظرة العامة للإدارة جاهز. ستظهر هنا ملخصات الخطوط والأسطول والمحاكاة.',
			adminRoutesReady: 'هيكل محرر الخطوط جاهز. سيظهر هنا إنشاء وتعديل الخطوط والمحطات.',
			adminFleetReady:
				'هيكل إدارة الأسطول جاهز. ستظهر هنا أدوات الحافلات والسائقين وإسناد الرحلات.',
			adminMonitorReady: 'هيكل مراقبة المحاكاة جاهز. ستظهر هنا حالات الرحلات وأزرار التحكم اليدوي.'
		},
		settings: {
			appearance: 'المظهر',
			theme: 'السمة',
			light: 'فاتح',
			dark: 'داكن',
			language: 'اللغة',
			english: 'English',
			arabic: 'العربية'
		}
	}
};
