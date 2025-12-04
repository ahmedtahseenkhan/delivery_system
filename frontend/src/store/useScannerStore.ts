import { create } from 'zustand';
import { OrderSummary, ServiceType, TransitionEvaluation } from '../types';

interface ScannerState {
  order?: OrderSummary;
  evaluations: TransitionEvaluation[];
  serviceType: ServiceType;
  setServiceType: (serviceType: ServiceType) => void;
  setScanResult: (order: OrderSummary, evaluations: TransitionEvaluation[]) => void;
  reset: () => void;
}

export const useScannerStore = create<ScannerState>((set) => ({
  order: undefined,
  evaluations: [],
  serviceType: 'NORMAL',
  setServiceType: (serviceType) => set({ serviceType }),
  setScanResult: (order, evaluations) => set({ order, evaluations }),
  reset: () => set({ order: undefined, evaluations: [] }),
}));

