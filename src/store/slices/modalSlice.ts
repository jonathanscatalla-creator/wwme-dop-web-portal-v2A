// =============================================================================
// WWME DOP Web Portal V2 — Transient Hub Modal Slice (Radix UI Dialog Control)
// =============================================================================
import type { StateCreator } from 'zustand';
import type { CommunioState, HubModalId } from './storeHelpers';

export type ModalSliceKeys = 'activeModal' | 'openModal' | 'closeModal';
export type ModalSlice = Pick<CommunioState, ModalSliceKeys>;

export const createModalSlice: StateCreator<CommunioState, [], [], ModalSlice> = (set) => ({
  activeModal: null,
  openModal: (modalId: HubModalId) => set({ activeModal: modalId }),
  closeModal: () => set({ activeModal: null }),
});
