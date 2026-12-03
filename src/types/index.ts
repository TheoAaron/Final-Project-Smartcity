export type AppRole = "admin_dlh" | "operator" | "sopir" | "warga" | "publik";
export type WasteCategory = "organik" | "anorganik" | "residu";
export type ScenarioName =
  | "Normal"
  | "Krisis TPA"
  | "Sensor offline"
  | "Lonjakan timbulan"
  | "Hari insentif";
export type AlertSeverity = "info" | "warn" | "critical";

export interface Facility {
  id: string;
  name: string;
  type: "TPS" | "TPS3R" | "TPST";
  kecamatan: string;
  lat: number;
  lng: number;
  fillPct: number;
  battery: number;
  online: boolean;
  acknowledged: boolean;
}

export interface Vehicle {
  id: string;
  name: string;
  plate: string;
  status: "Bergerak ke TPS" | "Menuju tujuan" | "Menunggu" | "Kembali";
  trips: number;
  speed: number;
}

export interface Deposit {
  id: string;
  nasabahId: string;
  facilityName: string;
  category: WasteCategory;
  kg: number;
  status: "pending" | "verified" | "rejected";
  points: number;
  time: string;
}

export interface AlertItem {
  id: string;
  title: string;
  message: string;
  place: string;
  time: string;
  severity: AlertSeverity;
  status: "open" | "ack" | "resolved";
}

export interface AuditEntry {
  id: string;
  time: string;
  role: AppRole;
  action: string;
  detail: string;
}

export interface MassSummary {
  generated: number;
  sorted: number;
  residual: number;
}
