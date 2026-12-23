import { FuelType, VehicleCategoryKey } from '../types/hiace';

export interface HiacePartImage {
  id: string;
  nameAr: string;
  functionSummaryAr: string;
  symptomsAr: string;
  locationCaptionAr: string;
  isIllustrative: boolean;
  disclaimerAr: string;
  healthyImage: string;
  faultyImage: string;
  locationImage: string;
  relatedCodes: string[];
  supportedVehicles: VehicleCategoryKey[];
}

const ALL_SIX_VEHICLES: VehicleCategoryKey[] = ['hiace', 'hilux', 'corolla', 'landcruiser', 'kia', 'hyundai'];
const DIESEL_CAPABLE_VEHICLES: VehicleCategoryKey[] = ['hiace', 'hilux', 'landcruiser'];

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

function makePartSvg(opts: {
  title: string;
  badge: string;
  accent: string;
  bg: string;
  shape: string;
}): string {
  return svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" width="360" height="220">
  <rect width="360" height="220" rx="14" fill="${opts.bg}"/>
  <rect x="8" y="8" width="344" height="204" rx="10" fill="none" stroke="${opts.accent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <g transform="translate(0, 8)">${opts.shape}</g>
  <rect x="16" y="16" width="110" height="26" rx="6" fill="${opts.accent}" fill-opacity="0.18" stroke="${opts.accent}" stroke-width="1"/>
  <text x="71" y="33" font-family="Cairo, Arial, sans-serif" font-size="13" font-weight="700" fill="${opts.accent}" text-anchor="middle">${opts.badge}</text>
  <text x="180" y="198" font-family="Cairo, Arial, sans-serif" font-size="14" font-weight="700" fill="#E2E8F0" text-anchor="middle">${opts.title}</text>
</svg>`);
}

function makeEngineLocationSvg(opts: {
  partName: string;
  cx: number;
  cy: number;
  r?: number;
  zoneLabel: string;
}): string {
  const radius = opts.r ?? 26;
  return svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" width="360" height="220">
  <rect width="360" height="220" rx="14" fill="#0F172A"/>
  <!-- Hiace cab & engine bay schematic -->
  <rect x="24" y="24" width="312" height="156" rx="12" fill="#162032" stroke="#334155" stroke-width="1.5"/>
  <!-- Engine block center -->
  <rect x="115" y="54" width="125" height="94" rx="8" fill="#1E293B" stroke="#475569" stroke-width="2"/>
  <line x1="135" y1="68" x2="220" y2="68" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
  <line x1="135" y1="84" x2="220" y2="84" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
  <line x1="135" y1="100" x2="220" y2="100" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
  <line x1="135" y1="116" x2="220" y2="116" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
  <!-- Air box (left) -->
  <rect x="36" y="42" width="56" height="44" rx="6" fill="#0F172A" stroke="#475569" stroke-width="1.5"/>
  <path d="M92 64 L115 72" stroke="#64748B" stroke-width="6" fill="none"/>
  <!-- Exhaust / DPF line (right & bottom) -->
  <path d="M240 120 L292 120 L314 148 L328 148" stroke="#64748B" stroke-width="7" fill="none" stroke-linecap="round"/>
  <!-- Fuel tank / pump (bottom left) -->
  <rect x="40" y="122" width="52" height="42" rx="6" fill="#0F172A" stroke="#475569" stroke-width="1.5"/>
  <!-- Wheel / ABS corner (top right) -->
  <circle cx="302" cy="56" r="22" fill="#0F172A" stroke="#475569" stroke-width="2"/>
  <circle cx="302" cy="56" r="9" fill="#334155"/>
  <!-- Labels -->
  <text x="177" y="138" font-family="Cairo, Arial, sans-serif" font-size="11" fill="#94A3B8" text-anchor="middle">المحرك</text>
  <text x="64" y="68" font-family="Cairo, Arial, sans-serif" font-size="10" fill="#94A3B8" text-anchor="middle">الهواء</text>
  <text x="66" y="147" font-family="Cairo, Arial, sans-serif" font-size="10" fill="#94A3B8" text-anchor="middle">الخزان</text>
  <text x="302" y="92" font-family="Cairo, Arial, sans-serif" font-size="10" fill="#94A3B8" text-anchor="middle">التاير</text>
  <text x="290" y="166" font-family="Cairo, Arial, sans-serif" font-size="10" fill="#94A3B8" text-anchor="middle">الشكمان</text>
  <!-- Red target circle -->
  <circle cx="${opts.cx}" cy="${opts.cy}" r="${radius}" fill="#EF4444" fill-opacity="0.18" stroke="#EF4444" stroke-width="3.5"/>
  <circle cx="${opts.cx}" cy="${opts.cy}" r="5" fill="#EF4444"/>
  <text x="180" y="203" font-family="Cairo, Arial, sans-serif" font-size="13" font-weight="700" fill="#F87171" text-anchor="middle">موقع ${opts.partName}: ${opts.zoneLabel}</text>
</svg>`);
}

