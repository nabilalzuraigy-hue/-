import { AdapterType, ConnectionStatusInfo, PairedDevice } from '../types/hiace';
import { getAdapter } from './adapterFactory';
import { BLE_SERIAL_SERVICE_UUIDS, Elm327Adapter, IObdAdapter, J2534Adapter } from './obdAdapter';
import { SUPPORTED_USB_CHIP_VENDORS } from './toyotaCommands';

export interface ProbeDeviceResult {
  deviceName: string;
  transport: 'bluetooth' | 'usb';
  worked: boolean;
  messageAr: string;
}

type StatusListener = (status: ConnectionStatusInfo, adapter: IObdAdapter) => void;

class AutoConnectManager {
  private activeAdapter: IObdAdapter = getAdapter('mock');
  private enabled = true;
  private timer: ReturnType<typeof setInterval> | null = null;
  private probing = false;
  private listeners = new Set<StatusListener>();
  private lastBannerMessage = '';
  private lastBannerTone: 'success' | 'warning' = 'warning';
  private savedDevices: PairedDevice[] = [];
  private onSavePairedDevice?: (device: Omit<PairedDevice, 'id' | 'ownerId' | 'recordedAt'>) => void;

  setPairedDevices(devices: PairedDevice[]) {
    this.savedDevices = devices;
  }

  setOnSavePairedDevice(cb: (device: Omit<PairedDevice, 'id' | 'ownerId' | 'recordedAt'>) => void) {
    this.onSavePairedDevice = cb;
  }

  getActiveAdapter(): IObdAdapter {
    return this.activeAdapter;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(value: boolean) {
    this.enabled = value;
    if (!value) {
      this.stopLoop();
    } else {
      this.startLoop();
    }
    this.emitStatus();
  }

  getStatus(): ConnectionStatusInfo {
    const mode: AdapterType = this.activeAdapter.type;
    const isReal = mode !== 'mock' && this.activeAdapter.isConnected();
    return {
      mode,
      connected: this.activeAdapter.isConnected(),
      deviceName: isReal ? `متصل - قطعة: ${this.activeAdapter.getDeviceName()}` : 'وضع تجريبي - بدون قطعة',
      capabilityLabelAr: this.activeAdapter.capabilityLabelAr,
      canProgram: this.activeAdapter.canProgram,
      bannerMessageAr: this.lastBannerMessage || undefined,
      bannerTone: this.lastBannerTone,
    };
  }

  subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.getStatus(), this.activeAdapter);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitStatus() {
    const status = this.getStatus();
    this.listeners.forEach((cb) => cb(status, this.activeAdapter));
  }

  startLoop() {
    if (this.timer) clearInterval(this.timer);
    if (!this.enabled) return;
    // Search automatically in background every 3 seconds
    this.timer = setInterval(() => {
      void this.tickProbe();
    }, 3000);
  }

  stopLoop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  switchToMock(reasonMsg?: string) {
    const mock = getAdapter('mock');
    void mock.connect();
    this.activeAdapter = mock;
    this.lastBannerTone = 'warning';
    this.lastBannerMessage = reasonMsg || '';
    this.emitStatus();
  }

