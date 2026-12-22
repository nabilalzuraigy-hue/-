import { DtcEntry } from '../types/hiace';

export const OTHER_VEHICLES_DTC_DATABASE: DtcEntry[] = [
  // =========================================================
  // 1. TOYOTA HILUX (2KD-FTV, 1GD-FTV, 2TR-FE)
  // =========================================================
  {
    code: 'P0087',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2006-2015',
    yearStart: 2006,
    yearEnd: 2015,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط الديزل ضعيف في هيلوكس 2KD',
    descriptionAr: 'ضغط مسطرة الديزل في الهيلوكس الديزل أقل من المطلوب أثناء الدعسة أو التحميل في الطلعات.',
    possibleCausesAr: [
      'انسداد فلتر الديزل في الكبوت بالوسخ أو الماء أو تنسيم لي التحضير',
      'ضعف أو تعليق صمام التحكم SCV في طرمبة الديزل',
      'تهريب راجع زائد من أحد البخاخات الأربعة'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فلتر الديزل ومضخة التحضير اليدوية والليات أولاً قبل فك الطرمبة.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_filter'
  },
  {
    code: 'P0087',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2016-2026',
    yearStart: 2016,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط الديزل ضعيف في هيلوكس 1GD',
    descriptionAr: 'انخفاض ضغط مسطرة الديزل في هيلوكس الحديثة محرك 1GD، وتضعف السيارة مع لمبة المكينة.',
    possibleCausesAr: [
      'فلتر الديزل مقفل بالأوساخ أو حساس الماء يحتاج تصريف',
      'خلل في صمام تنظيم الضغط أو حساس ضغط المسطرة',
      'تآكل في طرمبة الضغط العالي أو تهريب بخاخ'
    ],
    severity: 'خطير',
    recommendedActionAr: 'تأكد من نظافة فلتر الديزل وفيش حساس المسطرة وراقب الضغط في البيانات الحية.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0087',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2006-2026',
    yearStart: 2006,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'ضغط طرمبة البترول ضعيف في هيلوكس 2TR',
    descriptionAr: 'ضغط البترول الواصل للمسطرة ضعيف في الهيلوكس البترول، مما يسبب تقطيع في الطلوع أو الرمل.',
    possibleCausesAr: [
      'طرمبة البترول داخل التانكي ضعيفة أو صفايتها مقفلة بالوسخ',
      'تلف منظم ضغط البترول أو لي الطرمبة داخل الخزان',
      'ضعف كهرباء أو كتاوت طرمبة البترول'
    ],
    severity: 'خطير',
    recommendedActionAr: 'قس ضغط طرمبة البترول بساعة الضغط وافحص الصفاية وفيش التانكي.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0299',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2006-2015',
    yearStart: 2006,
    yearEnd: 2015,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط التيربو ضعيف في هيلوكس (Underboost)',
    descriptionAr: 'التيربو لا يضغط هواء كافي في هيلوكس الديزل، فيضعف العزم خاصة في العقبات.',
    possibleCausesAr: [
      'شق في خرطوم التيربو أو مبرد الهواء فوق المكينة (الإنتركولر)',
      'انسداد فلتر الهواء بالتراب أو خلل في صمام الفاكيوم',
      'ثقل أو تلف ريش التيربو'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص خراطيم التيربو والإنتركولر وفلتر الهواء من أي تنسيم.',
    verificationStatus: 'مؤكد',
    partId: 'air_filter'
  },
  {
    code: 'P1251',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2006-2015',
    yearStart: 2006,
    yearEnd: 2015,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'عطل موتور التيربو المتغير VN Turbo (هيلوكس 2KD)',
    descriptionAr: 'ريش التيربو المتغيرة في هيلوكس 2KD علقت أو تجاوزت الحد، فتفصل الدعسة عند السرعة.',
    possibleCausesAr: [
      'تراكم سخام ثقيل داخل ريش التيربو يعيق حركتها',
      'تلف موتور التيربو الإلكتروني أو فيشه تحت الكبوت',
      'خلل في حساس ضغط التيربو أو لي الحساس'
    ],
    severity: 'خطير',
    recommendedActionAr: 'حرك ذراع التيربو باليد للتأكد من خفته وافحص الفيش والأسلاك قبل تغيير التيربو.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P2002',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'دبة الشكمان',
    modelYear: '2016-2026',
    yearStart: 2016,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'دبة الشكمان - فلتر الدخان DPF مقفلة بالدخان، تحتاج تنظيف (هيلوكس 1GD)',
    descriptionAr: 'دبة الشكمان في هيلوكس 1GD الحديثة مقفلة بالسخام، فتولع لمبة DPF ويضعف العزم.',
    possibleCausesAr: [
      'تراكم الدخان بسبب كثرة المشاوير البطيئة داخل المدينة',
      'تشقق أو انسداد ليات حساس فرق الضغط بجانب الشكمان',
      'خلل في بخاخ الشكمان الخامس أو رداءة الديزل'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص ليات حساس فرق الضغط وأجرِ تنظيف دبة الشكمان إذا البخاخات سليمة.',
    verificationStatus: 'مؤكد',
    partId: 'dpf_filter'
  },
  {
    code: 'P2463',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'دبة الشكمان',
    modelYear: '2016-2026',
    yearStart: 2016,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'دبة الشكمان - فلتر الدخان DPF مقفلة بالدخان بالكامل، تحتاج تنظيف',
    descriptionAr: 'وصلت نسبة السخام في دبة الهيلوكس للحد الأقصى ودخلت السيارة وضع الأمان.',
    possibleCausesAr: [
      'تراكم سخام شديد وتجاهل تنبيه الطبلون',
      'تهريب في البخاخات أو التيربو زاد الدخان الأسود',
      'استخدام زيت محرك غير مخصص لمحركات DPF'
    ],
    severity: 'خطير',
    recommendedActionAr: 'عالج سبب الدخان أولاً ثم نظف دبة الشكمان أو اغسلها بالورشة.',
    verificationStatus: 'مؤكد',
    partId: 'dpf_filter'
  },
  {
    code: 'P0171',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2006-2026',
    yearStart: 2006,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'خليط البترول والهواء ضعيف، الهواء أكثر من البترول (هيلوكس 2TR)',
    descriptionAr: 'محرك الهيلوكس البترول يأخذ هواء زيادة أو بترول ناقص فتظهر تفتفة وضعف سحب.',
    possibleCausesAr: [
      'تنسيم هواء من ليات الفاكيوم أو وجه الثلاجة',
      'اتساخ حساس الهواء MAF أو ضعف طرمبة البترول',
      'اتساخ بخاخات البترول'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص ليات الهواء وحساس MAF وضغط البترول.',
    verificationStatus: 'مؤكد',
    partId: 'maf_sensor'
  },
  {
    code: 'P0300',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2006-2026',
    yearStart: 2006,
    yearEnd: 2026,
    engine: '2TR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع عشوائي في محرك هيلوكس البترول',
    descriptionAr: 'عدم انتظام الاحتراق في عدة بساتم مما يسبب رجفة واضحة في المحرك.',
    possibleCausesAr: [
      'تآكل البواجي أو ضعف الكويلات',
      'ضعف ضغط طرمبة البترول أو اتساخ الفلتر',
      'تنسيم في الثلاجة'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص البواجي والكويلات وضغط البترول.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0401',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'محرك',
    modelYear: '2006-2026',
    yearStart: 2006,
    yearEnd: 2026,
    engine: '2KD-FTV',
    fuelType: 'diesel',
    titleAr: 'بلف تدوير العادم EGR مقفل بالكربون (هيلوكس)',
    descriptionAr: 'انسداد بلف EGR بالسخام يقلل كفاءة المحرك وقد يرفع الحرارة في الطلعات.',
    possibleCausesAr: [
      'تراكم كربون ثقيل في بلف EGR ومجاري الثلاجة',
      'تلف صمام التحكم في EGR',
      'انسداد لي الفاكيوم'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'فك بلف EGR ونظفه مع الثلاجة وتأكد من حركته.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'C0200',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'ABS',
    modelYear: '2006-2026',
    yearStart: 2006,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في حساس سرعة التاير الأمامي يمين ABS (هيلوكس)',
    descriptionAr: 'كثيراً ما ينقطع سلك حساس ABS في الهيلوكس بسبب الطرق الوعرة والأحجار.',
    possibleCausesAr: [
      'قطع أو سحج سلك الحساس في الرفرف الأمامي الأيمن',
      'تراكم طين على رأس الحساس',
      'تلف الحساس نفسه أو رمان الهوب'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص السلك خلف التاير الأمامي الأيمن ونظف رأس الحساس.',
    verificationStatus: 'مؤكد',
    partId: 'abs_sensor'
  },
  {
    code: 'C1201',
    brand: 'Toyota',
    model: 'Hilux',
    system: 'ABS',
    modelYear: '2016-2026',
    yearStart: 2016,
    yearEnd: 2026,
    engine: '1GD-FTV',
    fuelType: 'diesel',
    titleAr: 'تعطيل مساعد من كمبيوتر المحرك على نظام ABS/VSC (هيلوكس)',
    descriptionAr: 'عندما يسجل محرك الهيلوكس عطلاً، يولع الطبلون لمبة ABS ومانع الانزلاق تلقائياً.',
    possibleCausesAr: [
      'وجود كود عطل أساسي في كمبيوتر المحرك',
      'فصل أو ضعف فيش كمبيوتر المحرك',
      'هبوط فولت البطارية'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'أصلح كود المحرك أولاً ولا تبدل قطع ABS.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس'
  },

  // =========================================================
  // 2. TOYOTA COROLLA (1ZR-FE, 2ZR-FE)
  // =========================================================
  {
    code: 'P0011',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: '1ZR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في توقيت عمود الكامات السحب VVT-i (كورولا 1ZR)',
    descriptionAr: 'صمام الـ VVT-i المسؤول عن تقديم وتأخير التوقيت معلق أو لا يستجيب في كورولا.',
    possibleCausesAr: [
      'وسخ زيت المحرك أو تأخير تغيير الزيت سد فلتر صمام VVT-i',
      'تلف صمام زيت VVT-i (OCV) أو فيشه',
      'تلف ترس VVT-i أو ارتخاء جنزير الصدر'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'غير زيت المحرك مع الفلتر، وفك صمام VVT-i ونظفه واختبره بـ 12 فولت.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0014',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: '2ZR-FE',
    fuelType: 'petrol',
    titleAr: 'خلل في توقيت عمود كامات العادم VVT-i (كورولا 2ZR)',
    descriptionAr: 'نظام Dual VVT-i في جهة العادم متأخر أو معلق مما يضعف العزم.',
    possibleCausesAr: [
      'انسداد مصفاة أو صمام VVT-i العادم برواسب الزيت',
      'عطل في حساس الكامات أو سلكه',
      'تمدد في جنزير التايمنج'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'نظف صمام VVT-i وتأكد من نظافة ولزوجة زيت المحرك.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0101',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'petrol',
    titleAr: 'قراءة حساس الهواء MAF غير منطقية (كورولا)',
    descriptionAr: 'كمية الهواء المقاسة لا تتناسب مع دوران محرك الكورولا.',
    possibleCausesAr: [
      'توسخ حساس الهواء بالغبار أو رطوبة الزيت',
      'شق في خرطوم الهواء أو عدم إحكام علبة الفلتر',
      'تلف حساس الهواء نفسه'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص خرطوم الهواء والفلتر ونظف حساس MAF بمنظف خاص.',
    verificationStatus: 'مؤكد',
    partId: 'maf_sensor'
  },
  {
    code: 'P0135',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'petrol',
    titleAr: 'عطل سخان حساس الأكسجين الأمامي (كورولا)',
    descriptionAr: 'دائرة تسخين حساس الشكمان الأمامي في الكورولا مقطوعة فيزيد الصرف في المشاوير القصيرة.',
    possibleCausesAr: [
      'احتراق ملف السخان داخل حساس الأكسجين',
      'فيوز السخان مضروب أو قطع في الضفيرة تحت السيارة',
      'رطوبة أو صدأ في الفيش'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'قس مقاومة السخان بالملتيميتر وتأكد من الفيوز قبل التغيير.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0171',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: '1ZR-FE',
    fuelType: 'petrol',
    titleAr: 'خليط البترول والهواء ضعيف، الهواء أكثر من البترول (كورولا 1ZR)',
    descriptionAr: 'تنسيم هواء أو نقص بترول يسبب تفتفة عند الوقوف وضعف سحب في الكورولا.',
    possibleCausesAr: [
      'وجه ثلاجة الهواء في الكورولا ناشف ويهرب هواء (مشهور جداً)',
      'اتساخ حساس الهواء أو ضعف طرمبة البترول',
      'اتساخ بخاخات البترول'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص وجه الثلاجة ولي الفاكيوم ونظف حساس الهواء.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0300',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'petrol',
    titleAr: 'تقطيع عشوائي في البساتم (كورولا)',
    descriptionAr: 'المحرك يرج ويتقطع أثناء الوقوف أو التسارع.',
    possibleCausesAr: [
      'تلف البواجي أو الكويلات (مشهورة الكويلات في الكورولا)',
      'تنسيم هواء من الثلاجة أو ضعف طرمبة البترول',
      'اتساخ البخاخات'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص البواجي والكويلات ونظف البوابة والبخاخات.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0301',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: '2ZR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع في البستم رقم 1 (كورولا 2ZR)',
    descriptionAr: 'عدم انتظام الشرارة أو الحقن في البستم الأول.',
    possibleCausesAr: [
      'عطل كويل أو بوجي رقم 1',
      'ضعف في فيش الكويل أو بخاخ رقم 1',
      'تهريب ماء بسيط للبستم في الموديلات القديمة'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'بدل كويل 1 مع 2 للتأكد قبل شراء كويل جديد.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0351',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'petrol',
    titleAr: 'خلل كهرباء الكويل رقم 1 (كورولا)',
    descriptionAr: 'فقدان إشارة التأكيد من كويل رقم 1 إلى كمبيوتر المكينة.',
    possibleCausesAr: [
      'احتراق الكويل رقم 1',
      'فيش الكويل مكسور أو سلكه مقطوع',
      'خلل في تغذية الكويلات'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش والسلك وبدل الكويل للتجربة.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0420',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'دبة الشكمان',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'petrol',
    titleAr: 'ضعف كفاءة دبة الشكمان (كورولا)',
    descriptionAr: 'حساس الشكمان الخلفي يقرأ تلوثاً أعلى من الحد في الكورولا.',
    possibleCausesAr: [
      'ضعف أو تفرغ دبة الشكمان (الرصاص)',
      'تنسيم في ماصورة الشكمان قبل الحساس الخلفي',
      'تلف حساس الأكسجين الخلفي'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص الشكمان من التنسيم واختبر الحساسين قبل تغيير الدبة.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0505',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'محرك',
    modelYear: '2008-2026',
    yearStart: 2008,
    yearEnd: 2026,
    engine: 'الكل',
    fuelType: 'petrol',
    titleAr: 'عدم ثبات دوران المحرك في الوقوف (كورولا)',
    descriptionAr: 'الريس يلعب أو ينزل ويطفي عند تشغيل المكيف أو الوقوف.',
    possibleCausesAr: [
      'اتساخ بوابة الثروتل بالكربون وتحتاج تنظيف وبرمجة',
      'تنسيم هواء بعد حساس الهواء',
      'تلف موتور الثروتل'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'نظف بوابة الثروتل وبرمجها بفصل البطارية أو بالجهاز.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0700',
    brand: 'Toyota',
    model: 'Corolla',
    system: 'جير',
    modelYear: '2014-2026',
    yearStart: 2014,
    yearEnd: 2026,
    engine: '2ZR-FE',
    fuelType: 'petrol',
    titleAr: 'تنبيه عطل في كمبيوتر جير الكورولا (CVT / أوتوماتيك)',
    descriptionAr: 'كمبيوتر الجير طلب إشعال لمبة المحرك بسبب عطل مسجل داخل الجير.',
    possibleCausesAr: [
      'وجود كود عطل داخل وحدة جير CVT أو الأوتوماتيك',
      'ضعف أو اتساخ زيت الجير',
      'ارتخاء في فيش الجير أو حساس السرعة'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'اقرأ أكواد الجير التفصيلية وتأكد من حالة زيت الجير.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس'
  },

  // =========================================================
  // 3. TOYOTA LAND CRUISER (1VD-FTV, 1UR-FE)
  // =========================================================
  {
    code: 'P0087',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'محرك',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: '1VD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضغط الديزل ضعيف في لاندكروزر V8 ديزل',
    descriptionAr: 'ضغط الديزل في إحدى أو كلتا مسطرتي V8 أقل من المطلوب.',
    possibleCausesAr: [
      'انسداد فلتر الديزل المزدوج أو سحب هواء في خط التغذية',
      'ضعف صمامات التحكم في طرمبة الضغط العالي',
      'تهريب راجع من أحد البخاخات الثمانية'
    ],
    severity: 'خطير',
    recommendedActionAr: 'ابدأ بتبديل فلاتر الديزل وفحص راجع البخاخات وصمامات الطرمبة.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_filter'
  },
  {
    code: 'P0093',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'محرك',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: '1VD-FTV',
    fuelType: 'diesel',
    titleAr: 'تهريب كبير في نظام ديزل لاندكروزر V8',
    descriptionAr: 'هبوط سريع في ضغط الديزل في محرك 1VD-FTV الثمانية سلندر.',
    possibleCausesAr: [
      'تهريب ديزل ظاهر في المواسير تحت الإنتركولر',
      'فتح صمام أمان المسطرة أو رجوع ديزل عالي من بخاخ',
      'فلتر ديزل مقفل تماماً'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص مواسير المسطرتين وراجع البخاخات الثمانية.',
    verificationStatus: 'مؤكد',
    partId: 'injectors'
  },
  {
    code: 'P0299',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'محرك',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: '1VD-FTV',
    fuelType: 'diesel',
    titleAr: 'ضعف ضغط التيربو في لاندكروزر توين تيربو',
    descriptionAr: 'أحد التيربوين أو كلاهما لا يعطي الضغط المطلوب في محرك 1VD-FTV.',
    possibleCausesAr: [
      'تنسيم في خراطيم التيربو أو مبرد الهواء الإنتركولر',
      'تعليق موتور التيربو المتغير الأيمن أو الأيسر',
      'انسداد دبة الشكمان أو فلاتر الهواء المزدوجة'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص فلاتر الهواء وليات التيربو وموتور التيربو في الضفتين.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس'
  },
  {
    code: 'P0401',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'محرك',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: '1VD-FTV',
    fuelType: 'diesel',
    titleAr: 'انسداد بلف EGR بالكربون (لاندكروزر V8 ديزل)',
    descriptionAr: 'بلفات تدوير العادم المزدوجة في محرك V8 مقفلة بالسخام.',
    possibleCausesAr: [
      'تراكم سخام ثقيل داخل مجاري EGR والثلاجة',
      'تلف أحد صمامي EGR أو حساسهما',
      'اتساخ مبرد EGR'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'تنظيف بلفات ومجاري EGR في الضفتين وفحص أفياشها.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P2002',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'دبة الشكمان',
    modelYear: '2016-2021',
    yearStart: 2016,
    yearEnd: 2021,
    engine: '1VD-FTV',
    fuelType: 'diesel',
    titleAr: 'دبة الشكمان - فلتر الدخان DPF مقفلة بالدخان، تحتاج تنظيف (لاندكروزر)',
    descriptionAr: 'فلتر الدخان في لاندكروزر الديزل الحديث مقفل بالسخام ويحتاج تنظيف.',
    possibleCausesAr: [
      'كثرة الوقوف أو المشاوير القصيرة دون تنظيف تلقائي',
      'انسداد ليات حساس فرق الضغط',
      'خلل في البخاخات أو زيت محرك غير مطابق'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص ليات حساس فرق الضغط وأجرِ تنظيف DPF.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس',
    partId: 'dpf_filter'
  },
  {
    code: 'P0171',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'محرك',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: '1UR-FE',
    fuelType: 'petrol',
    titleAr: 'خليط البترول والهواء ضعيف في الضفة الأولى (لاندكروزر 1UR)',
    descriptionAr: 'محرك V8 البترول يأخذ هواء زائد أو بترول ناقص في الضفة 1.',
    possibleCausesAr: [
      'تنسيم هواء من ليات الثلاجة أو صمام التبخير',
      'اتساخ حساس الهواء MAF أو ضعف طرمبة البترول',
      'تنسيم في قزوز الضفة الأولى قبل حساس الأكسجين'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص ليات الهواء وحساس MAF وضغط البترول.',
    verificationStatus: 'مؤكد',
    partId: 'maf_sensor'
  },
  {
    code: 'P0300',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'محرك',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: '1UR-FE',
    fuelType: 'petrol',
    titleAr: 'تقطيع عشوائي في لاندكروزر V8 بترول',
    descriptionAr: 'تفتفة في أكثر من بستم تضعف عزم المحرك الـ 8 سلندر.',
    possibleCausesAr: [
      'بواجي منتهية أو كويلات ضعيفة',
      'ضعف طرمبة البترول أو اتساخ الفلتر',
      'تنسيم هواء في الثلاجة'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص البواجي والكويلات وضغط طرمبة البترول.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0420',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'دبة الشكمان',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: '1UR-FE',
    fuelType: 'petrol',
    titleAr: 'ضعف كفاءة دبة الشكمان الضفة 1 (لاندكروزر بترول)',
    descriptionAr: 'حساس الشكمان الخلفي يقرأ انخفاض كفاءة الدبة في الضفة الأولى.',
    possibleCausesAr: [
      'تعب دبة الشكمان في الضفة الأولى',
      'تهريب في القزوز أو الشكمان',
      'ضعف حساس الأكسجين'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'افحص الشكمان من التهريب وقراءة الحساسين.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0750',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'جير',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'خلل في بلف التبديل A في جير اللاندكروزر',
    descriptionAr: 'الجير الأوتوماتيك يخبط أو يعلق على نمرة بسبب السولونويد A.',
    possibleCausesAr: [
      'تلف ملف السولونويد A داخل مخ الجير',
      'قطع أو رطوبة في فيش الجير أسفل السيارة (بعد السيول)',
      'وسخ أو نقص زيت الجير'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش الجير الخارجي من الماء والطين وقس مقاومة السولونويد.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'C1201',
    brand: 'Toyota',
    model: 'Land Cruiser',
    system: 'ABS',
    modelYear: '2008-2021',
    yearStart: 2008,
    yearEnd: 2021,
    engine: 'الكل',
    fuelType: 'both',
    titleAr: 'لمبة ABS و 4LO تومض بسبب عطل في المحرك (لاندكروزر)',
    descriptionAr: 'في اللاندكروزر، أي عطل في المكينة يجعل لمبة الدبل 4LO و VSC تومض معها.',
    possibleCausesAr: [
      'وجود كود عطل مسجل في كمبيوتر المحرك',
      'ضعف البطارية',
      'رخاوة فيش كمبيوتر المحرك'
    ],
    severity: 'بسيط',
    recommendedActionAr: 'أصلح عطل المحرك أولاً وستختفي لمبات ABS والدبل تلقائياً.',
    verificationStatus: 'مؤكد'
  },

  // =========================================================
  // 4. KIA (Cerato / GDI)
  // =========================================================
  {
    code: 'P0011',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'خلل توقيت الكامات السحب CVVT (كيا GDI)',
    descriptionAr: 'صمام CVVT في كيا معلق أو استجابته بطيئة، فيضعف السحب وتزيد الصرفية.',
    possibleCausesAr: [
      'زيت المحرك قديم أو ثقيل وسد صمام CVVT',
      'تلف صمام زيت CVVT أو فيشه',
      'تآكل ترس الكامات أو جنزير الصدر'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'غير زيت أصلي مطابق ونظف صمام CVVT واختبره.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0087',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'ضغط طرمبة البترول العالية GDI ضعيف (كيا)',
    descriptionAr: 'محركات GDI فيها طرمبتان (في التانكي وطرمبة ضغط عالي فوق المحرك)؛ الضغط الواصل للبخاخات ضعيف.',
    possibleCausesAr: [
      'ضعف طرمبة البترول داخل التانكي أو انسداد الفلتر',
      'تلف طرمبة الضغط العالي GDI فوق المكينة أو تآكل كامة التشغيل',
      'خلل في حساس ضغط المسطرة GDI'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص ضغط الطرمبة الخلفية أولاً (يجب أن يكون ثابتاً) ثم افحص طرمبة GDI العلوية.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0130',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'خلل في حساس الأكسجين الأمامي (كيا)',
    descriptionAr: 'إشارة حساس الشكمان الأول مقطوعة أو متجمدة فيزيد استهلاك البترول.',
    possibleCausesAr: [
      'تلف حساس الأكسجين الأمامي بسبب رداءة البترول',
      'قطع أو احتراق في سلك الحساس',
      'تآكل في فيش الحساس'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الفيش والأسلاك وقراءة الحساس الحية.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0171',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'خليط البترول والهواء ضعيف، الهواء أكثر من البترول (كيا GDI)',
    descriptionAr: 'وجود تنسيم هواء أو ضعف في تغذية البترول لمحرك كيا.',
    possibleCausesAr: [
      'تنسيم هواء من ليات الفاكيوم أو بلف التبخير PCV',
      'ضعف طرمبة البترول أو اتساخ الفلتر',
      'توسخ بخاخات GDI بالرواسب'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص ليات الهواء وبلف PCV وضغط البترول.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_filter'
  },
  {
    code: 'P0300',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'تقطيع عشوائي في محرك كيا GDI',
    descriptionAr: 'المحرك يرج ويتقطع عند الدعسة أو الوقوف.',
    possibleCausesAr: [
      'تآكل البواجي (محركات GDI حساسة جداً لنوع البواجي)',
      'تلف أحد الكويلات أو تهريب شرارة',
      'تراكم كربون على صبابات السحب أو ضعف بخاخات GDI'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص البواجي والكويلات وضغط البترول.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0301',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'تقطيع في البستم رقم 1 (كيا)',
    descriptionAr: 'البستم الأول لا يحرق مضبوط في محرك كيا.',
    possibleCausesAr: [
      'كويل أو بوجي رقم 1 خربان',
      'بخاخ GDI رقم 1 مسدود أو يقطر',
      'ضعف كبس البستم رقم 1'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'بدل الكويل والبوجي مع بستم ثاني للتأكد.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0335',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'عطل حساس الكرنك (مشهور جداً في كيا)',
    descriptionAr: 'في الكيا، تلف حساس الكرنك يسبب نزول عداد RPM للصفر وتأخر تشغيل أو تطفئة مفاجئة.',
    possibleCausesAr: [
      'تلف حساس الكرنك (عطل شائع في كيا مع الحرارة)',
      'رخاوة في فيش الحساس أو سلكه',
      'اتساخ الحساس بالزيت والبرادة'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص فيش الحساس وتأكد من قراءة RPM أثناء السلف؛ غالباً يحتاج حساس أصلي.',
    verificationStatus: 'مؤكد',
    partId: 'ckp_sensor'
  },
  {
    code: 'P0420',
    brand: 'Kia',
    model: 'Cerato',
    system: 'دبة الشكمان',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'ضعف كفاءة دبة الشكمان (كيا)',
    descriptionAr: 'دبة الشكمان في الكيا ضعفت أو مقفلة جزئياً فتولع لمبة المكينة.',
    possibleCausesAr: [
      'تكسر أو تآكل قلب دبة الشكمان الأمامية',
      'تهريب في الشكمان',
      'خلل في حساس الأكسجين'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'انتبه: إذا الدبة متفتتة في كيا قد يرجع فتاتها للمكينة، افحصها بالكاميرا أو بالفك.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0700',
    brand: 'Kia',
    model: 'Cerato',
    system: 'جير',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'عطل مسجل في كمبيوتر الجير الأوتوماتيك (كيا)',
    descriptionAr: 'كمبيوتر الجير يطلب فحص أعطال الجير (غالباً سلك سولونويد أو حساس حرارة زيت الجير).',
    possibleCausesAr: [
      'تلف ضفيرة الجير الداخلية أو حساس حرارة زيت الجير',
      'ضعف أو نقص زيت الجير',
      'خلل في بلف تبديل الجير'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص أكواد الجير الداخلية وفيش الجير الأمامي.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس'
  },
  {
    code: 'P1326',
    brand: 'Kia',
    model: 'Cerato',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'تنبيه حساس الطرقعة (KSDS) - فحص سبائك الكرنك GDI (كيا)',
    descriptionAr: 'نظام حماية محركات كيا GDI رصد اهتزازاً أو طرقعة غير طبيعية ودخل وضع الحماية.',
    possibleCausesAr: [
      'بداية صوت أو تآكل في سبائك عمود الكرنك (معروف في GDI)',
      'تلف حساس الطرقعة (Knock Sensor) أو فيشه',
      'تحديث برمجة كمبيوتر غير مكتمل أو بترول رديء جداً'
    ],
    severity: 'خطير',
    recommendedActionAr: 'لا تكمل القيادة بسرعة عالية! افحص صوت أسفل المحرك واختبر خلوص السبائك وحساس الطرقعة.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس'
  },

  // =========================================================
  // 5. HYUNDAI (Elantra / GDI)
  // =========================================================
  {
    code: 'P0014',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'خلل توقيت كامات العادم CVVT (هيونداي GDI)',
    descriptionAr: 'صمام CVVT جهة العادم لا يتحكم بتوقيت الكامة بشكل صحيح في هيونداي.',
    possibleCausesAr: [
      'انسداد مصفاة صمام CVVT بسبب تأخير تغيير الزيت',
      'عطل كهربائي في صمام CVVT العادم',
      'مشكلة في ترس التوقيت أو الجنزير'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'نظف صمام CVVT وغير زيت المحرك بزيت مناسب.',
    verificationStatus: 'مؤكد'
  },
  {
    code: 'P0087',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'ضغط طرمبة البترول العالية GDI ضعيف (هيونداي)',
    descriptionAr: 'انخفاض ضغط البترول العالي في مسطرة الحقن المباشر GDI.',
    possibleCausesAr: [
      'ضعف طرمبة التانكي أو انسداد فلتر البترول الخلفي',
      'تلف طرمبة الضغط العالي GDI أعلى المحرك',
      'خلل في حساس ضغط المسطرة'
    ],
    severity: 'خطير',
    recommendedActionAr: 'اختبر ضغط الطرمبة الخلفية أولاً قبل تغيير طرمبة GDI العلوية.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_pump'
  },
  {
    code: 'P0106',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'قراءة حساس ضغط الثلاجة MAP غير منطقية (هيونداي)',
    descriptionAr: 'هيونداي تعتمد غالباً على حساس MAP في الثلاجة؛ القراءة لا تطابق فتحة البوابة.',
    possibleCausesAr: [
      'توسخ حساس MAP بزيت بلف التبخير',
      'تنسيم هواء في الثلاجة أو خرطوم البوستر',
      'تلف حساس MAP نفسه'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'فك حساس MAP ونظفه وافحص الثلاجة من التنسيم.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس',
    partId: 'maf_sensor'
  },
  {
    code: 'P0171',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'خليط البترول والهواء ضعيف، الهواء أكثر من البترول (هيونداي)',
    descriptionAr: 'تسريب هواء للثلاجة أو ضعف في ضغط البترول يسبب تفتفة.',
    possibleCausesAr: [
      'تنسيم في ليات الفاكيوم أو بلف التبخير',
      'ضعف طرمبة البترول أو فلتر مسدود',
      'اتساخ بخاخات GDI'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص التنسيم وضغط طرمبة البترول.',
    verificationStatus: 'مؤكد',
    partId: 'fuel_filter'
  },
  {
    code: 'P0300',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'تقطيع عشوائي في محرك هيونداي GDI',
    descriptionAr: 'تقطيع ورجة في عدة بساتم في محرك الهيواندي.',
    possibleCausesAr: [
      'بواجي تعبانة أو كويلات ضعيفة',
      'ضعف ضغط البترول أو اتساخ البخاخات',
      'تراكم كربون على بلوف السحب في GDI'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص البواجي والكويلات وضغط الوقود.',
    verificationStatus: 'مؤكد',
    partId: 'spark_plugs'
  },
  {
    code: 'P0302',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'تقطيع في البستم رقم 2 (هيونداي)',
    descriptionAr: 'عدم انتظام الاحتراق في البستم الثاني.',
    possibleCausesAr: [
      'تلف كويل أو بوجي رقم 2',
      'ضعف بخاخ رقم 2 أو فيشه',
      'تآكل سلك الكويل'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'بدل الكويل رقم 2 مع رقم 1 للتأكد.',
    verificationStatus: 'مؤكد',
    partId: 'ignition_coils'
  },
  {
    code: 'P0335',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'عطل حساس الكرنك (هيونداي)',
    descriptionAr: 'توقف أو صعوبة تشغيل وسقوط عداد RPM أثناء المشي أو السلف.',
    possibleCausesAr: [
      'تلف حساس الكرنك (عطل شائع جداً في هيونداي)',
      'ارتخاء في فيش الحساس',
      'قطع في سلك الحساس'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص الفيش والسلك؛ غالباً يتطلب تغيير حساس كرنك أصلي.',
    verificationStatus: 'مؤكد',
    partId: 'ckp_sensor'
  },
  {
    code: 'P0420',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'دبة الشكمان',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'ضعف كفاءة دبة الشكمان (هيونداي)',
    descriptionAr: 'ضعف في تنقية الدخان من دبة الشكمان الأمامية.',
    possibleCausesAr: [
      'تعب أو تفتت دبة الشكمان',
      'تهريب في الشكمان',
      'ضعف حساس الأكسجين'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'افحص الدبة قبل أن تتفتت وتسحب للمحرك وتخرب البساتم.',
    verificationStatus: 'مؤكد',
    partId: 'o2_sensor'
  },
  {
    code: 'P0700',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'جير',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'تنبيه عطل في كمبيوتر الجير الأوتوماتيك (هيونداي)',
    descriptionAr: 'كمبيوتر الجير سجل عطلاً وطلب إشعال لمبة المكينة.',
    possibleCausesAr: [
      'تلف حساس حرارة زيت الجير أو ضفيرة الجير الداخلية',
      'نقص أو احتراق زيت الجير',
      'خلل في أحد سولونويدات الجير'
    ],
    severity: 'متوسط',
    recommendedActionAr: 'اقرأ أكواد الجير الداخلية وافحص مستوى ولون زيت الجير.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس'
  },
  {
    code: 'P1326',
    brand: 'Hyundai',
    model: 'Elantra',
    system: 'محرك',
    modelYear: '2012-2025',
    yearStart: 2012,
    yearEnd: 2025,
    engine: 'GDI',
    fuelType: 'petrol',
    titleAr: 'تنبيه حساس الطرقعة (KSDS) - فحص سبائك الكرنك GDI (هيونداي)',
    descriptionAr: 'نظام الأمان في هيونداي GDI رصد اهتزازاً في البلوك وحدد السرعة لحماية المحرك.',
    possibleCausesAr: [
      'تآكل سبائك عمود الكرنك في محركات GDI',
      'تلف حساس الطرقعة أو تآكل فيشه',
      'طرقعة احتراق بسبب بترول رديء جداً'
    ],
    severity: 'خطير',
    recommendedActionAr: 'افحص المحرك من أي صوت طقطقة في الكرتير أولاً وافحص حساس الطرقعة.',
    verificationStatus: 'غير مؤكد - يحتاج مراجعة مهندس'
  }
];