export const HIACE_PARTS_IMAGES: HiacePartImage[] = [
  {
    id: 'maf_sensor',
    nameAr: 'حساس الهواء (MAF)',
    functionSummaryAr: 'يقيس كمية الهواء اللي يدخل للمحرك عشان الكمبيوتر يوزن الديزل أو البترول صح.',
    symptomsAr: 'إذا توسخ أو خرب: الباص يضعف في الطلوع، يصرف وقود زيادة، أو يطلع دخان.',
    locationCaptionAr: 'هنا مكانها في باصك، راكب على خرطوم الهواء جنب علبة فلتر الهواء.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'حساس هواء سليم ونظيف',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="135" y="55" width="90" height="72" rx="10" fill="#1E293B" stroke="#10B981" stroke-width="2.5"/>
              <rect x="155" y="42" width="50" height="16" rx="4" fill="#334155"/>
              <circle cx="180" cy="91" r="16" fill="#0F172A" stroke="#34D399" stroke-width="2"/>
              <line x1="172" y1="91" x2="188" y2="91" stroke="#34D399" stroke-width="2"/>`
    }),
    faultyImage: makePartSvg({
      title: 'حساس هواء متسخ بالزيت والغبار',
      badge: 'خربان / وسخ',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="135" y="55" width="90" height="72" rx="10" fill="#27171B" stroke="#EF4444" stroke-width="2.5"/>
              <rect x="155" y="42" width="50" height="16" rx="4" fill="#451A24"/>
              <circle cx="180" cy="91" r="16" fill="#1C1917" stroke="#F87171" stroke-width="2"/>
              <circle cx="174" cy="88" r="5" fill="#78350F"/><circle cx="185" cy="94" r="6" fill="#451A03"/>
              <path d="M150 65 L210 118" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'حساس الهواء',
      cx: 102,
      cy: 68,
      zoneLabel: 'جنب علبة فلتر الهواء'
    }),
    relatedCodes: ['P0100', 'P0101', 'P0102', 'P0103', 'P0106', 'P0110'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'o2_sensor',
    nameAr: 'حساس الأكسجين (الشكمان)',
    functionSummaryAr: 'يفحص الدخان الخارج من الشكمان عشان يضبط صرفية البترول ويحافظ على عزم الباص.',
    symptomsAr: 'إذا خرب: تولع لمبة المحرك في الطبلون ويزيد صرف البترول بشكل واضح.',
    locationCaptionAr: 'هنا مكانها في باصك، راكب في بداية ماصورة الشكمان تحت المحرك.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'حساس أكسجين سليم',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="165" y="44" width="30" height="44" rx="4" fill="#94A3B8"/>
              <rect x="155" y="88" width="50" height="14" rx="2" fill="#475569"/>
              <rect x="168" y="102" width="24" height="34" rx="4" fill="#CBD5E1"/>
              <path d="M180 44 C180 28 215 28 215 44" stroke="#10B981" stroke-width="3" fill="none"/>`
    }),
    faultyImage: makePartSvg({
      title: 'حساس أكسجين محروق ومغطى بالكربون',
      badge: 'خربان / محروق',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="165" y="44" width="30" height="44" rx="4" fill="#44403C"/>
              <rect x="155" y="88" width="50" height="14" rx="2" fill="#292524"/>
              <rect x="168" y="102" width="24" height="34" rx="4" fill="#1C1917" stroke="#EF4444" stroke-width="1.5"/>
              <path d="M150 55 L210 130" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'حساس الأكسجين',
      cx: 262,
      cy: 120,
      zoneLabel: 'بداية ماصورة الشكمان'
    }),
    relatedCodes: ['P0130', 'P0131', 'P0132', 'P0133', 'P0135', 'P0171', 'P0172', 'P0420'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'ckp_sensor',
    nameAr: 'حساس الكرنك',
    functionSummaryAr: 'يخبر الكمبيوتر بسرعة دوران عمود الكرنك ومكان البساتم عشان يضبط وقت التشغيل.',
    symptomsAr: 'إذا خرب أو انقطع سلكه: الباص يطفي فجأة أو يدور سلف ولا يشتغل أبداً.',
    locationCaptionAr: 'هنا مكانها في باصك، أسفل جنب المكينة قريب من بكرة الكرنك أو الفلايويل.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'حساس كرنك سليم',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="128" y="75" width="70" height="36" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="2"/>
              <rect x="198" y="83" width="38" height="20" rx="4" fill="#64748B"/>
              <circle cx="144" cy="93" r="6" fill="#0F172A" stroke="#10B981" stroke-width="2"/>`
    }),
    faultyImage: makePartSvg({
      title: 'حساس كرنك مكسور أو مملح بالزيت',
      badge: 'خربان',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="128" y="75" width="70" height="36" rx="8" fill="#291A1E" stroke="#EF4444" stroke-width="2"/>
              <path d="M198 83 L228 85 L222 103 L198 103 Z" fill="#44403C"/>
              <path d="M135 65 L225 120" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'حساس الكرنك',
      cx: 178,
      cy: 138,
      zoneLabel: 'أسفل جانب المحرك'
    }),
    relatedCodes: ['P0335', 'P0336', 'P0340'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'injectors',
    nameAr: 'البخاخات',
    functionSummaryAr: 'ترش الديزل أو البترول بضغط دقيق جداً داخل كل بستم. في الديزل تحتاج برمجة كود 30 حرف عند التغيير.',
    symptomsAr: 'إذا خربت: الباص يدخن أسود أو أبيض، يتأخر في التشغيل الصباح، ويرج في الوقوف.',
    locationCaptionAr: 'هنا مكانها في باصك، راكبة في رأس المحرك من الأعلى متصلة بمواسير الديزل.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'بخاخ ديزل/بترول سليم وموزون',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="166" y="34" width="28" height="24" rx="4" fill="#334155" stroke="#10B981" stroke-width="2"/>
              <rect x="158" y="58" width="44" height="44" rx="4" fill="#64748B"/>
              <rect x="172" y="102" width="16" height="42" rx="3" fill="#CBD5E1"/>
              <polygon points="175,144 185,144 180,156" fill="#34D399"/>`
    }),
    faultyImage: makePartSvg({
      title: 'بخاخ مقفل بالكربون أو يهرب راجع',
      badge: 'خربان / مقفل',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="166" y="34" width="28" height="24" rx="4" fill="#451A24" stroke="#EF4444" stroke-width="2"/>
              <rect x="158" y="58" width="44" height="44" rx="4" fill="#44403C"/>
              <rect x="172" y="102" width="16" height="42" rx="3" fill="#292524"/>
              <circle cx="180" cy="148" r="10" fill="#78350F" opacity="0.85"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'البخاخات',
      cx: 178,
      cy: 76,
      zoneLabel: 'أعلى رأس المحرك'
    }),
    relatedCodes: ['P0200', 'P0201', 'P0202', 'P0203', 'P0204', 'P0263', 'P0266', 'P0269', 'P0272', 'P1215', 'P1272'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'spark_plugs',
    nameAr: 'البلاكات (شمعات الاحتراق)',
    functionSummaryAr: 'البلاكات: هي اللي تولع البترول في المحرك، إذا خربت السيارة تتقطع.',
    symptomsAr: 'إذا خربت أو انتهى عمرها: تفتفة وتقطيع في المشي، ضعف سحب، وصعوبة تشغيل.',
    locationCaptionAr: 'هنا مكانها في باصك، داخل رأس المحرك البترول 2TR-FE تحت الكويلات مباشرة.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'بلاك سليم شرارة نظيفة',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="174" y="34" width="12" height="14" rx="2" fill="#CBD5E1"/>
              <rect x="169" y="48" width="22" height="42" rx="3" fill="#F8FAFC"/>
              <rect x="164" y="90" width="32" height="16" rx="2" fill="#94A3B8"/>
              <rect x="172" y="106" width="16" height="32" rx="2" fill="#64748B"/>
              <path d="M180 140 L180 148 L188 148" stroke="#10B981" stroke-width="3" fill="none"/>`
    }),
    faultyImage: makePartSvg({
      title: 'بلاك محروق ومكربن بالزيت',
      badge: 'محروق',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="174" y="34" width="12" height="14" rx="2" fill="#78716C"/>
              <rect x="169" y="48" width="22" height="42" rx="3" fill="#D6D3D1"/>
              <rect x="164" y="90" width="32" height="16" rx="2" fill="#44403C"/>
              <rect x="172" y="106" width="16" height="32" rx="2" fill="#1C1917"/>
              <circle cx="180" cy="144" r="9" fill="#EF4444" fill-opacity="0.45"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'البلاكات',
      cx: 178,
      cy: 92,
      zoneLabel: 'رأس المحرك البترول تحت الكويلات'
    }),
    relatedCodes: ['P0300', 'P0301', 'P0302', 'P0303', 'P0304'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'ignition_coils',
    nameAr: 'الكويلات',
    functionSummaryAr: 'تضخم كهرباء البطارية وتعطيها للبلاكات عشان تطلع الشرارة القوية في محرك البترول.',
    symptomsAr: 'إذا تعطل كويل: بستم واحد يتوقف، الباص يرج بقوة وتطلع ريحة بترول غير محروق.',
    locationCaptionAr: 'هنا مكانها في باصك، راكبة فوق البلاكات مباشرة أعلى غطاء البلوف.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'كويل إشعال سليم',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="148" y="46" width="64" height="32" rx="6" fill="#1E293B" stroke="#10B981" stroke-width="2"/>
              <rect x="170" y="78" width="20" height="68" rx="4" fill="#334155"/>
              <rect x="166" y="138" width="28" height="12" rx="3" fill="#10B981"/>`
    }),
    faultyImage: makePartSvg({
      title: 'كويل مشقق ويهرب كهرباء',
      badge: 'خربان',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="148" y="46" width="64" height="32" rx="6" fill="#291A1E" stroke="#EF4444" stroke-width="2"/>
              <rect x="170" y="78" width="20" height="68" rx="4" fill="#44403C"/>
              <path d="M174 88 L186 108 L173 128" stroke="#FBBF24" stroke-width="2.5" fill="none"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'الكويلات',
      cx: 178,
      cy: 64,
      zoneLabel: 'أعلى غطاء البلوف (بترول)'
    }),
    relatedCodes: ['P0351', 'P0352', 'P0353', 'P0354', 'P0300', 'P0301', 'P0302', 'P0303', 'P0304'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'fuel_pump',
    nameAr: 'طرمبة البترول / الديزل',
    functionSummaryAr: 'تضخ الوقود من الخزان إلى المحرك بضغط ثابت حتى في الطلعات الطويلة.',
    symptomsAr: 'إذا ضعفت: الباص يقطع لما تدوس دعسة كاملة أو يطفي وهو حامي في الطلعة.',
    locationCaptionAr: 'هنا مكانها في باصك، داخل خزان البترول (أو طرمبة الضغط العالي جنب المكينة في الديزل).',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'طرمبة وقود سليمة',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="145" y="44" width="70" height="90" rx="12" fill="#1E293B" stroke="#10B981" stroke-width="2"/>
              <rect x="168" y="30" width="24" height="14" fill="#64748B"/>
              <rect x="155" y="134" width="50" height="14" rx="6" fill="#34D399" fill-opacity="0.4"/>`
    }),
    faultyImage: makePartSvg({
      title: 'طرمبة ضعيفة ومسدودة بالصدأ',
      badge: 'ضعيفة / خربانة',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="145" y="44" width="70" height="90" rx="12" fill="#291A1E" stroke="#EF4444" stroke-width="2"/>
              <rect x="168" y="30" width="24" height="14" fill="#44403C"/>
              <rect x="155" y="134" width="50" height="14" rx="6" fill="#78350F"/>
              <path d="M140 50 L220 130" stroke="#EF4444" stroke-width="3"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'طرمبة الوقود',
      cx: 66,
      cy: 143,
      zoneLabel: 'داخل خزان الوقود'
    }),
    relatedCodes: ['P0087', 'P0088', 'P0093', 'P0191', 'P0627', 'P0628', 'P0629', 'P1226', 'P1228'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'dpf_filter',
    nameAr: 'دبة الشكمان - فلتر الدخان (DPF)',
    functionSummaryAr: 'فلتر في الشكمان يمسك الدخان الأسود، إذا تقفلت السيارة تضعف وتأكل ديزل.',
    symptomsAr: 'إذا تقفلت بالدخان: لمبة الدبة تولع في الطبلون، الباص يخنق ويضعف عزمه ويصرف ديزل.',
    locationCaptionAr: 'هنا مكانها في باصك، تحت الباص في وسط ماصورة الشكمان (لموديلات الديزل الحديثة مثل 1GD).',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'دبة شكمان نظيفة ومفتوحة',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="115" y="64" width="130" height="58" rx="22" fill="#334155" stroke="#10B981" stroke-width="2.5"/>
              <rect x="85" y="84" width="30" height="18" fill="#64748B"/>
              <rect x="245" y="84" width="30" height="18" fill="#64748B"/>
              <line x1="145" y1="74" x2="145" y2="112" stroke="#10B981" stroke-width="2"/>
              <line x1="180" y1="74" x2="180" y2="112" stroke="#10B981" stroke-width="2"/>
              <line x1="215" y1="74" x2="215" y2="112" stroke="#10B981" stroke-width="2"/>`
    }),
    faultyImage: makePartSvg({
      title: 'دبة الشكمان مقفلة بالدخان والسخام',
      badge: 'مقفلة بالدخان',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="115" y="64" width="130" height="58" rx="22" fill="#292524" stroke="#EF4444" stroke-width="2.5"/>
              <rect x="85" y="84" width="30" height="18" fill="#44403C"/>
              <rect x="245" y="84" width="30" height="18" fill="#44403C"/>
              <rect x="135" y="72" width="90" height="42" rx="8" fill="#09090B" opacity="0.85"/>
              <text x="180" y="97" font-family="Cairo, Arial" font-size="12" fill="#F87171" text-anchor="middle">مقفلة</text>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'دبة الشكمان',
      cx: 300,
      cy: 138,
      zoneLabel: 'تحت الباص في الشكمان'
    }),
    relatedCodes: ['P2002', 'P2458', 'P2459', 'P2463'],
    supportedVehicles: DIESEL_CAPABLE_VEHICLES
  },
  {
    id: 'abs_sensor',
    nameAr: 'حساس ABS (مانع الانزلاق)',
    functionSummaryAr: 'يقيس سرعة دوران كل تاير عشان الفرامل ما تقفل التواير وقت الفرملة القوية.',
    symptomsAr: 'إذا انقطع سلكه أو اتسخ: تولع لمبة ABS في الطبلون وأحياناً يثقل الجير الأوتوماتيك.',
    locationCaptionAr: 'هنا مكانها في باصك، خلف هوب كل تاير عند الترس المسنن.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'حساس ABS سليم',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<circle cx="180" cy="92" r="34" fill="#1E293B" stroke="#64748B" stroke-width="5" stroke-dasharray="8 4"/>
              <rect x="172" y="42" width="16" height="32" rx="4" fill="#10B981"/>`
    }),
    faultyImage: makePartSvg({
      title: 'حساس ABS مقطوع السلك أو متسخ',
      badge: 'خربان / مقطوع',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<circle cx="180" cy="92" r="34" fill="#291A1E" stroke="#78350F" stroke-width="5" stroke-dasharray="8 4"/>
              <rect x="172" y="42" width="16" height="24" rx="4" fill="#EF4444"/>
              <path d="M150 55 L210 125" stroke="#EF4444" stroke-width="3"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'حساس ABS',
      cx: 302,
      cy: 56,
      zoneLabel: 'خلف هوب التاير'
    }),
    relatedCodes: ['C0200', 'C0205', 'C0210', 'C0215', 'C0220', 'C1223', 'C1241'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'air_filter',
    nameAr: 'فلتر الهواء',
    functionSummaryAr: 'ينقي الهواء الداخل للمحرك من التراب والغبار في طرق اليمن، ويحمي التيربو وحساس الهواء.',
    symptomsAr: 'إذا تقفل بالتراب: الباص يختنق، يطلع دخان أسود، ويأكل وقود زيادة.',
    locationCaptionAr: 'هنا مكانها في باصك، داخل علبة الهواء السوداء تحت المرتبة أو في الصدر الأمامي.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'فلتر هواء نظيف',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="120" y="54" width="120" height="78" rx="10" fill="#FEF3C7" stroke="#10B981" stroke-width="3"/>
              <line x1="138" y1="62" x2="138" y2="124" stroke="#D97706" stroke-width="2"/>
              <line x1="158" y1="62" x2="158" y2="124" stroke="#D97706" stroke-width="2"/>
              <line x1="178" y1="62" x2="178" y2="124" stroke="#D97706" stroke-width="2"/>
              <line x1="198" y1="62" x2="198" y2="124" stroke="#D97706" stroke-width="2"/>
              <line x1="218" y1="62" x2="218" y2="124" stroke="#D97706" stroke-width="2"/>`
    }),
    faultyImage: makePartSvg({
      title: 'فلتر هواء مقفل بالتراب والزيت',
      badge: 'مقفل بالتراب',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="120" y="54" width="120" height="78" rx="10" fill="#44403C" stroke="#EF4444" stroke-width="3"/>
              <circle cx="155" cy="88" r="16" fill="#1C1917" opacity="0.8"/>
              <circle cx="198" cy="102" r="20" fill="#292524" opacity="0.85"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'فلتر الهواء',
      cx: 64,
      cy: 64,
      zoneLabel: 'داخل علبة الهواء'
    }),
    relatedCodes: ['P0101', 'P0172', 'P0299'],
    supportedVehicles: ALL_SIX_VEHICLES
  },
  {
    id: 'fuel_filter',
    nameAr: 'فلتر البترول / الديزل',
    functionSummaryAr: 'يصفي الديزل أو البترول من الوسخ والماء قبل ما يوصل للطرمبة والبخاخات الغالية.',
    symptomsAr: 'إذا تقفل بالوسخ: الباص يقطع في الطلوع، يطفي فجأة، وتظهر لمبة فلتر الديزل في الطبلون.',
    locationCaptionAr: 'هنا مكانها في باصك، في خط الوقود قريب من المحرك أو بجانب الخزان مع مضخة التحضير اليدوية.',
    isIllustrative: true,
    disclaimerAr: 'صورة توضيحية، وليست صورة حقيقية لنفس الموديل، حتى لا نضلل الزبون',
    healthyImage: makePartSvg({
      title: 'فلتر وقود نظيف',
      badge: 'سليم',
      accent: '#10B981',
      bg: '#0C1814',
      shape: `<rect x="150" y="48" width="60" height="86" rx="10" fill="#E2E8F0" stroke="#10B981" stroke-width="3"/>
              <rect x="166" y="34" width="28" height="14" rx="3" fill="#475569"/>
              <rect x="160" y="76" width="40" height="24" rx="4" fill="#10B981" fill-opacity="0.25"/>`
    }),
    faultyImage: makePartSvg({
      title: 'فلتر وقود مقفل بالوسخ والماء',
      badge: 'مقفل بالوسخ',
      accent: '#EF4444',
      bg: '#1A0F12',
      shape: `<rect x="150" y="48" width="60" height="86" rx="10" fill="#57534E" stroke="#EF4444" stroke-width="3"/>
              <rect x="166" y="34" width="28" height="14" rx="3" fill="#292524"/>
              <path d="M145 55 L215 130" stroke="#EF4444" stroke-width="3"/>`
    }),
    locationImage: makeEngineLocationSvg({
      partName: 'فلتر الوقود',
      cx: 96,
      cy: 128,
      zoneLabel: 'على خط الوقود بجانب المحرك'
    }),
    relatedCodes: ['P0087', 'P0093', 'P0191', 'P1226', 'P1251'],
    supportedVehicles: ALL_SIX_VEHICLES
  }
];

export function getPartsForVehicle(
  vehicleKey: VehicleCategoryKey = 'hiace',
  fuelType?: FuelType
): HiacePartImage[] {
  return HIACE_PARTS_IMAGES.filter((p) => {
    if (!p.supportedVehicles.includes(vehicleKey)) return false;
    if (fuelType === 'petrol' && p.id === 'dpf_filter') return false;
    if (fuelType === 'diesel' && (p.id === 'spark_plugs' || p.id === 'ignition_coils')) return false;
    return true;
  });
}

export function findPartForCode(
  code: string,
  vehicleKey: VehicleCategoryKey = 'hiace',
  fuelType?: FuelType
): HiacePartImage | undefined {
  const upper = code.trim().toUpperCase();
  const candidates = getPartsForVehicle(vehicleKey, fuelType);
  return candidates.find((p) => p.relatedCodes.includes(upper));
}