  private async tickProbe() {
    if (!this.enabled || this.probing) return;
    this.probing = true;
    try {
      // If currently using a real adapter, verify it is still connected
      if (this.activeAdapter.type !== 'mock') {
        if (!this.activeAdapter.isConnected()) {
          this.switchToMock('فشل الاتصال بالقطعة، تم الرجوع للوضع التجريبي، تأكد من تركيب القطعة وتشغيل المفتاح');
        }
        return;
      }

      // 1. Check WebUSB devices (FTDI FT232RL, CH340, CP2102) regardless of name
      const nav: any = typeof navigator !== 'undefined' ? navigator : undefined;
      if (nav?.usb?.getDevices) {
        const usbDevices: any[] = await nav.usb.getDevices();
        for (const usbDev of usbDevices) {
          const supportedVendor = SUPPORTED_USB_CHIP_VENDORS.some((v) => v.vendorId === usbDev.vendorId);
          const previouslyPaired = this.savedDevices.some(
            (s) => s.transport === 'usb' && s.deviceName === usbDev.productName
          );
          if (supportedVendor || previouslyPaired) {
            const j2534 = getAdapter('j2534') as J2534Adapter;
            j2534.attachUsbDevice(usbDev);
            const ok = await j2534.connect();
            if (ok) {
              this.activeAdapter = j2534;
              this.lastBannerTone = 'success';
              this.lastBannerMessage = 'تم اكتشاف القطعة الحقيقية، تم التحويل من الوضع التجريبي للوضع الحقيقي تلقائياً';
              this.emitStatus();
              return;
            }
          }
        }
      }

      // 2. Check paired Web Bluetooth devices regardless of name via ATZ
      if (nav?.bluetooth?.getDevices) {
        const bleDevices: any[] = await nav.bluetooth.getDevices();
        for (const bleDev of bleDevices) {
          const elm = getAdapter('elm327') as Elm327Adapter;
          elm.attachDevice(bleDev);
          const ok = await elm.connect();
          if (ok) {
            this.activeAdapter = elm;
            this.lastBannerTone = 'success';
            this.lastBannerMessage = 'تم اكتشاف القطعة الحقيقية، تم التحويل من الوضع التجريبي للوضع الحقيقي تلقائياً';
            this.emitStatus();
            return;
          }
        }
      }
    } catch {
      // Silently stay in MockAdapter on probe errors
    } finally {
      this.probing = false;
    }
  }

  /**
   * "جرب كل القطع القريبة" - Tries all known/nearby authorized devices one by one via ATZ/USB probe
   */
  async tryAllNearbyDevices(): Promise<{ results: ProbeDeviceResult[]; anyWorked: boolean }> {
    const results: ProbeDeviceResult[] = [];
    const nav: any = typeof navigator !== 'undefined' ? navigator : undefined;

    if (nav?.usb?.getDevices) {
      try {
        const usbDevices: any[] = await nav.usb.getDevices();
        for (const dev of usbDevices) {
          const name = dev.productName || `USB ${dev.vendorId?.toString(16)}`;
          const j2534 = getAdapter('j2534') as J2534Adapter;
          j2534.attachUsbDevice(dev);
          const ok = await j2534.connect();
          results.push({
            deviceName: name,
            transport: 'usb',
            worked: ok,
            messageAr: ok ? 'هذه القطعة اشتغلت (ThinkDiag)' : 'هذه ما اشتغلت',
          });
          if (ok) {
            this.activeAdapter = j2534;
            this.lastBannerTone = 'success';
            this.lastBannerMessage = 'تم اكتشاف القطعة الحقيقية، تم التحويل من الوضع التجريبي للوضع الحقيقي تلقائياً';
            this.emitStatus();
            return { results, anyWorked: true };
          }
        }
      } catch {
        // continue
      }
    }

    if (nav?.bluetooth?.getDevices) {
      try {
        const bleDevices: any[] = await nav.bluetooth.getDevices();
        for (const dev of bleDevices) {
          const name = dev.name || 'جهاز بلوتوث';
          const elm = getAdapter('elm327') as Elm327Adapter;
          elm.attachDevice(dev);
          const ok = await elm.connect();
          results.push({
            deviceName: name,
            transport: 'bluetooth',
            worked: ok,
            messageAr: ok ? 'هذه القطعة اشتغلت (ELM327)' : 'هذه ما اشتغلت (لم ترد على أمر ATZ)',
          });
          if (ok) {
            this.activeAdapter = elm;
            this.lastBannerTone = 'success';
            this.lastBannerMessage = 'تم اكتشاف القطعة الحقيقية، تم التحويل من الوضع التجريبي للوضع الحقيقي تلقائياً';
            this.emitStatus();
            return { results, anyWorked: true };
          }
        }
      } catch {
        // continue
      }
    }

    return { results, anyWorked: false };
  }

