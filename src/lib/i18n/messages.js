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
			simulated: 'Simulated'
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
		shell: {
			passengerHomeReady:
				'Passenger workspace shell active. Area selection, home previews, and profiles will appear here.',
			passengerUrbanReady:
				'Urban transport workspace shell active. City bus lines and interactive MapLibre route view will appear here.',
			passengerIntercityReady:
				'Intercity journeys workspace shell active. City-to-city search, trip map, and boarding intent will appear here.',
			passengerProfileReady:
				'Passenger profile & settings shell active. Theme, language, area preferences, and QR card demo will appear here.',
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
			simulated: 'محاكاة'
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
		shell: {
			passengerHomeReady:
				'هيكل الصفحة الرئيسية للمسافر جاهز. سيظهر هنا اختيار المنطقة ومعاينات الخطوط.',
			passengerUrbanReady:
				'هيكل النقل الحضري جاهز. ستظهر هنا خطوط الحافلات وخريطة المسار التفاعلية.',
			passengerIntercityReady:
				'هيكل النقل بين المدن جاهز. سيظهر هنا البحث بين المدن وخريطة الرحلة وتأكيد الانتظار.',
			passengerProfileReady:
				'هيكل الحساب والإعدادات جاهز. ستظهر هنا إعدادات المظهر واللغة والمنطقة وبطاقة QR.',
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
