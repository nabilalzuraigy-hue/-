import { AdapterType } from '../types/hiace';
import { Elm327Adapter, IObdAdapter, J2534Adapter, MockAdapter } from './obdAdapter';

const mockInstance = new MockAdapter();
const elmInstance = new Elm327Adapter();
const j2534Instance = new J2534Adapter();

export function getAdapter(type: AdapterType): IObdAdapter {
  switch (type) {
    case 'elm327':
      return elmInstance;
    case 'j2534':
      return j2534Instance;
    case 'mock':
    default:
      return mockInstance;
  }
}
