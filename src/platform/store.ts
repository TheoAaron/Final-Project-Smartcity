import { createStore } from "zustand/vanilla";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  DEMO_SEED,
  INITIAL_ALERTS,
  INITIAL_FACILITIES,
  INITIAL_VEHICLES,
  POINTS_PER_KG,
  TPS_FULL_PCT,
} from "../config/constants";
import type {
  AlertItem,
  AppRole,
  AuditEntry,
  Deposit,
  Facility,
  ScenarioName,
  Vehicle,
  WasteCategory,
} from "../types";

export interface AppState {
  role: AppRole;
  facilities: Facility[];
  vehicles: Vehicle[];
  alerts: AlertItem[];
  deposits: Deposit[];
  auditLog: AuditEntry[];
  scenario: ScenarioName;
  speed: number;
  pointsPerKg: Record<WasteCategory, number>;
  residentPoints: number;
  depositStep: number;
  qrCode: string;
  seed: number;
  setRole: (role: AppRole) => void;
  setScenario: (scenario: ScenarioName) => void;
  setSpeed: (speed: number) => void;
  tick: () => void;
  recordDeposit: (input: {
    qrCode: string;
    category: WasteCategory;
    kg: number;
  }) => Deposit;
  verifyDeposit: (id: string) => void;
  redeemPoints: (cost: number) => boolean;
  setPointsPerKg: (category: WasteCategory, value: number) => void;
  ackAlert: (id: string) => void;
  ackFacility: (id: string) => void;
  setDepositStep: (step: number) => void;
  setQrCode: (code: string) => void;
  logAction: (action: string, detail: string) => void;
  reset: () => void;
}

const nowLabel = () =>
  new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
