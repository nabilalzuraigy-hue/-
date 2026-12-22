import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Bus,
  DpfLog,
  InjectorLog,
  InspectionRecord,
  ManualCorrection,
  PairedDevice,
  Reminder,
  RepairRecord,
  WorkshopProfile,
} from '../types/hiace';
import { auth, db, handleFirestoreError, OperationType } from './firebaseClient';

const DB_NAME = 'hiace_doctor_db';
const DB_VERSION = 1;

export type StoreName =
  | 'profile'
  | 'buses'
  | 'inspections'
  | 'injectorLogs'
  | 'dpfLogs'
  | 'manualCorrections'
  | 'reminders'
  | 'repairs'
  | 'pairedDevices'
  | 'syncQueue';

interface QueueItem {
  id: string;
  collectionName: Exclude<StoreName, 'syncQueue'>;
  docId: string;
  op: 'create' | 'update';
  payload: Record<string, any>;
  enqueuedAt: number;
}

const ALL_STORES: StoreName[] = [
  'profile',
  'buses',
  'inspections',
  'injectorLogs',
  'dpfLogs',
  'manualCorrections',
  'reminders',
  'repairs',
  'pairedDevices',
  'syncQueue',
];

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const database = req.result;
      for (const storeName of ALL_STORES) {
        if (!database.objectStoreNames.contains(storeName)) {
          database.createObjectStore(storeName, { keyPath: 'id' });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll<T>(storeName: StoreName): Promise<T[]> {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result || []) as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T extends { id: string }>(storeName: StoreName, item: T): Promise<void> {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(storeName: StoreName, id: string): Promise<void> {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function getCurrentUid(): string {
  return auth.currentUser?.uid || 'local_workshop';
}

export interface WorkshopSnapshot {
  profile: WorkshopProfile;
  buses: Bus[];
  inspections: InspectionRecord[];
  injectorLogs: InjectorLog[];
  dpfLogs: DpfLog[];
  manualCorrections: ManualCorrection[];
  reminders: Reminder[];
  repairs: RepairRecord[];
  pairedDevices: PairedDevice[];
}

const DEFAULT_PROFILE: WorkshopProfile = {
  ownerId: 'local_workshop',
  workshopName: 'ورشة الأمانة - صنعاء',
  engineerName: 'المهندس أبو محمد',
  autoConnectEnabled: true,
  recordedAt: new Date().toISOString(),
};

function createInitialSampleData(ownerId: string): Omit<WorkshopSnapshot, 'profile'> {
  const now = new Date();
  const bus1Id = 'bus_sample_1';
  const bus2Id = 'bus_sample_2';
  const threeDaysLater = new Date(now.getTime() + 3 * 86400000).toISOString();
  const todayIso = now.toISOString();

  return {
    buses: [
      {
        id: bus1Id,
        ownerId,
        ownerName: 'أحمد علي الحداء',
        phone: '771234567',
        plateNumber: 'صنعاء 18452',
        modelName: 'تويوتا هايس سقف عالي',
        modelYear: 2013,
        engine: '1KD-FTV',
        fuelType: 'diesel',
        hasDpf: false,
        currentMileage: 214500,
        vin: 'JTFHX02P000123456',
        recordedAt: todayIso,
      },
      {
        id: bus2Id,
        ownerId,
        ownerName: 'صالح محسن العنسي',
        phone: '777654321',
        plateNumber: 'صنعاء 30914',
        modelName: 'تويوتا هايس 2018 ديزل',
        modelYear: 2018,
        engine: '1GD-FTV',
        fuelType: 'diesel',
        hasDpf: true,
        currentMileage: 138000,
        vin: 'JTFST22P000884120',
        recordedAt: todayIso,
      },
    ],
    inspections: [
      {
        id: 'insp_sample_1',
        ownerId,
        busId: bus1Id,
        plateNumber: 'صنعاء 18452',
        adapterType: 'mock',
        dtcs: ['P1251', 'P0087'],
        notes: 'تم فحص التيربو وفلتر الديزل',
        aiUsed: false,
        manuallyVerified: true,
        recordedAt: todayIso,
      },
    ],
    injectorLogs: [
      {
        id: 'inj_sample_1',
        ownerId,
        busId: bus1Id,
        plateNumber: 'صنعاء 18452',
        cylinder: 2,
        oldCode: 'A1B2C3D4E5F6G7H8J9K0L1M2N3P4Q5',
        newCode: '7F92A4C8E1B3D5F709123456789ABC',
        status: 'OK',
        recordedAt: todayIso,
      },
    ],
    dpfLogs: [],
    manualCorrections: [],
    reminders: [
      {
        id: 'rem_sample_1',
        ownerId,
        busId: bus2Id,
        plateNumber: 'صنعاء 30914',
        customerName: 'صالح محسن العنسي',
        customerPhone: '777654321',
        type: 'dpf',
        titleAr: 'تذكير فحص دبة الشكمان',
        intervalKm: 15000,
        intervalDays: 90,
        dueDate: todayIso,
        lastResetAt: todayIso,
        completedCount: 0,
        recordedAt: todayIso,
      },
      {
        id: 'rem_sample_2',
        ownerId,
        busId: bus1Id,
        plateNumber: 'صنعاء 18452',
        customerName: 'أحمد علي الحداء',
        customerPhone: '771234567',
        type: 'oil',
        titleAr: 'تذكير تغيير زيت المحرك',
        intervalKm: 5000,
        intervalDays: 60,
        dueDate: threeDaysLater,
        lastResetAt: todayIso,
        completedCount: 1,
        recordedAt: todayIso,
      },
    ],
    repairs: [
      {
        id: 'rep_sample_1',
        ownerId,
        busId: bus1Id,
        plateNumber: 'صنعاء 18452',
        dtcCode: 'P0087',
        partNameAr: 'فلتر الديزل وصمام SCV',
        repairDescAr: 'تنظيف التانكي وتغيير فلتر الديزل وفحص فيش الطرمبة',
        costYemeni: 45000,
        agencyEstimateYemeni: 75000,
        savingsYemeni: 30000,
        returnedFault: false,
        verifiedManually: true,
        aiUsed: false,
        recordedAt: todayIso,
      },
    ],
    pairedDevices: [],
  };
}

class SilentStorageService {
  private syncTimer: ReturnType<typeof setInterval> | null = null;
  private syncing = false;
  private listeners = new Set<() => void>();

  subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  startSilentBackgroundSync() {
    if (this.syncTimer) clearInterval(this.syncTimer);
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        void this.flushQueueSilently();
      });
    }
    this.syncTimer = setInterval(() => {
      void this.flushQueueSilently();
    }, 15000);
  }

  async loadSnapshot(): Promise<WorkshopSnapshot> {
    const uid = getCurrentUid();
    let profiles = await idbGetAll<WorkshopProfile & { id: string }>('profile');
    let buses = await idbGetAll<Bus>('buses');

    // First-time local initialization (purely local IndexedDB so app works immediately)
    if (profiles.length === 0 && buses.length === 0) {
      const sample = createInitialSampleData(uid);
      await idbPut('profile', { ...DEFAULT_PROFILE, ownerId: uid, id: 'workshop_profile' });
      for (const b of sample.buses) await idbPut('buses', b);
      for (const i of sample.inspections) await idbPut('inspections', i);
      for (const l of sample.injectorLogs) await idbPut('injectorLogs', l);
      for (const r of sample.reminders) await idbPut('reminders', r);
      for (const rp of sample.repairs) await idbPut('repairs', rp);
      profiles = await idbGetAll<WorkshopProfile & { id: string }>('profile');
      buses = await idbGetAll<Bus>('buses');
    }

    const [
      inspections,
      injectorLogs,
      dpfLogs,
      manualCorrections,
      reminders,
      repairs,
      pairedDevices,
    ] = await Promise.all([
      idbGetAll<InspectionRecord>('inspections'),
      idbGetAll<InjectorLog>('injectorLogs'),
      idbGetAll<DpfLog>('dpfLogs'),
      idbGetAll<ManualCorrection>('manualCorrections'),
      idbGetAll<Reminder>('reminders'),
      idbGetAll<RepairRecord>('repairs'),
      idbGetAll<PairedDevice>('pairedDevices'),
    ]);

    const prof = profiles[0] || { ...DEFAULT_PROFILE, ownerId: uid };
    return {
      profile: {
        ownerId: prof.ownerId,
        workshopName: prof.workshopName,
        engineerName: prof.engineerName,
        autoConnectEnabled: prof.autoConnectEnabled,
        recordedAt: prof.recordedAt,
      },
      buses: buses.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
      inspections: inspections.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
      injectorLogs: injectorLogs.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
      dpfLogs: dpfLogs.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
      manualCorrections: manualCorrections.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
      reminders: reminders.sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
      repairs: repairs.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
      pairedDevices,
    };
  }

  private async enqueue(
    collectionName: Exclude<StoreName, 'syncQueue'>,
    docId: string,
    op: 'create' | 'update',
    payload: Record<string, any>
  ) {
    const queueItem: QueueItem = {
      id: `${collectionName}_${docId}_${Date.now()}`,
      collectionName,
      docId,
      op,
      payload,
      enqueuedAt: Date.now(),
    };
    await idbPut('syncQueue', queueItem);
    void this.flushQueueSilently();
  }

  async saveProfile(profile: Omit<WorkshopProfile, 'ownerId' | 'recordedAt'>): Promise<void> {
    const uid = getCurrentUid();
    const full: WorkshopProfile & { id: string } = {
      id: 'workshop_profile',
      ownerId: uid,
      ...profile,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('profile', full);
    await this.enqueue('profile', uid, 'update', full);
    this.notify();
  }

  async saveBus(busInput: Omit<Bus, 'id' | 'ownerId' | 'recordedAt'>, existingId?: string): Promise<Bus> {
    const uid = getCurrentUid();
    const bus: Bus = {
      ...busInput,
      id: existingId || generateSafeId('bus'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('buses', bus);
    await this.enqueue('buses', bus.id, existingId ? 'update' : 'create', bus);
    this.notify();
    return bus;
  }

  async saveInspection(input: Omit<InspectionRecord, 'id' | 'ownerId' | 'recordedAt'>): Promise<InspectionRecord> {
    const uid = getCurrentUid();
    const rec: InspectionRecord = {
      ...input,
      id: generateSafeId('insp'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('inspections', rec);
    await this.enqueue('inspections', rec.id, 'create', rec);
    this.notify();
    return rec;
  }

  async saveInjectorLog(input: Omit<InjectorLog, 'id' | 'ownerId' | 'recordedAt'>): Promise<InjectorLog> {
    const uid = getCurrentUid();
    const log: InjectorLog = {
      ...input,
      id: generateSafeId('inj'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('injectorLogs', log);
    await this.enqueue('injectorLogs', log.id, 'create', log);
    this.notify();
    return log;
  }

  async saveDpfLog(input: Omit<DpfLog, 'id' | 'ownerId' | 'recordedAt'>): Promise<DpfLog> {
    const uid = getCurrentUid();
    const log: DpfLog = {
      ...input,
      id: generateSafeId('dpf'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('dpfLogs', log);
    await this.enqueue('dpfLogs', log.id, 'create', log);
    this.notify();
    return log;
  }

  async saveManualCorrection(
    input: Omit<ManualCorrection, 'id' | 'ownerId' | 'recordedAt'>,
    existingId?: string
  ): Promise<ManualCorrection> {
    const uid = getCurrentUid();
    const corr: ManualCorrection = {
      ...input,
      id: existingId || generateSafeId('corr'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('manualCorrections', corr);
    await this.enqueue('manualCorrections', corr.id, existingId ? 'update' : 'create', corr);
    this.notify();
    return corr;
  }

  async saveReminder(input: Omit<Reminder, 'id' | 'ownerId' | 'recordedAt'>, existingId?: string): Promise<Reminder> {
    const uid = getCurrentUid();
    const rem: Reminder = {
      ...input,
      id: existingId || generateSafeId('rem'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('reminders', rem);
    await this.enqueue('reminders', rem.id, existingId ? 'update' : 'create', rem);
    this.notify();
    return rem;
  }

  async resetReminder(rem: Reminder): Promise<Reminder> {
    const now = new Date();
    const nextDue = new Date(now.getTime() + rem.intervalDays * 86400000).toISOString();
    return this.saveReminder(
      {
        busId: rem.busId,
        plateNumber: rem.plateNumber,
        customerName: rem.customerName,
        customerPhone: rem.customerPhone,
        type: rem.type,
        titleAr: rem.titleAr,
        intervalKm: rem.intervalKm,
        intervalDays: rem.intervalDays,
        dueDate: nextDue,
        lastResetAt: now.toISOString(),
        completedCount: rem.completedCount + 1,
      },
      rem.id
    );
  }

  async saveRepair(input: Omit<RepairRecord, 'id' | 'ownerId' | 'recordedAt'>, existingId?: string): Promise<RepairRecord> {
    const uid = getCurrentUid();
    const rep: RepairRecord = {
      ...input,
      id: existingId || generateSafeId('rep'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('repairs', rep);
    await this.enqueue('repairs', rep.id, existingId ? 'update' : 'create', rep);
    this.notify();
    return rep;
  }

  async savePairedDevice(input: Omit<PairedDevice, 'id' | 'ownerId' | 'recordedAt'>): Promise<PairedDevice> {
    const uid = getCurrentUid();
    const dev: PairedDevice = {
      ...input,
      id: generateSafeId('dev'),
      ownerId: uid,
      recordedAt: new Date().toISOString(),
    };
    await idbPut('pairedDevices', dev);
    await this.enqueue('pairedDevices', dev.id, 'create', dev);
    this.notify();
    return dev;
  }

  /**
   * Silent background queue flush to Firestore (zero UI indications, silent retry on error)
   */
  async flushQueueSilently(): Promise<void> {
    const user = auth.currentUser;
    if (!user || !user.emailVerified || this.syncing) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    this.syncing = true;
    try {
      const items = await idbGetAll<QueueItem>('syncQueue');
      items.sort((a, b) => a.enqueuedAt - b.enqueuedAt);

      for (const item of items) {
        try {
          await this.pushSingleItemToFirestore(user.uid, item);
          await idbDelete('syncQueue', item.id);
        } catch {
          // Silent failure: keep in queue and retry on next background tick
          break;
        }
      }
    } finally {
      this.syncing = false;
    }
  }

  private async pushSingleItemToFirestore(uid: string, item: QueueItem): Promise<void> {
    const p: Record<string, any> = { ...item.payload };
    delete p.id;
    delete p.liveSnapshot; // Keep Firestore payload strictly aligned with schema rules
    Object.keys(p).forEach((k) => {
      if (p[k] === undefined) delete p[k];
    });
    p.ownerId = uid;

    if (item.collectionName === 'profile') {
      const ref = doc(db, 'users', uid);
      try {
        await updateDoc(ref, {
          workshopName: String(p.workshopName || 'ورشة دكتور هايس').slice(0, 100),
          engineerName: String(p.engineerName || 'المهندس').slice(0, 100),
          autoConnectEnabled: Boolean(p.autoConnectEnabled),
          recordedAt: String(p.recordedAt || new Date().toISOString()),
          updatedAt: serverTimestamp(),
        });
      } catch {
        await setDoc(ref, {
          ownerId: uid,
          workshopName: String(p.workshopName || 'ورشة دكتور هايس').slice(0, 100),
          engineerName: String(p.engineerName || 'المهندس').slice(0, 100),
          autoConnectEnabled: Boolean(p.autoConnectEnabled),
          recordedAt: String(p.recordedAt || new Date().toISOString()),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return;
    }

    const colPath = `users/${uid}/${item.collectionName}`;
    const docRef = doc(db, colPath, item.docId);

    const hasUpdatedAt = ['buses', 'manualCorrections', 'reminders', 'repairs'].includes(item.collectionName);

    if (item.op === 'create') {
      const createPayload: Record<string, any> = {
        ...p,
        createdAt: serverTimestamp(),
      };
      if (hasUpdatedAt) createPayload.updatedAt = serverTimestamp();
      if (item.collectionName === 'inspections' && Array.isArray(createPayload.dtcs)) {
        createPayload.dtcs = createPayload.dtcs.slice(0, 30);
      }
      try {
        await setDoc(docRef, createPayload);
      } catch (err) {
        if (String(err).toLowerCase().includes('permission')) {
          handleFirestoreError(err, OperationType.CREATE, colPath);
        }
        throw err;
      }
    } else {
      const updatePayload: Record<string, any> = {
        ...p,
        updatedAt: serverTimestamp(),
      };
      delete updatePayload.ownerId;
      delete updatePayload.createdAt;
      if (item.collectionName === 'buses') {
        delete updatePayload.busId;
      }
      if (item.collectionName === 'manualCorrections') {
        delete updatePayload.brand;
        delete updatePayload.model;
        delete updatePayload.code;
        delete updatePayload.modelYearRange;
        delete updatePayload.engine;
      }
      if (item.collectionName === 'reminders') {
        delete updatePayload.busId;
        delete updatePayload.plateNumber;
        delete updatePayload.customerName;
        delete updatePayload.customerPhone;
        delete updatePayload.type;
      }
      if (item.collectionName === 'repairs') {
        delete updatePayload.busId;
        delete updatePayload.plateNumber;
        delete updatePayload.dtcCode;
        delete updatePayload.partNameAr;
        delete updatePayload.aiUsed;
      }
      try {
        await updateDoc(docRef, updatePayload);
      } catch (err) {
        // Fallback create if doc wasn't created in Firestore yet
        const createFallback: Record<string, any> = {
          ...p,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(docRef, createFallback);
      }
    }
  }

  /**
   * Silent two-way cloud restore on new install / sign-in (no buttons, no messages)
   */
  async silentCloudRestoreOnAuth(): Promise<void> {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) return;

    const uid = user.uid;
    const collectionsToRestore: Exclude<StoreName, 'syncQueue' | 'profile'>[] = [
      'buses',
      'inspections',
      'injectorLogs',
      'dpfLogs',
      'manualCorrections',
      'reminders',
      'repairs',
      'pairedDevices',
    ];

    try {
      for (const colName of collectionsToRestore) {
        const colPath = `users/${uid}/${colName}`;
        try {
          const q = query(collection(db, colPath), where('ownerId', '==', uid), limit(50));
          const snap = await getDocs(q);
          for (const d of snap.docs) {
            const data = d.data();
            await idbPut(colName, { ...data, id: d.id } as any);
          }
        } catch (err) {
          if (String(err).toLowerCase().includes('permission')) {
            handleFirestoreError(err, OperationType.LIST, colPath);
          }
          // Otherwise silently skip until network improves
        }
      }
      this.notify();
    } catch {
      // Completely silent
    }
  }
}

export const silentStorage = new SilentStorageService();
