import { create } from "zustand";
import { WheelConfig, Lot } from "@tapx/shared";
import { api } from "../lib/api";

interface WheelState {
  wheel: WheelConfig | null;
  loading: boolean;
  fetch: () => Promise<void>;
  save: (config: Partial<WheelConfig>) => Promise<void>;
}

export const useWheelStore = create<WheelState>((set) => ({
  wheel: null,
  loading: false,

  fetch: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get<WheelConfig>("/wheel");
      set({ wheel: data });
    } finally {
      set({ loading: false });
    }
  },

  save: async (config) => {
    const { data } = await api.put<WheelConfig>("/wheel", config);
    set({ wheel: data });
  },
}));

/** Couleurs par défaut pour les lots sans couleur définie */
export const DEFAULT_LOT_COLORS = [
  "#FF6B35", "#4ECDC4", "#FFE66D", "#A8DADC", "#F4A261",
  "#E76F51", "#2A9D8F", "#E9C46A", "#264653", "#F72585",
];

/** Assigne des couleurs aux lots qui n'en ont pas */
export function assignLotColors(lots: Lot[]): Lot[] {
  return lots.map((lot, i) => ({
    ...lot,
    color: lot.color || DEFAULT_LOT_COLORS[i % DEFAULT_LOT_COLORS.length],
  }));
}