const makeId = () => `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;

const memoryStorage = {
  getItem: (name: string) => {
    try {
      return window.localStorage.getItem(name);
    } catch (error) {
      console.error(
        "Tidak dapat membaca penyimpanan lokal; data demo hanya tersedia selama sesi ini.",
        error,
      );
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      window.localStorage.setItem(name, value);
    } catch (error) {
      console.error(
        "Tidak dapat menyimpan data demo pada perangkat ini.",
        error,
      );
    }
  },
  removeItem: (name: string) => {
    try {
      window.localStorage.removeItem(name);
    } catch (error) {
      console.error(
        "Tidak dapat menghapus data demo dari perangkat ini.",
        error,
      );
    }
  },
};

function initialState() {
  return {
    role: "admin_dlh" as AppRole,
    facilities: INITIAL_FACILITIES.map((facility) => ({ ...facility })),
    vehicles: INITIAL_VEHICLES.map((vehicle) => ({ ...vehicle })),
    alerts: INITIAL_ALERTS.map((alert) => ({ ...alert })),
    deposits: [
      {
        id: "deposit-seed-01",
        nasabahId: "nasabah-01",
        facilityName: "TPS3R Saling Asih II",
        category: "anorganik" as const,
        kg: 1.8,
        status: "verified" as const,
        points: 22,
        time: "10:24",
      },
      {
        id: "deposit-seed-02",
        nasabahId: "nasabah-01",
        facilityName: "TPS3R Saling Asih II",
        category: "organik" as const,
        kg: 2.4,
        status: "pending" as const,
        points: 0,
        time: "11:06",
      },
    ],
    auditLog: [
      {
        id: "audit-seed-01",
        time: nowLabel(),
        role: "admin_dlh" as const,
        action: "Membuka ruang demo",
        detail: "Sesi simulasi dimulai.",
      },
      {
        id: "audit-seed-02",
        time: nowLabel(),
        role: "operator" as const,
        action: "Setoran diterima",
        detail: "1 setoran menunggu verifikasi.",
      },
    ],
    scenario: "Normal" as ScenarioName,
    speed: 60,
    pointsPerKg: { ...POINTS_PER_KG },
    residentPoints: 420,
    depositStep: 0,
    qrCode: "RP-BDG-0001",
    seed: DEMO_SEED,
  };
}

export const appStore = createStore<AppState>()(
  persist(
    (set, get) => ({
      ...initialState(),
      setRole: (role) => {
        set({ role });
        get().logAction("Mengganti peran simulasi", role);
      },
      setScenario: (scenario) => {
        const facilities = get().facilities.map((facility, index) => ({
          ...facility,
          online: scenario === "Sensor offline" && index < 2 ? false : true,
          fillPct:
            scenario === "Lonjakan timbulan"
              ? Math.min(98, facility.fillPct + 10)
              : scenario === "Normal"
                ? INITIAL_FACILITIES[index].fillPct
                : facility.fillPct,
        }));
        const alerts =
          scenario === "Sensor offline"
            ? [
                {
                  id: "alert-offline-demo",
                  title: "Sensor tidak mengirim pembaruan",
                  message:
                    "Perangkat melewati dua interval simulasi tanpa pembacaan baru.",
                  place: "TPS3R Saling Asih II",
                  time: "Baru saja",
                  severity: "critical" as const,
                  status: "open" as const,
                },
                ...get().alerts.filter(
                  (alert) =>
                    alert.id !== "alert-offline-demo" &&
                    alert.id !== "alert-crisis-demo",
                ),
              ]
            : scenario === "Krisis TPA"
              ? [
                  {
                    id: "alert-crisis-demo",
                    title: "Kuota demo dibatasi",
                    message:
                      "Kuota ritase simulasi dipangkas 50%. Hanya residu yang boleh diprioritaskan.",
                    place: "Skenario Krisis TPA",
                    time: "Baru saja",
                    severity: "critical" as const,
                    status: "open" as const,
                  },
                  ...get().alerts.filter(
                    (alert) =>
                      alert.id !== "alert-offline-demo" &&
                      alert.id !== "alert-crisis-demo",
                  ),
                ]
              : get().alerts.filter(
                  (alert) =>
                    alert.id !== "alert-offline-demo" &&
                    alert.id !== "alert-crisis-demo",
                );
        const deposits =
          scenario === "Hari insentif"
            ? [
                {
                  id: makeId(),
                  nasabahId: "nasabah-01",
                  facilityName: "TPS3R Saling Asih II",
                  category: "anorganik" as const,
                  kg: 1.6,
                  status: "pending" as const,
                  points: 0,
                  time: nowLabel(),
                },
                {
                  id: makeId(),
                  nasabahId: "nasabah-01",
                  facilityName: "TPS3R Hikmah",
                  category: "organik" as const,
                  kg: 2.1,
                  status: "pending" as const,
                  points: 0,
                  time: nowLabel(),
                },
                ...get().deposits,
              ]
            : get().deposits;
        set({ scenario, facilities, alerts, deposits });
        get().logAction("Mengubah skenario", scenario);
      },
      setSpeed: (speed) => {
        set({ speed });
        get().logAction("Mengubah kecepatan simulasi", `${speed}×`);
      },
      tick: () => {
        const state = get();
        let seed = state.seed;
        const facilities = state.facilities.map((facility) => {
          if (!facility.online) return facility;
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const step = Math.floor((seed / 0xffffffff) * 5) + 1;
          const multiplier = state.scenario === "Lonjakan timbulan" ? 2 : 1;
          const reset = facility.fillPct >= 96;
          return {
            ...facility,
            fillPct: reset
              ? 9
              : Math.min(98, facility.fillPct + step * multiplier),
            battery: Math.max(12, facility.battery - (seed % 3 === 0 ? 1 : 0)),
          };
        });
        const updatedAlerts = state.alerts.map((alert) => {
          const facility = facilities.find((item) => item.name === alert.place);
          return facility &&
            facility.fillPct < TPS_FULL_PCT &&
            alert.title.startsWith("Keterisian")
            ? { ...alert, status: "resolved" as const }
            : alert;
        });
        const generatedAlerts = facilities
          .filter(
            (facility) =>
              facility.fillPct >= TPS_FULL_PCT &&
              !updatedAlerts.some(
                (alert) =>
                  alert.place === facility.name && alert.status !== "resolved",
              ),
          )
          .map((facility) => ({
            id: `fill-${facility.id}`,
            title: "Keterisian perlu ditinjau",
            message: `Pembacaan simulasi mencapai ${facility.fillPct}%. Jadwalkan pemeriksaan.`,
            place: facility.name,
            time: "Baru saja",
            severity: "warn" as const,
            status: "open" as const,
          }));
        const vehicles = state.vehicles.map((vehicle, index) => ({
          ...vehicle,
          speed:
            vehicle.status === "Menunggu"
              ? 0
              : Math.max(
                  10,
                  Math.min(42, vehicle.speed + ((seed >> index) % 5) - 2),
                ),
        }));
        set({
          facilities,
          vehicles,
          alerts: [...generatedAlerts, ...updatedAlerts],
          seed,
        });
      },
      recordDeposit: (input) => {
        const deposit: Deposit = {
          id: makeId(),
          nasabahId: "nasabah-01",
          facilityName: "TPS3R Saling Asih II",
          category: input.category,
          kg: input.kg,
          status: "pending",
          points: 0,
          time: nowLabel(),
        };
        set((state) => ({
          deposits: [deposit, ...state.deposits],
          depositStep: 0,
          auditLog: [
            {
              id: makeId(),
              time: nowLabel(),
              role: state.role,
              action: "Setoran dicatat",
              detail: `${input.kg.toFixed(1)} kg ${input.category} · menunggu verifikasi`,
            },
            ...state.auditLog,
          ],
        }));
        return deposit;
      },
      verifyDeposit: (id) => {
        const state = get();
        const deposit = state.deposits.find((item) => item.id === id);
        if (!deposit || deposit.status !== "pending") return;
        const points = Math.round(
          deposit.kg * state.pointsPerKg[deposit.category],
        );
        set((current) => ({
          deposits: current.deposits.map((item) =>
            item.id === id ? { ...item, status: "verified", points } : item,
          ),
          residentPoints: current.residentPoints + points,
          auditLog: [
            {
              id: makeId(),
              time: nowLabel(),
              role: current.role,
              action: "Setoran diverifikasi",
              detail: `${points} poin dikreditkan ke akun demo.`,
            },
            ...current.auditLog,
          ],
        }));
      },
      redeemPoints: (cost) => {
        const state = get();
        if (state.residentPoints < cost) return false;
        set((current) => ({
          residentPoints: current.residentPoints - cost,
          auditLog: [
            {
              id: makeId(),
              time: nowLabel(),
              role: current.role,
              action: "Hadiah ditukar",
              detail: `${cost} poin demo digunakan.`,
            },
            ...current.auditLog,
          ],
        }));
        return true;
      },
      setPointsPerKg: (category, value) =>
        set((state) => ({
          pointsPerKg: { ...state.pointsPerKg, [category]: Math.max(0, value) },
        })),
      ackAlert: (id) =>
        set((state) => ({
          alerts: state.alerts.map((alert) =>
            alert.id === id ? { ...alert, status: "ack" } : alert,
          ),
          auditLog: [
            {
              id: makeId(),
              time: nowLabel(),
              role: state.role,
              action: "Peringatan ditangani",
              detail: `Catatan ${id} ditandai ditangani.`,
            },
            ...state.auditLog,
          ],
        })),
      ackFacility: (id) => {
        set((state) => ({
          facilities: state.facilities.map((facility) =>
            facility.id === id ? { ...facility, acknowledged: true } : facility,
          ),
        }));
        get().logAction("Titik angkut ditandai tiba", id);
      },
      setDepositStep: (depositStep) => set({ depositStep }),
      setQrCode: (qrCode) => set({ qrCode }),
      logAction: (action, detail) =>
        set((state) => ({
          auditLog: [
            {
              id: makeId(),
              time: nowLabel(),
              role: state.role,
              action,
              detail,
            },
            ...state.auditLog,
          ],
        })),
      reset: () => set(initialState()),
    }),
    {
      name: "ruang-pilah-demo-v1",
      version: 1,
      storage: createJSONStorage(() => memoryStorage),
      partialize: (state) => ({
        role: state.role,
        facilities: state.facilities,
        vehicles: state.vehicles,
        alerts: state.alerts,
        deposits: state.deposits,
        auditLog: state.auditLog,
        scenario: state.scenario,
        speed: state.speed,
        pointsPerKg: state.pointsPerKg,
        residentPoints: state.residentPoints,
        seed: state.seed,
      }),
      migrate: (persistedState) => ({
        ...initialState(),
        ...(persistedState as Partial<AppState>),
      }),
    },
  ),
);
