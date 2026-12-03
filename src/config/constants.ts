import type { Facility } from "../types";

export const SIMULATION_INTERVAL_MS = 15 * 60 * 1000;
export const TPS_FULL_PCT = 80;
export const DEMO_TRIP_QUOTA = 24;
export const DEMO_CRISIS_TRIP_QUOTA = DEMO_TRIP_QUOTA / 2;
export const DEMO_TRIP_COUNT = 22;
export const DEMO_MASS_GENERATED_TON = 18.6;
export const DEMO_MASS_SORTED_TON = 11.2;
export const DEMO_SEED = 4182;

export const DEMO_CHART_POINTS = [
  { terpilah: 4, residu: 2 },
  { terpilah: 8, residu: 5 },
  { terpilah: 6, residu: 4 },
  { terpilah: 5, residu: 3 },
  { terpilah: 9, residu: 4 },
  { terpilah: 7, residu: 2 },
  { terpilah: 10, residu: 5 },
];

export const DEMO_FACILITY_MASS = [
  { generated: 6.2, sorted: 3.4, residual: 2.8 },
  { generated: 8.3, sorted: 4.9, residual: 3.4 },
  { generated: 10.4, sorted: 6.4, residual: 4 },
];

export const INITIAL_VEHICLES = [
  {
    id: "armada-01",
    name: "Unit Angkut 01",
    plate: "D 1234 SW",
    status: "Bergerak ke TPS" as const,
    trips: 3,
    speed: 24,
  },
  {
    id: "armada-02",
    name: "Unit Angkut 02",
    plate: "D 2456 SW",
    status: "Menuju tujuan" as const,
    trips: 2,
    speed: 18,
  },
  {
    id: "armada-03",
    name: "Unit Angkut 03",
    plate: "D 3789 SW",
    status: "Menunggu" as const,
    trips: 1,
    speed: 0,
  },
  {
    id: "armada-04",
    name: "Unit Angkut 04",
    plate: "D 4567 SW",
    status: "Kembali" as const,
    trips: 2,
    speed: 21,
  },
];

// Coordinates, vehicle identifiers, weights, and targets are visual placeholders.
export const INITIAL_FACILITIES: Facility[] = [
  {
    id: "tpst-batununggal",
    name: "TPST Batununggal Indah",
    type: "TPST",
    kecamatan: "Batununggal",
    lat: -6.94,
    lng: 107.63,
    fillPct: 76,
    battery: 88,
    online: true,
    acknowledged: false,
  },
  {
    id: "tps3r-saling-asih",
    name: "TPS3R Saling Asih II",
    type: "TPS3R",
    kecamatan: "Cibiru",
    lat: -6.91,
    lng: 107.72,
    fillPct: 84,
    battery: 67,
    online: true,
    acknowledged: false,
  },
  {
    id: "tps3r-hikmah",
    name: "TPS3R Hikmah",
    type: "TPS3R",
    kecamatan: "Arcamanik",
    lat: -6.91,
    lng: 107.68,
    fillPct: 52,
    battery: 92,
    online: true,
    acknowledged: false,
  },
  {
    id: "tps-contoh-rw06",
    name: "TPS Contoh RW 06",
    type: "TPS",
    kecamatan: "Coblong",
    lat: -6.88,
    lng: 107.61,
    fillPct: 91,
    battery: 48,
    online: true,
    acknowledged: false,
  },
];

export const POINTS_PER_KG = {
  organik: 8,
  anorganik: 12,
  residu: 2,
};

export const INITIAL_ALERTS = [
  {
    id: "alert-fill-01",
    title: "Keterisian perlu ditinjau",
    message:
      "Pembacaan dummy melewati ambang perhatian. Jadwalkan pemeriksaan sebelum kapasitas penuh.",
    place: "TPS Contoh RW 06",
    time: "Baru saja",
    severity: "warn" as const,
    status: "open" as const,
  },
  {
    id: "alert-quota-01",
    title: "Kuota ritase mendekati batas",
    message:
      "Ritase demo sudah melewati ambang peringatan. Evaluasi prioritas pengangkutan.",
    place: "Armada demo",
    time: "12 menit lalu",
    severity: "info" as const,
    status: "open" as const,
  },
  {
    id: "alert-battery-01",
    title: "Baterai sensor mulai rendah",
    message: "Periksa baterai perangkat pada kunjungan lapangan berikutnya.",
    place: "TPS3R Saling Asih II",
    time: "28 menit lalu",
    severity: "critical" as const,
    status: "open" as const,
  },
];