  /**
   * "إضافة قطعة يدوياً" - Lets the engineer pick ANY Bluetooth device (even weird Chinese names)
   * Saves it so next time auto-connect recognizes it immediately without searching.
   */
  async pairManualBluetoothDevice(): Promise<{ ok: boolean; messageAr: string }> {
    const nav: any = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav?.bluetooth?.requestDevice) {
      return {
        ok: false,
        messageAr: 'متصفحك الحالي لا يدعم البلوتوث المباشر (استخدم Chrome على أندرويد أو ويندوز)',
      };
    }

    try {
      const device = await nav.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [...BLE_SERIAL_SERVICE_UUIDS],
      });
      const elm = getAdapter('elm327') as Elm327Adapter;
      elm.attachDevice(device);
      const ok = await elm.connect();
      if (!ok) {
        this.switchToMock('فشل الاتصال بالقطعة، تم الرجوع للوضع التجريبي، تأكد من تركيب القطعة وتشغيل المفتاح');
        return {
          ok: false,
          messageAr: `الجهاز (${device.name || 'غير مسمى'}) لم يرد على أمر ATZ كأدابتر ELM327`,
        };
      }

      this.activeAdapter = elm;
      this.lastBannerTone = 'success';
      this.lastBannerMessage = `تم ربط القطعة (${elm.getDeviceName()}) وحفظها للتعرف التلقائي مستقبلاً`;
      this.onSavePairedDevice?.({
        deviceName: elm.getDeviceName(),
        transport: 'bluetooth',
        adapterKind: 'elm327',
        chipHint: 'PIC18F25K80 / ELM327',
      });
      this.emitStatus();
      return { ok: true, messageAr: `متصل - قطعة: ${elm.getDeviceName()}` };
    } catch {
      return { ok: false, messageAr: 'تم إلغاء اختيار البلوتوث أو لم يتم العثور على قطعة' };
    }
  }

  /**
   * Manual USB pairing for ThinkDiag / J2534 adapter (FTDI FT232RL, CH340, CP2102, or any device)
   */
  async pairManualUsbDevice(): Promise<{ ok: boolean; messageAr: string }> {
    const nav: any = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav?.usb?.requestDevice) {
      return {
        ok: false,
        messageAr: 'متصفحك لا يدعم USB المباشر (استخدم Chrome أو Edge أو اربط قطعة ThinkDiag عبر البلوتوث)',
      };
    }

    try {
      const device = await nav.usb.requestDevice({
        filters: SUPPORTED_USB_CHIP_VENDORS.map((v) => ({ vendorId: v.vendorId })),
      });
      const j2534 = getAdapter('j2534') as J2534Adapter;
      j2534.attachUsbDevice(device);
      const ok = await j2534.connect();
      if (!ok) {
        this.switchToMock('فشل الاتصال بالقطعة، تم الرجوع للوضع التجريبي، تأكد من تركيب القطعة وتشغيل المفتاح');
        return { ok: false, messageAr: 'تعذر فتح كيبل USB، تأكد من تثبيت تعريف FTDI' };
      }

      this.activeAdapter = j2534;
      this.lastBannerTone = 'success';
      this.lastBannerMessage = `تم ربط كيبل (${j2534.getDeviceName()}) وحفظه للتعرف التلقائي`;
      this.onSavePairedDevice?.({
        deviceName: j2534.getDeviceName(),
        transport: 'usb',
        adapterKind: 'j2534',
        chipHint: 'FTDI FT232RL',
      });
      this.emitStatus();
      return { ok: true, messageAr: `متصل - قطعة: ${j2534.getDeviceName()}` };
    } catch {
      return { ok: false, messageAr: 'تم إلغاء اختيار منفذ USB' };
    }
  }
}

export const autoConnectManager = new AutoConnectManager();
