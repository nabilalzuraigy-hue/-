import { DtcEntry, EngineType, VehicleBrand, VehicleModel } from '../types/hiace';
import { OTHER_VEHICLES_DTC_DATABASE } from './otherVehiclesDtc';

type RawHiaceDtcEntry = Omit<DtcEntry, 'brand' | 'model'>;

const HIACE_RAW_DTC_DATABASE: RawHiaceDtcEntry[] = [
  // === FUEL PRESSURE & DIESEL COMMON RAIL (P0087, P0088, P0093, P0190-P0193) ===
  {
    code: 'P0087',
    system: 'محرك',
    modelYear: '2005-2018',
    yearStart: 2005,
    yearEnd: 2018,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط الديزل في المسطرة ضعيف',
    descriptionAr: 'ضغط الديزل داخل ماصورة المسطرة أقل من المطلوب أثناء التشغيل أو المشي، فيضعف العزم أو يطفي الباص.',
    possibleCausesAr: [
      'فلتر الديزل مقفل بالوسخ والماء أو سحب هواء من مضخة التحضير',
      'صمام التحكم SCV في طرمبة الديزل معلق أو ضعيف',
      'تهريب راجع زائد من أحد البخاخات أو بلف المسطرة فاتح'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فلتر الديزل أولاً والليات من التنسيم، ثم افحص فيش صمام SCV وضغط الراجع للبخاخات قبل تغيير الطرمبة.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0087',
    system: 'محرك',
    modelYear: '2005-2018',
    yearStart: 2005,
    yearEnd: 2018,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط الديزل في المسطرة ضعيف (1KD)',
    descriptionAr: 'كمبيوتر الديزل سجل انخفاض ضغط الديزل المشترك عن الحد المطلوب لحمل المحرك.',
    possibleCausesAr: [
      'فلتر الديزل مقفل أو دخول هواء في خط السحب',
      'بلف SCV في طرمبة الضغط العالي متسخ أو تالف',
      'ضعف في طرمبة الضغط العالي أو تهريب راجع من البخاخات'
    ],
    severity: 'خطير',
    recommendedActionAr: 'ابدأ بفحص فلتر الديزل وقياس ضغط السحب والراجع، ولا تغير طرمبة إلا بعد فحص بلف SCV.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0087',
    system: 'محرك',
    modelYear: '2015-2026',
    yearStart: 2015,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط الديزل في المسطرة ضعيف (1GD)',
    descriptionAr: 'ضغط الديزل في مسطرة الحقن أقل من القيمة المطلوبة في محرك 1GD-FTV الحديث.',
    possibleCausesAr: [
      'انسداد فلتر الديزل الأساسي أو الثانوي بالوسخ',
      'خلل في صمام تنظيم الضغط أو حساس ضغط المسطرة',
      'تهريب في بخاخ أو ضعف في طرمبة الضغط العالي'
    ],
    severity: 'خطير',
    recommendedActionAr: 'راقب ضغط المسطرة في البيانات الحية، وافحص الفلتر وفيش حساس المسطرة قبل أي تغيير.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_filter'
  },
  {
    code: 'P0087',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'ضغط طرمبة البترول ضعيف',
    descriptionAr: 'ضغط البترول الواصل لبخاخات المحرك البترول أقل من الطبيعي، مما يسبب تقطيع أو صعوبة تشغيل.',
    possibleCausesAr: [
      'طرمبة البترول داخل الخزان ضعيفة أو فحمتها منتهية',
      'صفاية البترول داخل الخزان مقفلة بالأوساخ',
      'منظم ضغط البترول خربان أو ليات الطرمبة داخل الخزان تهرب'
    ],
    severity: 'خطير',
    recommendedActionAr: 'قس ضغط البترول بساعة الضغط وافحص فيش الطرمبة والصفاية قبل شراء طرمبة جديدة.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0088',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'ضغط الوقود في المسطرة عالي زيادة',
    descriptionAr: 'ضغط الوقود ارتفع أكثر من اللازم داخل المسطرة وقد يسبب صوت طرقعة في الديزل أو يطفي المحرك لحمايته.',
    possibleCausesAr: [
      'صمام التحكم في الطرمبة SCV معلق على الوضع المفتوح',
      'بلف تنسيم المسطرة مقفل بالوسخ أو خربان',
      'عطل في حساس ضغط المسطرة أو التماس في سلكه'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش وحساس ضغط المسطرة وأسلاك صمام الطرمبة قبل فك الطرمبة.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0093',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'تهريب كبير في نظام الديزل',
    descriptionAr: 'الكمبيوتر لاحظ هبوط سريع جداً في ضغط الديزل وكأنه يوجد تهريب ديزل خارجي أو داخلي كبير.',
    possibleCausesAr: [
      'تهريب ظاهر من مواسير الديزل أو وصلات المسطرة',
      'تلف جلد بلف التنفيس في المسطرة أو رجوع ديزل عالي من بخاخ',
      'خلل في صمام SCV أو انسداد مفاجئ في خط الديزل'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص المواسير بالنظر من التهريب، ثم اختبر راجع البخاخات وصمام الأمان في المسطرة.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0093',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'تهريب كبير في نظام الديزل (2KD)',
    descriptionAr: 'الكمبيوتر رصد تسريب أو هبوط حاد في ضغط مسطرة الديزل مما يضعف السحب.',
    possibleCausesAr: [
      'صامولة ماسورة ديزل محلولة أو تهريب تحت الغطاء',
      'بخاخ يرجع ديزل زيادة للراجع',
      'فلتر ديزل مقفل أو بلف مسطرة فاتح'
    ],
    severity: 'خطير',
    recommendedActionAr: 'تأكد من عدم وجود تهريب ديزل خارجي ثم افحص راجع البخاخات الأربعة.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0190',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في دائرة حساس ضغط المسطرة',
    descriptionAr: 'إشارة حساس ضغط الوقود في المسطرة مقطوعة أو غير مستقرة.',
    possibleCausesAr: [
      'فيش حساس ضغط المسطرة مرخي أو متآكل',
      'قطع أو تماس في ضفيرة الحساس القريبة من المحرك',
      'تلف حساس ضغط المسطرة نفسه'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش وأسلاك حساس المسطرة أولاً وتأكد من وصول 5 فولت قبل تغييره.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0191',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'قراءة حساس ضغط المسطرة خارج النطاق الطبيعي',
    descriptionAr: 'قراءة الحساس لا تطابق الضغط الفعلي أو تتذبذب بشكل غير طبيعي.',
    possibleCausesAr: [
      'فلتر الوقود مقفل ويسبب تذبذب الضغط',
      'ضعف في الفيش أو سلك حساس المسطرة',
      'بلف المسطرة أو الحساس نفسه متسخ أو تالف'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'نظف الفيش وافحص فلتر الوقود وراقب القراءة في البيانات الحية.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_filter'
  },
  {
    code: 'P0192',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فولت حساس ضغط المسطرة منخفض جداً',
    descriptionAr: 'الكمبيوتر يستلم فولت منخفض جداً من حساس ضغط المسطرة.',
    possibleCausesAr: [
      'التماس في سلك الإشارة مع الأرضي',
      'انقطاع في خط تغذية 5 فولت للحساس',
      'عطل داخلي في حساس ضغط المسطرة'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص الأسلاك بالملتيميتر وتأكد من سلامة الفيش قبل تبديل الحساس.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0193',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فولت حساس ضغط المسطرة مرتفع جداً',
    descriptionAr: 'الكمبيوتر يستلم فولت عالي مستمر من حساس ضغط الوقود.',
    possibleCausesAr: [
      'انقطاع في السلك الأرضي للحساس أو الفيش مفصول',
      'التماس سلك الإشارة مع خط كهرباء 5 فولت أو 12 فولت',
      'تلف حساس ضغط المسطرة'
    ],
    severity: 'خطير',
    recommendedActionAr: 'تأكد من تركيب الفيش بإحكام وافحص خط الأرضي للحساس.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },

  // === AIRFLOW, SENSORS & MIXTURE (P0100-P0172) ===
  {
    code: 'P0100',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'انقطاع أو خلل في دائرة حساس الهواء (MAF)',
    descriptionAr: 'حساس الهواء لا يرسل إشارة صحيحة للكمبيوتر عن كمية الهواء الداخلة للمحرك.',
    possibleCausesAr: [
      'فيش حساس الهواء مفصول أو أسلاكه مقطوعة عند العلبة',
      'تلف فيوز تغذية حساس الهواء',
      'اتساخ شديد أو عطل في حساس الهواء نفسه'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'تأكد من الفيش والفيوزات أولاً، وجرب تنظيف الحساس بمنظف إلكترونيات خاص.',
    verificationStatus: 'مؤكد',
    partId: 'maf_sensor'
  },
  {
    code: 'P0101',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'قراءة حساس الهواء غير منطقية',
    descriptionAr: 'كمية الهواء المقاسة لا تتوافق مع سرعة المحرك وفتحة الدعسة.',
    possibleCausesAr: [
      'فلتر الهواء مقفل بالتراب أو خرطوم الهواء مشقوق بعد الحساس',
      'حساس الهواء وسخ بالزيت والغبار',
      'في الديزل: بلف EGR مفتوح زيادة أو تهريب هواء التيربو'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فلتر الهواء والخرطوم من الشقوق، ونظف حساس الهواء بلطف.',
    verificationStatus: 'مؤكد',
    partId: 'maf_sensor'
  },
  {
    code: 'P0102',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'إشارة حساس الهواء منخفضة جداً',
    descriptionAr: 'الكمبيوتر يقرأ دخول هواء قليل جداً أو فولت منخفض من الحساس.',
    possibleCausesAr: [
      'تلف حساس الهواء أو اتساخ الشريحة الداخلية',
      'التماس أو ضعف توصيل في سلك إشارة الحساس',
      'انسداد شديد في مجرى الهواء قبل التيربو أو الثروتل'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش وتغذية الكهرباء للحساس ونظف مجرى الهواء.',
    verificationStatus: 'مؤكد',
    partId: 'maf_sensor'
  },
  {
    code: 'P0110',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس حرارة الهواء الداخل (IAT)',
    descriptionAr: 'حساس حرارة الهواء المدمج مع حساس الهواء يعطي قراءة خاطئة أو مقطوعة.',
    possibleCausesAr: [
      'فيش حساس الهواء غير مركب جيداً أو أحد الأطراف مكسور',
      'سلك حساس حرارة الهواء مقطوع في الضفيرة',
      'تلف الحساس الداخلي'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص أسلاك الفيش الخماسية لحساس الهواء وتأكد من درجة الحرارة في البيانات الحية.',
    verificationStatus: 'مؤكد',
    partId: 'maf_sensor'
  },
  {
    code: 'P0115',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في دائرة حساس حرارة ماء المحرك',
    descriptionAr: 'إشارة حرارة الرديتر غير مستقرة وقد تسبب صعوبة تشغيل الصباح أو تشغيل المراوح مستمر.',
    possibleCausesAr: [
      'فيش حساس الحرارة مرخي أو عليه صدأ من تهريب ماء',
      'قطع في سلك الحساس',
      'تلف حساس حرارة الماء نفسه'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فيش حساس الحرارة في كوع الماء وتأكد من القراءة في البيانات الحية.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0117',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فولت حساس حرارة الماء منخفض (قراءة حرارة عالية جداً)',
    descriptionAr: 'الكمبيوتر يقرأ حرارة مرتفعة جداً بشكل غير حقيقي بسبب التماس في الدائرة.',
    possibleCausesAr: [
      'التماس سلك حساس الحرارة مع جسم المحرك',
      'تلف حساس حرارة الماء الداخلي',
      'عطل نادر في دائرة الكمبيوتر'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افصل الفيش وراقب تغير القراءة، وافحص السلك من الاحتكاك.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0118',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فولت حساس حرارة الماء مرتفع (دائرة مفتوحة)',
    descriptionAr: 'فيش حساس الحرارة مفصول أو مقطوع السلك فيقرأ الكمبيوتر برودة شديدة دائماً.',
    possibleCausesAr: [
      'فيش حساس الحرارة مفصول أو غير مكبوس',
      'انقطاع أحد السلكين في الضفيرة',
      'عطل حساس حرارة الماء'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'تأكد من كبس الفيش وسلامة السلكين.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0120',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس فتحة الثروتل (البوابة / TPS)',
    descriptionAr: 'الكمبيوتر لا يقرأ زاوية فتح بوابة الهواء بشكل متناسق مما قد يضعف الدعسة.',
    possibleCausesAr: [
      'توسخ بوابة الثروتل بالكربون أو تعليقها',
      'رخاوة في فيش بوابة الثروتل أو تآكل أسلاكه',
      'تلف حساس البوابة الداخلي'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش والأسلاك ونظف البوابة قبل تبديل وحدة الثروتل.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0121',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'أداء حساس الثروتل غير متطابق',
    descriptionAr: 'إشارة حساس البوابة لا تتطابق مع إشارة حساس الهواء وحمل المحرك.',
    possibleCausesAr: [
      'تراكم كربون ثقيل حول فراشة الثروتل',
      'ضعف التوصيل في فيش الثروتل',
      'خلل في حساس البوابة أو دعسة البنزين'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'نظف بوابة الثروتل وافحص الفيش ومسح الكود بعد التنظيف.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0130',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في حساس الأكسجين الأول (بنك 1 حساس 1)',
    descriptionAr: 'حساس الشكمان الأمامي في الهايس البترول لا يعطي إشارة صحيحة لوزن البترول.',
    possibleCausesAr: [
      'تلف حساس الأكسجين الأمامي بسبب رداءة البترول أو العمر',
      'قطع أو احتراق في سلك الحساس الملامس للشكمان',
      'تنسيم هواء في قزوز الشكمان قبل الحساس'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص أسلاك الحساس أسفل الباص وتأكد من عدم وجود تنسيم في القزوز.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0133',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'بطء استجابة حساس الأكسجين الأمامي',
    descriptionAr: 'حساس الأكسجين يتأخر في تغيير القراءة مما يرفع استهلاك البترول.',
    possibleCausesAr: [
      'حساس الأكسجين متسخ بالكربون أو ضعيف',
      'تنسيم هواء بسيط في الشكمان قبل الحساس',
      'خلل في وزن خليط البترول من البخاخات أو ضغط الطرمبة'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص التنسيم في الشكمان وقراءة الحساس الحية قبل التبديل.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0135',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'عطل سخان حساس الأكسجين الأمامي',
    descriptionAr: 'الدائرة الكهربائية المسؤولة عن تسخين حساس الأكسجين الصباح مفصولة أو محروقة.',
    possibleCausesAr: [
      'احتراق سخان حساس الأكسجين الداخلي',
      'فيوز سخان الحساس مضروب أو قطع في السلك',
      'تآكل أو رطوبة في فيش الحساس تحت الباص'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص مقاومة سخان الحساس والفيوز قبل شراء حساس جديد.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0171',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خليط البترول والهواء ضعيف، الهواء أكثر من البترول',
    descriptionAr: 'المحرك البترول يأخذ هواء زيادة أو بترول أقل من اللازم، فيضعف السحب وتسخن المكينة.',
    possibleCausesAr: [
      'تنسيم هواء من ليات الثلاجة أو خرطوم الفاكيوم المشقوق',
      'ضعف طرمبة البترول أو اتساخ فلتر البترول أو البخاخات',
      'اتساخ حساس الهواء MAF فيقرأ هواء أقل من الواقع'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص ليات الهواء والثلاجة من أي تنسيم، وقس ضغط البترول ونظف حساس الهواء.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0172',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خليط البترول والهواء غني زيادة، البترول أكثر من الهواء',
    descriptionAr: 'المحرك يأخذ بترول زيادة عن اللازم، وتظهر ريحة بترول ودخان أسود مع صرفية عالية.',
    possibleCausesAr: [
      'فلتر الهواء مقفل بالتراب أو حساس الهواء خربان',
      'بخاخ بترول يهرب أو لا يقفل مضبوط',
      'ضغط طرمبة البترول عالي أو حساس الأكسجين معلق على قراءة ضعيفة'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فلتر الهواء أولاً وقراءة حساس الهواء وحساس الحرارة وبخاخات البترول.',
    verificationStatus: 'مؤكد',
    partId: 'air_filter'
  },

  // === INJECTOR CIRCUITS & CYLINDER BALANCE (P0200-P0272) ===
  {
    code: 'P0200',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل عام في دائرة كهرباء البخاخات',
    descriptionAr: 'مشكلة في تغذية الكهرباء أو مشغل البخاخات EDU في الديزل أو الضفيرة المشتركة.',
    possibleCausesAr: [
      'فيش أو ضفيرة البخاخات مرتخية أو فيها التماس',
      'ضعف في كمبيوتر البخاخات EDU (مشهور في 1KD/2KD) أو فيوز البخاخات',
      'أحد البخاخات عامل شورت كهربائي داخلي'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيوز وفيش البخاخات ومقوي البخاخات EDU بالملتيميتر.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0201',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في دائرة البخاخ رقم 1',
    descriptionAr: 'انقطاع أو تماس في سلك أو ملف البخاخ رقم 1 فيتوقف البستم الأول عن العمل الصحيح.',
    possibleCausesAr: [
      'فيش البخاخ رقم 1 مرخي أو مكسور قفله',
      'قطع في سلك البخاخ داخل الضفيرة فوق المكينة',
      'احتراق ملف البخاخ رقم 1 الداخلي'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش وأسلاك البخاخ رقم 1 وقس مقاومته قبل فك البخاخ.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0202',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في دائرة البخاخ رقم 2',
    descriptionAr: 'انقطاع أو تماس في كهرباء البخاخ رقم 2 يؤدي لرجفة واضحة وضعف عزم.',
    possibleCausesAr: [
      'ارتخاء فيش البخاخ رقم 2 أو اتساخه بالزيت',
      'انقطاع في ضفيرة البخاخ رقم 2',
      'عطل كهربائي في البخاخ رقم 2'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش البخاخ رقم 2 وأسلاكه جيداً قبل تغييره.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0203',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في دائرة البخاخ رقم 3',
    descriptionAr: 'الكمبيوتر رصد انقطاع أو شورت في دائرة البخاخ رقم 3.',
    possibleCausesAr: [
      'فيش البخاخ رقم 3 مفصول أو غير ثابت',
      'احتكاك أو قطع في سلك البخاخ رقم 3',
      'تلف ملف البخاخ رقم 3'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص الفيش والسلك من فوق غطاء البلوف وقس مقاومة البخاخ.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0204',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في دائرة البخاخ رقم 4',
    descriptionAr: 'الكمبيوتر رصد انقطاع أو شورت في دائرة البخاخ رقم 4.',
    possibleCausesAr: [
      'فيش البخاخ رقم 4 مرخي أو رطب بالزيت',
      'قطع في سلك الضفيرة للبخاخ رقم 4',
      'تلف ملف البخاخ رقم 4'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش البخاخ رقم 4 والضفيرة ثم اختبر البخاخ.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0234',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط التيربو زائد عن الحد (Overboost)',
    descriptionAr: 'التيربو يضغط هواء أكثر من اللازم فيدخل الكمبيوتر في وضع الأمان ويضعف الباص.',
    possibleCausesAr: [
      'ثقل أو وسخ في ريش التيربو المتغيرة VNT فتعلق مفتوحة',
      'خلل في موتور التيربو أو صمام الفاكيوم',
      'انسداد في لي حساس ضغط التيربو MAP أو تلف الحساس'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص حركة ذراع التيربو باليد وليات حساس التيربو قبل فك التيربو.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0263',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضعف مساهمة البستم رقم 1 (بخاخ 1)',
    descriptionAr: 'البستم الأول أضعف من باقي البساتم في التوازن، غالباً بسبب بخاخ 1 أو ضعف ضغط البستم.',
    possibleCausesAr: [
      'اتساخ أو خلل في بخاخ الديزل رقم 1 أو عدم برمجة كود البخاخ',
      'ضعف ضغط الكبس في البستم رقم 1 (شنبر أو بلوف)',
      'هواء في خط الديزل أو تآكل وردة النحاس تحت البخاخ'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص قراءة تعويض البخاخات وتأكد من برمجة كود البخاخ 30 حرف، ثم افحص كبس البستم.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0266',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضعف مساهمة البستم رقم 2 (بخاخ 2)',
    descriptionAr: 'البستم الثاني لا يعطي نفس قوة الدوران مثل الباقين.',
    possibleCausesAr: [
      'تلف أو توسخ بخاخ رقم 2 أو كود تعويض غير مبرمج',
      'تآكل وردة النحاس أو تسريب كبس حول البخاخ رقم 2',
      'ضعف ميكانيكي في البستم رقم 2'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'اختبر بخاخ 2 وبرمجته أولاً وتأكد من سلامة وردة البخاخ.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0269',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضعف مساهمة البستم رقم 3 (بخاخ 3)',
    descriptionAr: 'توازن البستم الثالث ضعيف عند الدوران البطيء أو التسارع.',
    possibleCausesAr: [
      'انسداد أو تلف بخاخ الديزل رقم 3',
      'عدم مطابقة كود التعويض المبرمج في الكمبيوتر',
      'ضعف ضغط الكبس في البستم رقم 3'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'راجع كود البخاخ رقم 3 وبرمجته، وافحص البخاخ على ماكينة الاختبار.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0272',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضعف مساهمة البستم رقم 4 (بخاخ 4)',
    descriptionAr: 'البستم الرابع ضعيف مقارنة ببقية البساتم في المحرك.',
    possibleCausesAr: [
      'تلف بخاخ الديزل رقم 4 أو احتياجه تنظيف وبرمجة',
      'وردة النحاس محروقة أو تسريب ضغط',
      'ضعف كبس في البستم رقم 4'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'اختبر البخاخ رقم 4 وتأكد من برمجة كوده الجديد.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0299',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط التيربو ضعيف (Underboost)',
    descriptionAr: 'التيربو لا يعطي هواء كافي للمحرك عند الدعسة، فيضعف الباص جداً في الطلوع.',
    possibleCausesAr: [
      'شق أو فلتة في خراطيم التيربو أو مبرد الهواء الإنتركولر',
      'عطل في محرك التيربو المتغير أو صمام التحكم بالفاكيوم',
      'تلف ريش التيربو أو انسداد دبة الشكمان في الموديلات المزودة بـ DPF'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص كل خراطيم التيربو والإنتركولر من الشقوق والتسريب قبل فك التيربو.',
    verificationStatus: 'مؤكد',
    partId: 'air_filter'
  },
  {
    code: 'P0299',
    system: 'محرك',
    modelYear: '2015-2026',
    yearStart: 2015,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط التيربو ضعيف (1GD)',
    descriptionAr: 'هواء التيربو أقل من المطلوب في محرك 1GD-FTV الحديث.',
    possibleCausesAr: [
      'تهريب هواء في خراطيم الإنتركولر أو ثلاجة الهواء',
      'دبة الشكمان مقفلة بالدخان وتخنق التيربو',
      'تعليق موتور التيربو الإلكتروني'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الخراطيم ونسبة انسداد دبة الشكمان وموتور التيربو.',
    verificationStatus: 'مؤكد',
    partId: 'dpf_filter'
  },

  // === IGNITION, MISFIRES & CRANK/CAM (P0300-P0380) ===
  {
    code: 'P0300',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع عشوائي في أكثر من بستم (Misfire)',
    descriptionAr: 'الشرارة أو الاحتراق غير منتظم في عدة بساتم، فالباص يرج ويتقطع خاصة عند التحميل.',
    possibleCausesAr: [
      'البواجي تعبانة أو مقاس فتحتها واسع أو عليها زيت',
      'ضعف ضغط طرمبة البترول أو اتساخ البخاخات',
      'تنسيم هواء في ثلاجة المحرك أو ضعف أكثر من كويل'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص البواجي والكويلات وضغط البترول قبل ما يخرب دبة الشكمان.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0301',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع في البستم رقم 1',
    descriptionAr: 'البستم رقم 1 لا يحرق البترول بشكل منتظم.',
    possibleCausesAr: [
      'تلف البوجي أو الكويل رقم 1',
      'اتساخ أو عطل في بخاخ رقم 1',
      'ضعف ضغط البستم رقم 1 أو تسريب زيت على البوجي'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'بدل الكويل رقم 1 مع رقم 2؛ إذا انتقل العطل لرقم 2 فالكويل هو الخربان.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0302',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع في البستم رقم 2',
    descriptionAr: 'البستم رقم 2 يتقطع أو لا يحرق بشكل كامل.',
    possibleCausesAr: [
      'بوجي أو كويل رقم 2 خربان',
      'بخاخ البترول رقم 2 مقفل أو ضعيف',
      'تلف وجه غطاء البلوف وتسريب زيت للبوجي'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'بدل مكان الكويل والبوجي وتأكد من نظافة البئر من الزيت.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0303',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع في البستم رقم 3',
    descriptionAr: 'عدم انتظام الاحتراق في البستم رقم 3.',
    possibleCausesAr: [
      'بوجي رقم 3 محروق أو كويل 3 يهرب شرارة',
      'انسداد في بخاخ رقم 3',
      'خلل في فيش الكويل رقم 3'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص البوجي والكويل رقم 3 وأسلاك الفيش.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0304',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع في البستم رقم 4',
    descriptionAr: 'عدم انتظام الاحتراق في البستم رقم 4.',
    possibleCausesAr: [
      'تلف البوجي أو الكويل رقم 4',
      'خلل في بخاخ البترول رقم 4',
      'ضعف ضغط الكبس أو تنسيم في البستم الرابع'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'انقل كويل 4 لبستم آخر للتأكد قبل شراء قطعة جديدة.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0335',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'عطل في دائرة حساس الكرنك',
    descriptionAr: 'الكمبيوتر فقد إشارة دوران عمود الكرنك، فيطفي الباص أو يدور سلف بدون تشغيل.',
    possibleCausesAr: [
      'تلف حساس الكرنك أو انقطاع سلكه أسفل المكينة',
      'فيش حساس الكرنك مرخي أو متوسخ بالزيت',
      'كسر أو وسخ في سنون ترس الكرنك أو خلل في سير التايمنج'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش وأسلاك حساس الكرنك أسفل المحرك وتأكد من سلامة الحساس.',
    verificationStatus: 'مؤكد',
    partId: 'ckp_sensor'
  },
  {
    code: 'P0340',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'عطل في حساس الكامات (عمود التايمنج)',
    descriptionAr: 'إشارة حساس الكامات مقطوعة أو متأخرة عن الكرنك، فيتأخر التشغيل أو يضعف الباص.',
    possibleCausesAr: [
      'تلف حساس الكامات أو فيشه مرخي',
      'ارتخاء أو نطة في سير أو جنزير التايمنج',
      'قطع في سلك الحساس'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص الفيش وسلامة التايمنج قبل تغيير الحساس.',
    verificationStatus: 'مؤكد',
    partId: 'ckp_sensor'
  },
  {
    code: 'P0351',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في دائرة الكويل رقم 1',
    descriptionAr: 'مشكلة كهربائية بين الكمبيوتر والكويل رقم 1.',
    possibleCausesAr: [
      'عطل في كويل الإشعال رقم 1',
      'قطع أو رخاوة في فيش الكويل رقم 1',
      'خلل نادر في مخرج الكمبيوتر'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فيش الكويل وجرب تبديل الكويل مع بستم ثاني.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0352',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في دائرة الكويل رقم 2',
    descriptionAr: 'مشكلة كهربائية في كويل البستم الثاني.',
    possibleCausesAr: [
      'تلف الكويل رقم 2',
      'فيش الكويل مكسور أو سلكه مقطوع',
      'ضعف في خط التغذية المشترك للكويلات'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش وبدل الكويل للتأكد.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0353',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في دائرة الكويل رقم 3',
    descriptionAr: 'مشكلة كهربائية في كويل البستم الثالث.',
    possibleCausesAr: [
      'تلف الكويل رقم 3',
      'تآكل أو انقطاع سلك فيش الكويل 3',
      'ماس كهربائي في ضفيرة الكويلات'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش والسلك وجرب كويل سليم.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0354',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في دائرة الكويل رقم 4',
    descriptionAr: 'مشكلة كهربائية في كويل البستم الرابع.',
    possibleCausesAr: [
      'عطل كويل الإشعال رقم 4',
      'فيش الكويل غير ثابت أو سلكه مجروح',
      'تأثير حرارة عالية على الكويل الخلفي'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش والأسلاك وبدل الكويل إذا ثبت عطله.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0380',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'خلل في دائرة سخانات الديزل (Glow Plugs)',
    descriptionAr: 'سخانات التشغيل الصباحي لا تعمل فتتأخر السيارة في التشغيل في البرد.',
    possibleCausesAr: [
      'احتراق واحدة أو أكثر من شمعات تسخين الديزل',
      'عطل كتاوت السخانات أو فيوزها الرئيسي',
      'تآكل في سلك التوصيل المعدني فوق السخانات'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص الكتاوت ووصول 12 فولت عند تشغيل المفتاح، ثم اختبر كل سخان بالملتيميتر.',
    verificationStatus: 'مؤكد'
  },

  // === EGR, CATALYTIC, EVAP, SPEED, FUEL PUMP RELAY (P0400-P0629) ===
  {
    code: 'P0400',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'خلل في تدفق نظام تدوير العادم (EGR)',
    descriptionAr: 'كمية غازات العادم الراجعة عبر بلف EGR غير صحيحة بسبب تراكم السخام.',
    possibleCausesAr: [
      'انسداد بلف EGR ومجاري الثلاجة بالكربون والزيت',
      'تعليق صمام EGR أو تلف حساس فتحته',
      'انسداد لي الفاكيوم أو ضعف طرمبة الفاكيوم'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'نظف بلف EGR ومجاري الثلاجة من السخام وافحص ليات الهواء.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0401',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'تدفق نظام EGR ضعيف (مقفل بالكربون)',
    descriptionAr: 'بلف EGR أو الماسورة الخاصة به مقفلة بالسخام ولا تمرر الغازات المطلوبة.',
    possibleCausesAr: [
      'انسداد ممرات EGR بالكربون الثقيل',
      'صمام EGR لا يفتح بسبب عطل كهربائي أو فاكيوم',
      'خلل في حساس فرق الضغط أو حساس الهواء'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'نظف البلف والمواسير جيداً وتأكد من حركة الصمام.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0402',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'تدفق نظام EGR زائد (البلف معلق مفتوح)',
    descriptionAr: 'بلف EGR علق على الوضع المفتوح فيدخل دخان للثلاجة ويخنق المحرك وتضعف الدعسة.',
    possibleCausesAr: [
      'تراكم كربون يمنع بلف EGR من الإغلاق التام',
      'التماس أو تعليق في صمام التحكم بـ EGR',
      'تلف سبرنج البلف الداخلي'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'فك بلف EGR ونظفه وتأكد أنه يقفل تماماً بدون أي تهريب.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0420',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'ضعف كفاءة دبة الشكمان في البترول',
    descriptionAr: 'حساس الشكمان الخلفي يرى أن دبة الشكمان لا تنقي الدخان كما يجب.',
    possibleCausesAr: [
      'تعب أو تفرغ دبة الشكمان الداخلية بسبب العمر أو تقطيع سابق',
      'تهريب في الشكمان بين الحساس الأمامي والخلفي',
      'ضعف في حساس الأكسجين الخلفي أو الأمامي'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص الشكمان من التهريب وقارن إشارة الحساس الأمامي والخلفي قبل تغيير الدبة.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0443',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في بلف تبخير البترول (Purge Valve)',
    descriptionAr: 'انقطاع أو خلل في بلف سحب أبخرة البترول من التانكي.',
    possibleCausesAr: [
      'فيش بلف التبخير مفصول أو سلكه مقطوع',
      'تلف بلف التبخير نفسه',
      'فيوز التغذية مضروب'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص فيش البلف بجانب الثلاجة وقس مقاومته.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0500',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فقدان إشارة حساس السرعة (VSS)',
    descriptionAr: 'عداد السرعة في الطبلون لا يعمل أو الجير الأوتوماتيك لا يبدل مضبوط.',
    possibleCausesAr: [
      'فيش أو سلك حساس السرعة على الجير مقطوع أو متآكل',
      'تلف حساس السرعة أو ترس السرعة البلاستيك',
      'عطل في حساس ABS المسؤول عن السرعة في الموديلات الأحدث'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش على الجير أو لمبة ABS إذا كانت مولعة في الطبلون.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'P0504',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس دعسة الفرامل',
    descriptionAr: 'ساعة الفرامل تحت الدواسة تعطي إشارتين متضاربتين للكمبيوتر.',
    possibleCausesAr: [
      'احتراق لمبات الفرامل الخلفية أو تركيب لمبات غير أصلية',
      'ساعة الفرامل تحت الدواسة تحتاج وزن أو تغيير',
      'تآكل أو رخاوة في فيش ساعة الفرامل'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'تأكد من لمبات الفرامل الخلفية ثم افحص ساعة الفرامل فوق الدواسة.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0505',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في نظام ثبات الريس (Idle Control)',
    descriptionAr: 'دوران المحرك في الوقوف غير مستقر (يعلى وينزل أو يطفي).',
    possibleCausesAr: [
      'بوابة الثروتل متسخة بالكربون وتحتاج تنظيف وبرمجة',
      'تنسيم هواء في الثلاجة أو لي الفاكيوم',
      'عطل في موتور الثروتل أو حساس الهواء'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'نظف الثروتل وافحص ليات الهواء.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0627',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'انقطاع دائرة التحكم في طرمبة الوقود / صمام SCV',
    descriptionAr: 'انقطاع الكهرباء أو الإشارة بين الكمبيوتر وطرمبة الوقود (في الديزل غالباً دائرة صمام الطرمبة).',
    possibleCausesAr: [
      'فيش صمام الطرمبة أو كتاوت الطرمبة مفصول أو محروق',
      'انقطاع في سلك التغذية القادم من الكمبيوتر',
      'تلف ملف صمام الطرمبة أو الطرمبة نفسها'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص الكتاوت والفيوزات وفيش الطرمبة بالملتيميتر قبل تغيير الطرمبة.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },

  // === DPF CODES (P2002, P2458, P2459, P2463) ===
  {
    code: 'P2002',
    system: 'دبة الشكمان',
    modelYear: '2015-2026',
    yearStart: 2015,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'دبة الشكمان - فلتر الدخان DPF مقفلة بالدخان، تحتاج تنظيف',
    descriptionAr: 'فلتر الدخان في الشكمان لموديل 1GD-FTV ضعفت كفاءته أو مقفل جزئياً بالدخان الأسود.',
    possibleCausesAr: [
      'تراكم السخام في دبة الشكمان بسبب المشاوير القصيرة داخل المدينة',
      'توقف ليات حساس فرق الضغط DPF أو انسدادها',
      'خلل في بخاخ الديزل الخامس المسؤول عن تسخين الدبة أو ضعف البخاخات'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص ليات حساس فرق الضغط، وإذا البخاخات سليمة اعمل تنظيف لدبة الشكمان بجهاز ThinkDiag.',
    verificationStatus: 'مؤكد',
    partId: 'dpf_filter'
  },
  {
    code: 'P2463',
    system: 'دبة الشكمان',
    modelYear: '2015-2026',
    yearStart: 2015,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'دبة الشكمان - فلتر الدخان DPF مقفلة بالدخان، تحتاج تنظيف',
    descriptionAr: 'نسبة الدخان والسخام داخل دبة الشكمان وصلت للحد الأقصى وتسببت في ضعف العزم.',
    possibleCausesAr: [
      'تراكم سخام ثقيل داخل دبة الشكمان ومنع التنظيف التلقائي',
      'تجاهل لمبة DPF في الطبلون لفترة طويلة',
      'مشكلة سابقة في التيربو أو البخاخات زادت الدخان الأسود'
    ],
    severity: 'خطير',
    recommendedActionAr: 'عالج سبب الدخان أولاً، ثم نفذ تنظيف دبة الشكمان (أو غسيل الدبة بالورشة إذا الانسداد فوق 85%).',
    verificationStatus: 'مؤكد',
    partId: 'dpf_filter'
  },
  {
    code: 'P2458',
    system: 'دبة الشكمان',
    modelYear: '2015-2026',
    yearStart: 2015,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'دبة الشكمان - فلتر الدخان DPF مقفلة بالدخان، تحتاج تنظيف',
    descriptionAr: 'عملية تنظيف دبة الشكمان استغرقت وقتاً أطول من اللازم ولم تكمل الحرق بنجاح.',
    possibleCausesAr: [
      'دبة الشكمان مقفلة بنسبة عالية جداً ولا تكفيها دورة واحدة',
      'خلل في بخاخ الديزل الخامس في الشكمان أو انخفاض حرارة العادم',
      'الباص يتوقف باستمرار قبل اكتمال دورة التنظيف الأوتوماتيكية'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص بخاخ الشكمان وحساسات حرارة الدبة، ثم نفذ تنظيفاً كاملاً والباص واقف.',
    verificationStatus: 'مؤكد',
    partId: 'dpf_filter'
  },
  {
    code: 'P2459',
    system: 'دبة الشكمان',
    modelYear: '2015-2026',
    yearStart: 2015,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'دبة الشكمان - فلتر الدخان DPF مقفلة بالدخان، تحتاج تنظيف',
    descriptionAr: 'دبة الشكمان تطلب التنظيف بشكل متكرر أكثر من المعتاد، مما يرفع صرف الديزل.',
    possibleCausesAr: [
      'اتساخ حساس فرق ضغط الدبة أو تهريب في لياته',
      'استخدام زيت محرك غير مناسب للديزل المزود بـ DPF (يحتاج زيت Low-SAPS)',
      'تلف البخاخات أو تهريب زيت التيربو للشكمان'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'تأكد من نوع الزيت المستخدم، وافحص البخاخات وحساس فرق الضغط.',
    verificationStatus: 'مؤكد',
    partId: 'dpf_filter'
  },

  // === TOYOTA SPECIFIC P1xxx (INCLUDING MODEL-SPECIFIC P1251!) ===
  {
    code: 'P1251',
    system: 'محرك',
    modelYear: '2005-2010',
    yearStart: 2005,
    yearEnd: 2010,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'تجاوز حد موتور التيربو المتغير (Step Motor) - موديل 2005-2010',
    descriptionAr: 'في هايس 2005-2010 محرك 2KD، الكمبيوتر لاحظ أن ذراع ريش التيربو المتغير تحرك بزيادة أو علق.',
    possibleCausesAr: [
      'تراكم سخام داخل ريش التيربو المتغيرة يمنع حركتها الحرة',
      'تلف أو رخاوة في موتور التيربو (VN Turbo Driver) أو فيشه',
      'تنسيم أو خلل في حساس ضغط التيربو أو لي الحساس'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص حركة ذراع التيربو باليد وتأكد من الفيش والليات قبل تبديل التيربو.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P1251',
    system: 'محرك',
    modelYear: '2005-2010',
    yearStart: 2005,
    yearEnd: 2010,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'عطل صمام أو موتور التيربو المتغير (1KD 2005-2010)',
    descriptionAr: 'تعليق ريش التيربو المتغيرة VN Turbo مما يسبب ضعف عزم مفاجئ على الخط الطويل.',
    possibleCausesAr: [
      'تكلس السخام داخل التيربو على الريش المتحركة',
      'تآكل التروس الداخلية لموتور التيربو',
      'ارتفاع ضغط العادم أو خلل في حساس الضغط MAP'
    ],
    severity: 'خطير',
    recommendedActionAr: 'نظف ريش التيربو المتغيرة وافحص موتور التيربو وأسلاكه.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P1251',
    system: 'محرك',
    modelYear: '2015-2026',
    yearStart: 2015,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'خلل محرك التيربو الإلكتروني VNT (موديل 2015+ 1GD)',
    descriptionAr: 'في هايس 1GD الحديث، هذا الكود يشير لاختلاف بين موقع التيربو المطلوب والمقروء من حساس الموقع المدمج أو خنق من دبة الشكمان.',
    possibleCausesAr: [
      'انسداد دبة الشكمان بالدخان يرفع ضغط العادم ويعيق التيربو',
      'خلل في موتور التيربو الإلكتروني الجديد أو ضعف توصيل فيشه',
      'توسخ ريش التيربو بالكربون'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص نسبة انسداد دبة الشكمان أولاً واختبر فيش موتور التيربو الإلكتروني.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P1215',
    system: 'محرك',
    modelYear: '2005-2018',
    yearStart: 2005,
    yearEnd: 2018,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'عطل دائرة مشغل البخاخات (EDU)',
    descriptionAr: 'وحدة رفع الفولت الخاصة بالبخاخات الديزل (EDU) لا ترد على الكمبيوتر أو فيها انقطاع.',
    possibleCausesAr: [
      'تلف وحدة EDU (مشهور في محركات 1KD/2KD بسبب الحرارة أو الرطوبة)',
      'ارتخاء أو تآكل في فيش وحدة EDU على الرفرف',
      'قطع في سلك الإشارة بين كمبيوتر المحرك ووحدة EDU'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش وحدة EDU والفيوز الرئيسي، ولا تغير بخاخات قبل التأكد من سلامة EDU.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P1215',
    system: 'محرك',
    modelYear: '2005-2018',
    yearStart: 2005,
    yearEnd: 2018,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'عطل دائرة مشغل البخاخات EDU (2KD)',
    descriptionAr: 'انقطاع إشارة التأكيد من مقوي البخاخات EDU، وقد يطفي الباص ولا يشتغل.',
    possibleCausesAr: [
      'احتراق مكثف أو دائرة داخل وحدة EDU',
      'رطوبة أو صدأ في فيش وحدة EDU',
      'شورت في أحد البخاخات تسبب في فصل EDU'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص مقاومة البخاخات الأربعة أولاً عشان ما تحرق وحدة EDU جديدة، ثم افحص الضفيرة.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P1226',
    system: 'محرك',
    modelYear: '2005-2018',
    yearStart: 2005,
    yearEnd: 2018,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'عدم استقرار ضغط الديزل (مشكلة في التغذية)',
    descriptionAr: 'ضغط الديزل في المسطرة غير ثابت، خاصة عند التسارع أو الطلوع.',
    possibleCausesAr: [
      'اتساخ فلتر الديزل أو دخول فقاعات هواء من مضخة التحضير',
      'ضعف أو تعليق صمام SCV في طرمبة الديزل',
      'بداية تلف في طرمبة الضغط العالي أو تهريب راجع'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'غير فلتر الديزل بأصلي وافحص مضخة التحضير والليات قبل فك الطرمبة.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_filter'
  },
  {
    code: 'P1228',
    system: 'محرك',
    modelYear: '2005-2018',
    yearStart: 2005,
    yearEnd: 2018,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'خلل في صمام التحكم بضغط الديزل (SCV)',
    descriptionAr: 'كمبيوتر المحرك رصد استجابة بطيئة أو خلل في صمام طرمبة الديزل.',
    possibleCausesAr: [
      'تلف صمام SCV أو اتساخه ببرادة/أوساخ الديزل',
      'ضعف في فيش أو أسلاك صمام الطرمبة',
      'ديزل مخلوط بالماء أو شوائب'
    ],
    severity: 'خطير',
    recommendedActionAr: 'نظف الفلتر والتانكي وتأكد من أسلاك الصمام قبل تبديل SCV.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P1272',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: '1KD-FTV',
    fuelType: 'diesel',
    titleAr: 'خلل منظم ضغط المسطرة (تعليق صمام تصريف الضغط مغلقاً)',
    descriptionAr: 'صمام تصريف الضغط في مسطرة الديزل (Pressure Discharge Valve) لا يفتح عند تخفيف الدعسة أو إطفاء المحرك، فلا ينخفض الضغط بالسرعة المطلوبة.',
    possibleCausesAr: [
      'تعليق صمام تصريف الضغط بالمسطرة في وضع الإغلاق أو اتساخه',
      'قطع أو التماس في أسلاك وفيش صمام المسطرة',
      'خلل في وحدة تشغيل الحاقن EDU أو كمبيوتر المحرك'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش وأسلاك صمام تصريف الضغط على مسطرة الديزل، وراجع وجود كود P1271 مرافق.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P1604',
    system: 'محرك',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'صعوبة في تشغيل المحرك (Startability Malfunction)',
    descriptionAr: 'الكمبيوتر سجل أن المحرك تأخر في التشغيل أو دار سلف بدون أن يشتغل من أول مرة.',
    possibleCausesAr: [
      'ضعف البطارية أو تآكل السلف',
      'تنسيم هواء في خط الديزل أو ضعف طرمبة البترول الصباح',
      'سخانات الديزل خربانة أو البواجي ضعيفة'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص فولت البطارية أثناء التشغيل وضغط الوقود والسخانات أو البواجي.',
    verificationStatus: 'مؤكد'
  },

  // === TRANSMISSION (P0700-P2757) ===
  {
    code: 'P0700',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'طلب إشعال لمبة المحرك من كمبيوتر الجير',
    descriptionAr: 'كمبيوتر الجير سجل عطل وطلب من كمبيوتر المحرك يولع اللمبة في الطبلون.',
    possibleCausesAr: [
      'وجود كود عطل آخر مسجل داخل وحدة الجير',
      'ارتخاء في فيش ظفيرة الجير الأوتوماتيك',
      'نقص أو احتراق زيت الجير'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'اقرأ أكواد الجير التفصيلية (P07xx/P27xx) وتأكد من مستوى ولون زيت الجير.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0715',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس سرعة عمود الدخل للجير (Input Speed)',
    descriptionAr: 'الجير الأوتوماتيك يبدل بخبطة أو يتأخر في التبديل بسبب فقدان قراءة الدخل.',
    possibleCausesAr: [
      'تلف حساس سرعة الجير الأمامي',
      'قطع أو التماس في فيش الحساس على الجير',
      'برادة حديد على رأس الحساس بسبب تآكل كلتشات الجير'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فيش الحساس ونظفه من البرادة وقس مقاومته.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0750',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في بلف التبديل A داخل الجير (Solenoid A)',
    descriptionAr: 'الجير يعلق على نمرة واحدة أو يتأخر في القومة.',
    possibleCausesAr: [
      'تلف بلف كهرباء الجير (سولونويد A) في مخ الجير',
      'ارتخاء في فيش ضفيرة الجير من الخارج أو الداخل',
      'تلوث زيت الجير أو انسداد الفلتر'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش الجير الخارجي وقس مقاومة السولونويدات من الفيش قبل فك الكرتير.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0755',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في بلف التبديل B داخل الجير (Solenoid B)',
    descriptionAr: 'تعطل السولونويد B يسبب خبطة في التبديل أو عدم الانتقال للنمر العليا.',
    possibleCausesAr: [
      'احتراق ملف السولونويد B في مخ الجير',
      'انقطاع في ضفيرة الجير الداخلية أو الخارجية',
      'وسخ زيت الجير أعاق حركة البلف'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص الضفيرة ومقاومة البلف B وحالة زيت الجير.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0760',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في بلف التبديل C داخل الجير (Solenoid C)',
    descriptionAr: 'عدم استجابة بلف التبديل C في الجير الأوتوماتيك.',
    possibleCausesAr: [
      'تلف ملف السولونويد C',
      'ضعف توصيل أو زيت داخل فيش الجير',
      'تعليق ميكانيكي في بلف مخ الجير'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش الجير ومقاومة السولونويد قبل فك الجير.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0770',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في بلف تعشيق الطنجرة (Lock-Up Solenoid E)',
    descriptionAr: 'الطنجرة لا تقفل على الخط السريع فتزيد الحرارة وصرف الوقود.',
    possibleCausesAr: [
      'تلف سولونويد تعشيق الطنجرة',
      'ضعف زيت الجير أو انسداد الفلتر',
      'تآكل كلتش الطنجرة الداخلي'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص سولونويد الطنجرة وحالة الزيت أولاً.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P2714',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'تعليق بلف ضغط الجير D (Pressure Control Solenoid D)',
    descriptionAr: 'خبطة قوية في التبديل أو تفويت نمرة في الجير الأوتوماتيك.',
    possibleCausesAr: [
      'تعليق بلف التحكم بالضغط D بسبب اتساخ الزيت',
      'تلف ملف البلف نفسه',
      'نقص زيت الجير أو تآكل في مخ الجير'
    ],
    severity: 'خطير',
    recommendedActionAr: 'تأكد من مستوى الزيت وسلامة البلف D قبل توضيب الجير.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P2757',
    system: 'جير',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل أداء بلف ضغط الطنجرة (TCC Solenoid)',
    descriptionAr: 'كمبيوتر الجير يرى انزلاق في الطنجرة أو تعليق في بلفها.',
    possibleCausesAr: [
      'تلف بلف ضغط الطنجرة SLU',
      'زيت الجير قديم ومحروق',
      'تآكل في طنجرة الجير'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص السولونويد والزيت قبل استبدال الطنجرة.',
    verificationStatus: 'مؤكد'
  },

  // === ABS SYSTEM (C0200-C1336) ===
  {
    code: 'C0200',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس سرعة التاير الأمامي يمين (ABS)',
    descriptionAr: 'كمبيوتر الفرامل لا يستلم إشارة سرعة التاير الأمامي الأيمن وتولع لمبة ABS في الطبلون.',
    possibleCausesAr: [
      'انقطاع أو احتكاك سلك حساس ABS في الرفرف الأيمن',
      'تلف حساس ABS نفسه أو تراكم برادة وطين على رأسه',
      'كسر في ترس السرعة أو رمان الهوب التالف'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص السلك من التاير للرفرف ونظف رأس الحساس قبل التغيير.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'C0205',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس سرعة التاير الأمامي يسار (ABS)',
    descriptionAr: 'فقدان إشارة سرعة التاير الأمامي الأيسر.',
    possibleCausesAr: [
      'قطع في سلك الحساس بسبب الحفر أو لف الدركسون',
      'تلف حساس ABS الأمامي يسار',
      'اتساخ أو تلف حلقة الرمان المغناطيسية'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص السلك والفيش في بطانة الرفرف الأيسر.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'C0210',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس سرعة التاير الخلفي يمين (ABS)',
    descriptionAr: 'إشارة سرعة التاير الخلفي الأيمن مفقودة أو متقطعة.',
    possibleCausesAr: [
      'انقطاع سلك حساس ABS الخلفي يمين في الدفرنس',
      'تسريب زيت دفرنس من الصوفة وتلويث الحساس',
      'تلف الحساس نفسه'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص السلك على الدفرنس وتأكد من عدم وجود تهريب زيت على الحساس.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'C0215',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس سرعة التاير الخلفي يسار (ABS)',
    descriptionAr: 'انقطاع أو ضعف إشارة حساس ABS الخلفي الأيسر.',
    possibleCausesAr: [
      'سلك الحساس مقطوع أو متآكل تحت الشاصي',
      'اتساخ أو تلف حساس التاير الخلفي يسار',
      'خلل في ترس الهوب الخلفي'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص السلك والفيش ونظف الحساس.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'C0220',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل تغذية كهرباء وحدة أو بلوف مانع الانزلاق (ABS)',
    descriptionAr: 'كمبيوتر ABS رصد هبوطاً أو انقطاعاً في كهرباء التغذية الواصلة لبلوك بلوف وحدة ABS.',
    possibleCausesAr: [
      'ضعف البطارية أو الدينمو أو ارتخاء أصابع البطارية والأرضي',
      'تآكل أو تلف فيوز أو كتاوت ABS الرئيسي',
      'خلل داخلي في وحدة بلوف ABS الإلكترونية'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فولت البطارية وفيوزات ABS ونقاط الأرضي وفيش وحدة ABS قبل تبديل الوحدة.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'C1201',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في نظام التحكم بالمحرك أثر على ABS',
    descriptionAr: 'هذا الكود يعني أن كمبيوتر ABS أوقف بعض وظائفه بسبب وجود عطل مسجل في كمبيوتر المحرك.',
    possibleCausesAr: [
      'وجود كود عطل في المحرك (مثل P0171 أو P0087 أو P0400)',
      'ارتخاء في فيش كمبيوتر المحرك أو البطارية',
      'انقطاع اتصال الشبكة بين المحرك والـ ABS'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'لا تغير أي قطعة ABS! أصلح عطل المحرك أولاً وسيمسح هذا الكود تلقائياً.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'C1223',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في نظام التحكم بمانع الانزلاق ABS',
    descriptionAr: 'وحدة ABS سجلت عطلاً في أحد الحساسات أو بلوف الوحدة.',
    possibleCausesAr: [
      'وجود كود حساس تاير مصاحب (مثل C0200)',
      'ضعف كهرباء أو أرضي جهاز ABS',
      'تلف في ملفات وحدة ABS'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'راجع الكود المرافق له وافحص فيوزات ABS وأرضي البطارية.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'C1241',
    system: 'ABS',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فولت البطارية منخفض أو مرتفع عند جهاز ABS',
    descriptionAr: 'جهاز ABS لا يحصل على كهرباء 12 فولت مستقرة.',
    possibleCausesAr: [
      'ضعف البطارية أو تآكل وتراخي أصابع البطارية',
      'خلل في شحن الدينمو (أقل من 12 أو فوق 15.5 فولت)',
      'تلف فيوز أو كتاوت ABS الرئيسي'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص البطارية والدينمو وأصابع البطارية ونظفها.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'C1336',
    system: 'ABS',
    modelYear: '2010-2026',
    yearStart: 2010,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'حساس الميلان/التوازن (Yaw Rate) يحتاج معايرة صفر',
    descriptionAr: 'جهاز ABS/VSC يحتاج تصفير نقطة الصفر بعد تغيير زوايا التواير أو فصل البطارية.',
    possibleCausesAr: [
      'عمل ميزان تواير أو تغيير أذرعة بدون معايرة الحساس',
      'فك أو تغيير حساس الدركسون أو جهاز ABS',
      'تلف حساس التوازن تحت المقعد'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'أوقف الباص على أرض مستوية تماماً واعمل معايرة نقطة الصفر لحساس التوازن.',
    verificationStatus: 'مؤكد'
  },

  // === AIRBAG / SRS (B1000-B1811) ===
  {
    code: 'B1000',
    system: 'إيرباق',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'عطل داخلي في كمبيوتر الإيرباق',
    descriptionAr: 'وحدة الإيرباق سجلت عطل داخلي أو بيانات حادث مخزنة.',
    possibleCausesAr: [
      'بيانات تصادم سابقة مخزنة في كمبيوتر الإيرباق',
      'وصول ماء أو رطوبة لوحدة الإيرباق تحت الكونسول',
      'ضعف كهرباء شديد أثناء التشغيل'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش وحدة الإيرباق من الرطوبة، وفي حال عدم وجود حادث افحص التغذية الأرضية.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'B1100',
    system: 'إيرباق',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'عطل في نظام حساس الصدمات أو كمبيوتر الإيرباق',
    descriptionAr: 'خلل في وحدة الإيرباق أو دائرة الاستشعار الأمامية.',
    possibleCausesAr: [
      'تلف حساس الصدمات الأمامي أو سلكه عند الصدام',
      'انقطاع خط الأرضي لوحدة الإيرباق',
      'عطل داخلي في وحدة التحكم بالإيرباق'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص حساسات الصدمة الأمامية وأسلاكها خلف الصدام.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'B1150',
    system: 'إيرباق',
    modelYear: '2010-2026',
    yearStart: 2010,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس وزن مقعد الراكب',
    descriptionAr: 'لمبة الإيرباق مولعة بسبب عدم قراءة حساس مقعد الراكب.',
    possibleCausesAr: [
      'فيش تحت مقعد الراكب مفصول بعد غسيل أو تنجيد الباص',
      'انقطاع سلك تحت المقعد',
      'حساس المقعد يحتاج معايرة'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'تأكد من كبس جميع الأفياش الصفراء تحت مقعد الراكب.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'B1801',
    system: 'إيرباق',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'انقطاع في شريط إيرباق الدركسون (Clock Spring)',
    descriptionAr: 'أشهر عطل إيرباق في الهايس؛ انقطاع شريط الإيرباق داخل الدركسون.',
    possibleCausesAr: [
      'انقطاع شريط الدركسون (كثير ما يخرب مع البوري/الهرن)',
      'ارتخاء فيش الإيرباق خلف الدركسون',
      'قطع في السلك الواصل من العمود للكمبيوتر'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'تأكد من عمل البوري/أزرار الدركسون وافحص فيش شريط الدركسون بعد فصل البطارية.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'B1811',
    system: 'إيرباق',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'انقطاع دائرة إيرباق السائق المزدوجة (المرحلة الثانية)',
    descriptionAr: 'مقاومة عالية في الخط الثاني لإيرباق الدركسون.',
    possibleCausesAr: [
      'تلف شريط الدركسون (الساعة)',
      'فيش الإيرباق الأصفر غير مكبوس كامل',
      'خلل في كبسولة الإيرباق نفسها'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افصل البطارية وانتظر 5 دقائق ثم افحص الفيش وشريط الدركسون.',
    verificationStatus: 'مؤكد'
  },

  // === CAN BUS / NETWORK (U0001, U0100, U0129) ===
  {
    code: 'U0001',
    system: 'شبكة اتصال',
    modelYear: '2010-2026',
    yearStart: 2010,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'انقطاع في خط شبكة الاتصال السريعة CAN Bus',
    descriptionAr: 'خطوط الاتصال بين الكمبيوترات مقطوعة أو عاملة شورت.',
    possibleCausesAr: [
      'التماس أو قطع في أسلاك الشبكة المجدولة تحت الطبلون',
      'جهاز إضافي ركب على فيش OBD وأثر على الشبكة',
      'تلف أحد الكمبيوترات المتصلة بالشبكة (محرك أو ABS)'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص مقاومة خطوط CAN (يجب أن تكون 60 أوم) وافحص الضفيرة تحت الطبلون.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'U0100',
    system: 'شبكة اتصال',
    modelYear: '2005-2026',
    yearStart: 2005,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فقدان الاتصال مع كمبيوتر المحرك (ECM)',
    descriptionAr: 'الكمبيوترات الأخرى أو الطبلون لا تستلم بيانات من كمبيوتر المحرك.',
    possibleCausesAr: [
      'ضرب فيوز تغذية كمبيوتر المحرك EFI أو كتاوت الرئيسي',
      'ارتخاء فيش كمبيوتر المحرك أو سلك الأرضي',
      'قطع في سلك CAN بين كمبيوتر المحرك والطبلون'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيوزات EFI وكتاوت المحرك وأسلاك الأرضي قبل الشك في الكمبيوتر.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'U0129',
    system: 'شبكة اتصال',
    modelYear: '2010-2026',
    yearStart: 2010,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'فقدان الاتصال مع كمبيوتر الفرامل ABS',
    descriptionAr: 'كمبيوتر المحرك والطبلون لا يرون جهاز ABS على الشبكة.',
    possibleCausesAr: [
      'فيوز ABS مضروب أو فيش وحدة ABS مفصول',
      'قطع في أسلاك الشبكة المتجهة لوحدة ABS',
      'تلف وحدة ABS الإلكترونية'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فيوزات ABS وتغذية الكهرباء والفيش قبل تغيير الوحدة.',
    verificationStatus: 'مؤكد'
  }
];

export const HIACE_DTC_DATABASE: DtcEntry[] = HIACE_RAW_DTC_DATABASE.map((entry) => ({
  ...entry,
  brand: 'Toyota' as const,
  model: 'Hiace' as const,
}));

export const DTC_DATABASE: DtcEntry[] = [
  ...HIACE_DTC_DATABASE,
  ...OTHER_VEHICLES_DTC_DATABASE,
];

export interface DtcLookupResult {
  matchedEntry?: DtcEntry;
  isUnregisteredForModel: boolean;
  otherModelCount: number;
}

export function lookupDtcForBus(
  code: string,
  modelYear: number,
  engine: EngineType,
  brand: VehicleBrand = 'Toyota',
  model: VehicleModel = 'Hiace'
): DtcLookupResult {
  const upper = code.trim().toUpperCase();
  const candidates = DTC_DATABASE.filter(
    (d) => d.code === upper && d.brand === brand && d.model === model
  );

  // Strict brand, model, modelYear & engine match first (prefer exact engine match over 'الكل')
  const exactEngine = candidates.find(
    (d) => d.engine === engine && modelYear >= d.yearStart && modelYear <= d.yearEnd
  );
  if (exactEngine) {
    return { matchedEntry: exactEngine, isUnregisteredForModel: false, otherModelCount: candidates.length - 1 };
  }

  const allEngineMatch = candidates.find(
    (d) => d.engine === 'الكل' && modelYear >= d.yearStart && modelYear <= d.yearEnd
  );
  if (allEngineMatch) {
    return { matchedEntry: allEngineMatch, isUnregisteredForModel: false, otherModelCount: candidates.length - 1 };
  }

  return {
    matchedEntry: undefined,
    isUnregisteredForModel: true,
    otherModelCount: candidates.length
  };
}

export interface VehicleDtcAuditRow {
  brand: VehicleBrand;
  model: VehicleModel;
  nameAr: string;
  total: number;
  confirmed: number;
  unconfirmed: number;
}

export function getPerVehicleAuditStats(): VehicleDtcAuditRow[] {
  const targets: { brand: VehicleBrand; model: VehicleModel; nameAr: string }[] = [
    { brand: 'Toyota', model: 'Hiace', nameAr: 'تويوتا هايس' },
    { brand: 'Toyota', model: 'Hilux', nameAr: 'تويوتا هيلوكس' },
    { brand: 'Toyota', model: 'Corolla', nameAr: 'تويوتا كورولا' },
    { brand: 'Toyota', model: 'Land Cruiser', nameAr: 'تويوتا لاندكروزر' },
    { brand: 'Kia', model: 'Cerato', nameAr: 'كيا (سيراتو / GDI)' },
    { brand: 'Hyundai', model: 'Elantra', nameAr: 'هيونداي (إلنترا / GDI)' },
  ];

  return targets.map((t) => {
    const rows = DTC_DATABASE.filter((d) => d.brand === t.brand && d.model === t.model);
    const confirmed = rows.filter((d) => d.verificationStatus === 'مؤكد').length;
    return {
      brand: t.brand,
      model: t.model,
      nameAr: t.nameAr,
      total: rows.length,
      confirmed,
      unconfirmed: rows.length - confirmed,
    };
  });
}

export function getDtcAuditStats() {
  const total = DTC_DATABASE.length;
  const confirmed = DTC_DATABASE.filter((d) => d.verificationStatus === 'مؤكد').length;
  const unconfirmed = DTC_DATABASE.filter((d) => d.verificationStatus !== 'مؤكد').length;
  const withModelAndEngine = DTC_DATABASE.filter(
    (d) =>
      Boolean(d.brand) &&
      Boolean(d.model) &&
      Boolean(d.modelYear && d.modelYear.trim()) &&
      Boolean(d.engine && d.engine.trim())
  ).length;
  const missingFields = DTC_DATABASE.filter(
    (d) =>
      !d.code ||
      !d.brand ||
      !d.model ||
      !d.modelYear ||
      !d.engine ||
      !d.titleAr ||
      !d.descriptionAr ||
      d.possibleCausesAr.length < 3 ||
      !d.recommendedActionAr
  ).length;

  return {
    total,
    confirmed,
    unconfirmed,
    withModelAndEngine,
    missingFields,
    byVehicle: getPerVehicleAuditStats(),
  };
}

