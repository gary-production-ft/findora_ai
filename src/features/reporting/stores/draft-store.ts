import { create } from 'zustand';
import type { ItemType } from '@/features/items';
import type { ReportFormValues } from '../schemas/reporting';

export type ReportDraft = Partial<Omit<ReportFormValues, 'type'>>;

interface ReportDraftState {
  drafts: Record<ItemType, ReportDraft>;
  saveDraft: (type: ItemType, draft: ReportDraft) => void;
  clearDraft: (type: ItemType) => void;
}

export const useReportDraftStore = create<ReportDraftState>((set) => ({
  drafts: {
    lost: {},
    found: {},
  },
  saveDraft: (type, draft) => {
    set((state) => ({
      drafts: {
        ...state.drafts,
        [type]: draft,
      },
    }));
  },
  clearDraft: (type) => {
    set((state) => ({
      drafts: {
        ...state.drafts,
        [type]: {},
      },
    }));
  },
}));
