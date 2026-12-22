import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { Plug, ChevronRight, Wrench } from 'lucide-react';
import { Bus, ConnectionStatusInfo, EngineType, VehicleCategoryKey } from './types/hiace';
import { auth, googleProvider, testConnection } from './services/firebaseClient';
import { silentStorage, WorkshopSnapshot } from './services/silentStorage';
import { autoConnectManager } from './services/autoConnect';
import { IObdAdapter } from './services/obdAdapter';
import { getVehicleMeta, resolveBusBrandAndModel, resolveVehicleKeyFromBus } from './data/vehicleCatalog';
import {
  fetchLicenseStatus,
  getCachedLicense,
  PublicLicenseStatus,
} from './services/licenseClient';
import { HomeScreen, ScreenId } from './components/HomeScreen';
import { DiagnosticsScreen } from './components/DiagnosticsScreen';
import { LiveDataScreen } from './components/LiveDataScreen';
import { InjectorProgrammingScreen } from './components/InjectorProgrammingScreen';
import { DpfScreen } from './components/DpfScreen';
import { BusesAndReportsScreen } from './components/BusesAndReportsScreen';
import { PartsGuideScreen } from './components/PartsGuideScreen';
import { WhatToBuyScreen } from './components/WhatToBuyScreen';
import { SettingsAndVerificationScreen } from './components/SettingsAndVerificationScreen';
import { AdapterModal } from './components/AdapterModal';
import { PrintReportData, PrintReportModal } from './components/PrintReportModal';
import { RegistrationScreen } from './components/RegistrationScreen';
import { TrialExpiredModal } from './components/TrialExpiredModal';
import { DeveloperAdminModal } from './components/DeveloperAdminModal';
import { UserGuideIntro } from './components/UserGuideIntro';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('home');
  const [snapshot, setSnapshot] = useState<WorkshopSnapshot | null>(null);
  const [selectedVehicleKey, setSelectedVehicleKey] = useState<VehicleCategoryKey>('hiace');
  const [activeBusId, setActiveBusId] = useState<string | null>(null);
  const [previewEngineByVehicle, setPreviewEngineByVehicle] = useState<
    Partial<Record<VehicleCategoryKey, EngineType>>
  >({});
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatusInfo>(
    autoConnectManager.getStatus()
  );
  const [adapter, setAdapter] = useState<IObdAdapter>(autoConnectManager.getActiveAdapter());
  const [vin, setVin] = useState('');
  const [batteryVoltage, setBatteryVoltage] = useState(0);
  const [adapterModalOpen, setAdapterModalOpen] = useState(false);
  const [printReport, setPrintReport] = useState<PrintReportData | null>(null);
  const [license, setLicense] = useState<PublicLicenseStatus | null>(() => getCachedLicense());
  const [licenseLoading, setLicenseLoading] = useState<boolean>(true);
  const [adminModalOpen, setAdminModalOpen] = useState<boolean>(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [guideCompleted, setGuideCompleted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dh_user_guide_seen_v1') === '1';
    } catch {
      return false;
    }
  });

  const headerClicksRef = useRef(0);
  const headerClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshLicense = async (phoneHint?: string) => {
    try {
      const status = await fetchLicenseStatus(phoneHint);
      setLicense(status);
    } finally {
      setLicenseLoading(false);
    }
  };

  // Initial silent load + Firebase Auth + background sync + auto-connect + license check
  useEffect(() => {
    void testConnection();
    void refreshLicense();
    silentStorage.startSilentBackgroundSync();

    const load = async () => {
      const data = await silentStorage.loadSnapshot();
      setSnapshot(data);
      autoConnectManager.setEnabled(data.profile.autoConnectEnabled);
      autoConnectManager.setPairedDevices(data.pairedDevices);
      setActiveBusId((prev) => prev || data.buses[0]?.id || null);
    };

    void load();
    const unsubStorage = silentStorage.subscribe(() => {
      void silentStorage.loadSnapshot().then((data) => {
        setSnapshot(data);
        autoConnectManager.setPairedDevices(data.pairedDevices);
      });
    });

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        void silentStorage.silentCloudRestoreOnAuth().then(() => silentStorage.flushQueueSilently());
      }
    });

    autoConnectManager.setOnSavePairedDevice((dev) => {
      void silentStorage.savePairedDevice(dev);
    });
    autoConnectManager.startLoop();

    const unsubAuto = autoConnectManager.subscribe((status, nextAdapter) => {
      setConnectionStatus(status);
      setAdapter(nextAdapter);
    });

    return () => {
      unsubStorage();
      unsubAuth();
      unsubAuto();
      autoConnectManager.stopLoop();
    };
  }, []);

  const savedBusMatchingSelection = snapshot?.buses.find(
    (b) => b.id === activeBusId && resolveVehicleKeyFromBus(b) === selectedVehicleKey
  );
  const firstSavedForVehicle = snapshot?.buses.find(
    (b) => resolveVehicleKeyFromBus(b) === selectedVehicleKey
  );

  const selectedMeta = getVehicleMeta(selectedVehicleKey);
  const previewEngine = previewEngineByVehicle[selectedVehicleKey] || selectedMeta.engines[0].engine;
  const previewEngineMeta =
    selectedMeta.engines.find((e) => e.engine === previewEngine) || selectedMeta.engines[0];

  const virtualPreviewBus: Bus = {
    id: `preview_${selectedVehicleKey}`,
    ownerId: 'local_workshop',
    brand: selectedMeta.brand,
    model: selectedMeta.model,
    vehicleKey: selectedMeta.key,
    ownerName: 'فحص سريع',
    phone: '770000000',
    plateNumber: 'فحص سريع',
    modelName: selectedMeta.fullNameAr,
    modelYear: selectedMeta.defaultYear,
    engine: previewEngineMeta.engine,
    fuelType: previewEngineMeta.fuelType,
    hasDpf: previewEngineMeta.defaultHasDpf,
    currentMileage: 120000,
    recordedAt: new Date().toISOString(),
  };

  const activeBus: Bus | null =
    savedBusMatchingSelection || firstSavedForVehicle || virtualPreviewBus;
  const isPreviewVehicle = Boolean(activeBus && activeBus.id.startsWith('preview_'));

  const handleSelectVehicleKey = (key: VehicleCategoryKey) => {
    setSelectedVehicleKey(key);
    const match = snapshot?.buses.find((b) => resolveVehicleKeyFromBus(b) === key);
    if (match) {
      setActiveBusId(match.id);
    } else {
      setActiveBusId(null);
    }
  };

  const handleSelectSpecificBus = (busId: string) => {
    setActiveBusId(busId);
    const found = snapshot?.buses.find((b) => b.id === busId);
    if (found) {
      setSelectedVehicleKey(resolveVehicleKeyFromBus(found));
    }
  };

  // Keep MockAdapter context aligned with selected vehicle/bus & refresh VIN/Battery
  useEffect(() => {
    if (activeBus && adapter.setVehicleContext) {
      const busMeta = resolveBusBrandAndModel(activeBus);
      adapter.setVehicleContext(activeBus.engine, activeBus.fuelType, activeBus.hasDpf, busMeta.key);
    }
    let mounted = true;
    adapter
      .getVin()
      .then((v) => mounted && setVin(v))
      .catch(() => mounted && setVin(''));
    adapter
      .getBatteryVoltage()
      .then((v) => mounted && setBatteryVoltage(v))
      .catch(() => mounted && setBatteryVoltage(0));
    return () => {
      mounted = false;
    };
  }, [adapter, activeBus?.id, activeBus?.engine, activeBus?.fuelType, activeBus?.hasDpf, selectedVehicleKey]);

  const handleToggleAutoConnect = async (val: boolean) => {
    autoConnectManager.setEnabled(val);
    if (snapshot) {
      await silentStorage.saveProfile({
        workshopName: snapshot.profile.workshopName,
        engineerName: snapshot.profile.engineerName,
        autoConnectEnabled: val,
      });
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      // ignore cancelled popup
    }
  };

  const handleGoogleSignOut = async () => {
    await signOut(auth);
  };

  const handleLicenseSuccess = (next: PublicLicenseStatus) => {
    setLicense(next);
    if (snapshot && next.ownerName && snapshot.profile.engineerName === 'المهندس أبو محمد') {
      void silentStorage.saveProfile({
        workshopName: snapshot.profile.workshopName,
        engineerName: next.ownerName,
        autoConnectEnabled: snapshot.profile.autoConnectEnabled,
      });
    }
  };

  const handleHeaderIconClick = () => {
    setScreen('home');
    headerClicksRef.current += 1;
    if (headerClickTimerRef.current) clearTimeout(headerClickTimerRef.current);
    if (headerClicksRef.current >= 5) {
      headerClicksRef.current = 0;
      setAdminModalOpen(true);
      return;
    }
    headerClickTimerRef.current = setTimeout(() => {
      headerClicksRef.current = 0;
    }, 3000);
  };

  if (!snapshot || (licenseLoading && !license)) {
    return (
      <div className="min-h-screen bg-[#0B0F14] text-slate-100 flex items-center justify-center" dir="rtl">
        <div className="text-lg font-bold text-amber-400">دكتور هايس...</div>
      </div>
    );
  }

  if (!license || license.status === 'unregistered') {
    if (!guideCompleted) {
      return (
        <>
          <UserGuideIntro
            onContinueToRegistration={() => {
              try {
                localStorage.setItem('dh_user_guide_seen_v1', '1');
              } catch {
                // ignore storage restriction
              }
              setGuideCompleted(true);
            }}
            onOpenAdminPanel={() => setAdminModalOpen(true)}
          />
          {adminModalOpen && (
            <DeveloperAdminModal
              adminToken={adminToken}
              onSetAdminToken={setAdminToken}
              onRefreshAppLicense={() => refreshLicense(license?.phone)}
              onClose={() => setAdminModalOpen(false)}
            />
          )}
        </>
      );
    }

    return (
      <>
        <RegistrationScreen
          initialOwnerName={
            snapshot.profile.engineerName !== 'المهندس أبو محمد'
              ? snapshot.profile.engineerName
              : ''
          }
          onSuccess={handleLicenseSuccess}
          onOpenAdminPanel={() => setAdminModalOpen(true)}
          onOpenGuide={() => setGuideCompleted(false)}
        />
        {adminModalOpen && (
          <DeveloperAdminModal
            adminToken={adminToken}
            onSetAdminToken={setAdminToken}
            onRefreshAppLicense={() => refreshLicense(license?.phone)}
            onClose={() => setAdminModalOpen(false)}
          />
        )}
      </>
    );
  }

  if (license.status === 'expired') {
    return (
      <>
        <TrialExpiredModal
          license={license}
          onActivated={handleLicenseSuccess}
          onOpenAdminPanel={() => setAdminModalOpen(true)}
        />
        {adminModalOpen && (
          <DeveloperAdminModal
            adminToken={adminToken}
            onSetAdminToken={setAdminToken}
            onRefreshAppLicense={() => refreshLicense(license.phone)}
            onClose={() => setAdminModalOpen(false)}
          />
        )}
      </>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#0B0F14] text-slate-100 flex flex-col print:block print:min-h-0 print:bg-white print:text-slate-900"
      dir="rtl"
    >
      {/* Top Bar Contract: 3 clean zones */}
      <header className="no-print sticky top-0 z-30 bg-[#0B0F14]/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark with repair icon (5 taps -> Developer Admin Panel) */}
          <button
            type="button"
            onClick={handleHeaderIconClick}
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-amber-400 whitespace-nowrap shrink-0 cursor-pointer select-none"
          >
            <Wrench className="w-5 h-5 text-amber-400 shrink-0" />
            <span>دكتور هايس</span>
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-300">
            {[
              { id: 'home', label: 'الرئيسية' },
              { id: 'diagnostics', label: 'فحص الأعطال' },
              { id: 'buses', label: 'السيارات والباصات' },
              { id: 'parts', label: 'قطع سيارتك' },
              { id: 'buy', label: 'ايش أشتري؟' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setScreen(item.id as ScreenId)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  screen === item.id
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="shrink-0">
            <button
              onClick={() => setAdapterModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plug className="w-4 h-4" />
              اتصال بالقطعة
            </button>
          </div>
        </div>
      </header>

      {/* Hardware Connection Banner (Only allowed banner: Demo vs Real Adapter) + Bus/Vehicle Selector */}
      <div
        className={`no-print border-b px-4 sm:px-6 py-2.5 ${
          connectionStatus.mode === 'mock'
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-2 font-bold">
            <span>{connectionStatus.mode === 'mock' ? 'وضع تجريبي - بدون قطعة' : 'متصل - قطعة حقيقية'}</span>
            {connectionStatus.mode !== 'mock' && (
              <>
                <span aria-hidden="true">·</span>
                <span>{connectionStatus.deviceName}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="text-slate-300 font-semibold">{connectionStatus.capabilityLabelAr}</span>
            {connectionStatus.bannerMessageAr && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-normal text-slate-200">{connectionStatus.bannerMessageAr}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="active-bus-select" className="text-slate-300 font-semibold">
              المركبة:
            </label>
            <select
              id="active-bus-select"
              value={savedBusMatchingSelection?.id || firstSavedForVehicle?.id || ''}
              onChange={(e) => {
                if (e.target.value) handleSelectSpecificBus(e.target.value);
              }}
              className="bg-[#0B0F14] border border-slate-700 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-100"
            >
              {isPreviewVehicle && activeBus && (
                <option value="">
                  {selectedMeta.fullNameAr} ({activeBus.engine}) - فحص سريع
                </option>
              )}
              {snapshot.buses.map((b) => {
                const m = resolveBusBrandAndModel(b);
                return (
                  <option key={b.id} value={b.id}>
                    {m.modelAr} · {b.plateNumber} ({b.engine})
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="no-print flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 pb-20 md:pb-10">
        {screen !== 'home' && (
          <button
            onClick={() => setScreen('home')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#131A22] border border-slate-800 rounded-lg text-sm font-bold text-slate-200 hover:border-slate-600 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            الرجوع للرئيسية
          </button>
        )}

        {screen === 'home' && (
          <HomeScreen
            activeBus={activeBus}
            selectedVehicleKey={selectedVehicleKey}
            onSelectVehicleKey={handleSelectVehicleKey}
            isPreviewVehicle={isPreviewVehicle}
            onChangePreviewEngine={(eng) =>
              setPreviewEngineByVehicle((prev) => ({ ...prev, [selectedVehicleKey]: eng }))
            }
            vin={vin}
            batteryVoltage={batteryVoltage}
            connectionStatus={connectionStatus}
            reminders={snapshot.reminders}
            workshopName={snapshot.profile.workshopName}
            onNavigate={setScreen}
            onOpenAdapterModal={() => setAdapterModalOpen(true)}
          />
        )}

        {(screen === 'diagnostics' || screen === 'ai') && (
          <DiagnosticsScreen
            bus={activeBus}
            adapter={adapter}
            connectionStatus={connectionStatus}
            manualCorrections={snapshot.manualCorrections}
            repairs={snapshot.repairs}
            engineerName={snapshot.profile.engineerName}
            workshopName={snapshot.profile.workshopName}
            initialFocusAi={screen === 'ai'}
            onSaveInspection={async (dtcs, notes, aiUsed, manuallyVerified) => {
              if (!activeBus) return;
              await silentStorage.saveInspection({
                busId: activeBus.id,
                plateNumber: activeBus.plateNumber,
                adapterType: connectionStatus.mode,
                dtcs,
                notes,
                aiUsed,
                manuallyVerified,
              });
            }}
            onSaveManualCorrection={async (
              code,
              modelYearRange,
              engine,
              meaningAr,
              source,
              aiWasCorrect,
              brand,
              model
            ) => {
              const meta = resolveBusBrandAndModel(activeBus);
              await silentStorage.saveManualCorrection({
                brand: brand || meta.brand,
                model: model || meta.model,
                code,
                modelYearRange,
                engine,
                manualMeaningAr: meaningAr,
                engineerName: snapshot.profile.engineerName,
                source,
                aiWasCorrect,
              });
            }}
            onOpenPrintReport={setPrintReport}
            onSelectBusScreen={() => setScreen('buses')}
          />
        )}

        {screen === 'live' && <LiveDataScreen adapter={adapter} />}

        {screen === 'injectors' && (
          <InjectorProgrammingScreen
            bus={activeBus}
            adapter={adapter}
            connectionStatus={connectionStatus}
            logs={snapshot.injectorLogs}
            onSaveLog={async (log) => {
              await silentStorage.saveInjectorLog(log);
            }}
            onSelectBusScreen={() => setScreen('buses')}
          />
        )}

        {screen === 'dpf' && (
          <DpfScreen
            bus={activeBus}
            adapter={adapter}
            connectionStatus={connectionStatus}
            dpfLogs={snapshot.dpfLogs}
            onSaveDpfLog={async (log) => {
              await silentStorage.saveDpfLog(log);
            }}
            onSelectBusScreen={() => setScreen('buses')}
          />
        )}

        {screen === 'buses' && (
          <BusesAndReportsScreen
            buses={snapshot.buses}
            activeBusId={activeBus?.id || null}
            inspections={snapshot.inspections}
            injectorLogs={snapshot.injectorLogs}
            dpfLogs={snapshot.dpfLogs}
            manualCorrections={snapshot.manualCorrections}
            reminders={snapshot.reminders}
            repairs={snapshot.repairs}
            workshopName={snapshot.profile.workshopName}
            engineerName={snapshot.profile.engineerName}
            onSelectBus={handleSelectSpecificBus}
            onSaveBus={(bus) => silentStorage.saveBus(bus)}
            onSaveReminder={async (rem) => {
              await silentStorage.saveReminder(rem);
            }}
            onResetReminder={async (rem) => {
              await silentStorage.resetReminder(rem);
            }}
            onSaveRepair={async (rep, existingId) => {
              await silentStorage.saveRepair(rep, existingId);
            }}
            onOpenPrintReport={setPrintReport}
          />
        )}

        {screen === 'parts' && (
          <PartsGuideScreen
            selectedVehicleKey={selectedVehicleKey}
            onSelectVehicleKey={handleSelectVehicleKey}
          />
        )}

        {screen === 'buy' && <WhatToBuyScreen />}

        {screen === 'settings' && (
          <SettingsAndVerificationScreen
            workshopName={snapshot.profile.workshopName}
            engineerName={snapshot.profile.engineerName}
            autoConnectEnabled={snapshot.profile.autoConnectEnabled}
            firebaseUser={firebaseUser}
            license={license}
            onUpdateLicense={handleLicenseSuccess}
            onSaveProfile={async (workshopName, engineerName, autoConnect) => {
              autoConnectManager.setEnabled(autoConnect);
              await silentStorage.saveProfile({
                workshopName,
                engineerName,
                autoConnectEnabled: autoConnect,
              });
            }}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
          />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="no-print md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B0F14]/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-5 h-16">
        {[
          { id: 'home', label: 'الرئيسية' },
          { id: 'diagnostics', label: 'الفحص' },
          { id: 'live', label: 'البيانات' },
          { id: 'buses', label: 'السيارات' },
          { id: 'buy', label: 'القطع' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setScreen(item.id as ScreenId)}
            className={`text-xs font-bold flex items-center justify-center cursor-pointer ${
              screen === item.id ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {adapterModalOpen && (
        <AdapterModal
          status={connectionStatus}
          autoConnectEnabled={snapshot.profile.autoConnectEnabled}
          pairedDevices={snapshot.pairedDevices}
          onToggleAutoConnect={handleToggleAutoConnect}
          onClose={() => setAdapterModalOpen(false)}
        />
      )}

      {printReport && (
        <PrintReportModal report={printReport} onClose={() => setPrintReport(null)} />
      )}

      {adminModalOpen && (
        <DeveloperAdminModal
          adminToken={adminToken}
          onSetAdminToken={setAdminToken}
          onRefreshAppLicense={() => refreshLicense(license?.phone)}
          onClose={() => setAdminModalOpen(false)}
        />
      )}
    </div>
  );
}
