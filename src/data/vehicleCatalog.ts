import { Bus, EngineType, FuelType, VehicleBrand, VehicleCategoryKey, VehicleModel } from '../types/hiace';

export interface VehicleCatalogItem {
  key: VehicleCategoryKey;
  shortNameAr: string;
  fullNameAr: string;
  brand: VehicleBrand;
  model: VehicleModel;
  brandAr: string;
  modelAr: string;
  phaseLabelAr: string;
  defaultYear: number;
  engines: {
    engine: EngineType;
    labelAr: string;
    fuelType: FuelType;
    defaultHasDpf: boolean;
  }[];
}

export const VEHICLE_CATALOG: VehicleCatalogItem[] = [
  {
    key: 'hiace',
    shortNameAr: 'هايس',
    fullNameAr: 'تويوتا هايس',
    brand: 'Toyota',
    model: 'Hiace',
    brandAr: 'تويوتا',
    modelAr: 'هايس',
    phaseLabelAr: 'الأساسي',
    defaultYear: 2015,
    engines: [
      { engine: '2KD-FTV', labelAr: '2KD-FTV (ديزل)', fuelType: 'diesel', defaultHasDpf: false },
      { engine: '1KD-FTV', labelAr: '1KD-FTV (ديزل)', fuelType: 'diesel', defaultHasDpf: false },
      { engine: '1GD-FTV', labelAr: '1GD-FTV (ديزل حديث)', fuelType: 'diesel', defaultHasDpf: true },
      { engine: '2TR-FE', labelAr: '2TR-FE (بترول)', fuelType: 'petrol', defaultHasDpf: false },
    ],
  },
  {
    key: 'hilux',
    shortNameAr: 'هيلوكس',
    fullNameAr: 'تويوتا هيلوكس',
    brand: 'Toyota',
    model: 'Hilux',
    brandAr: 'تويوتا',
    modelAr: 'هيلوكس',
    phaseLabelAr: 'المرحلة الأولى',
    defaultYear: 2018,
    engines: [
      { engine: '2KD-FTV', labelAr: '2KD-FTV (ديزل)', fuelType: 'diesel', defaultHasDpf: false },
      { engine: '1GD-FTV', labelAr: '1GD-FTV (ديزل حديث)', fuelType: 'diesel', defaultHasDpf: true },
      { engine: '2TR-FE', labelAr: '2TR-FE (بترول)', fuelType: 'petrol', defaultHasDpf: false },
    ],
  },
  {
    key: 'corolla',
    shortNameAr: 'كورولا',
    fullNameAr: 'تويوتا كورولا',
    brand: 'Toyota',
    model: 'Corolla',
    brandAr: 'تويوتا',
    modelAr: 'كورولا',
    phaseLabelAr: 'المرحلة الأولى',
    defaultYear: 2016,
    engines: [
      { engine: '1ZR-FE', labelAr: '1ZR-FE (بترول 1.6)', fuelType: 'petrol', defaultHasDpf: false },
      { engine: '2ZR-FE', labelAr: '2ZR-FE (بترول 1.8)', fuelType: 'petrol', defaultHasDpf: false },
    ],
  },
  {
    key: 'landcruiser',
    shortNameAr: 'لاندكروزر',
    fullNameAr: 'تويوتا لاندكروزر',
    brand: 'Toyota',
    model: 'Land Cruiser',
    brandAr: 'تويوتا',
    modelAr: 'لاندكروزر',
    phaseLabelAr: 'المرحلة الثانية',
    defaultYear: 2016,
    engines: [
      { engine: '1VD-FTV', labelAr: '1VD-FTV (ديزل V8)', fuelType: 'diesel', defaultHasDpf: true },
      { engine: '1UR-FE', labelAr: '1UR-FE (بترول V8)', fuelType: 'petrol', defaultHasDpf: false },
    ],
  },
  {
    key: 'kia',
    shortNameAr: 'كيا',
    fullNameAr: 'كيا سيراتو / GDI',
    brand: 'Kia',
    model: 'Cerato',
    brandAr: 'كيا',
    modelAr: 'سيراتو',
    phaseLabelAr: 'المرحلة الثانية',
    defaultYear: 2017,
    engines: [
      { engine: 'GDI', labelAr: 'GDI (بترول حقن مباشر)', fuelType: 'petrol', defaultHasDpf: false },
    ],
  },
  {
    key: 'hyundai',
    shortNameAr: 'هيونداي',
    fullNameAr: 'هيونداي إلنترا / GDI',
    brand: 'Hyundai',
    model: 'Elantra',
    brandAr: 'هيونداي',
    modelAr: 'إلنترا',
    phaseLabelAr: 'المرحلة الثانية',
    defaultYear: 2017,
    engines: [
      { engine: 'GDI', labelAr: 'GDI (بترول حقن مباشر)', fuelType: 'petrol', defaultHasDpf: false },
    ],
  },
];

export function getVehicleMeta(key: VehicleCategoryKey): VehicleCatalogItem {
  return VEHICLE_CATALOG.find((v) => v.key === key) || VEHICLE_CATALOG[0];
}

export function resolveVehicleKeyFromBus(bus: Bus | null | undefined): VehicleCategoryKey {
  if (!bus) return 'hiace';
  if (bus.vehicleKey) return bus.vehicleKey;
  if (bus.brand === 'Kia' || bus.model === 'Cerato') return 'kia';
  if (bus.brand === 'Hyundai' || bus.model === 'Elantra') return 'hyundai';
  if (bus.model === 'Hilux') return 'hilux';
  if (bus.model === 'Corolla') return 'corolla';
  if (bus.model === 'Land Cruiser') return 'landcruiser';
  return 'hiace';
}

export function resolveBusBrandAndModel(bus: Bus | null | undefined): {
  brand: VehicleBrand;
  model: VehicleModel;
  brandAr: string;
  modelAr: string;
  key: VehicleCategoryKey;
} {
  const key = resolveVehicleKeyFromBus(bus);
  const meta = getVehicleMeta(key);
  return {
    brand: bus?.brand || meta.brand,
    model: bus?.model || meta.model,
    brandAr: meta.brandAr,
    modelAr: meta.modelAr,
    key,
  };
}
