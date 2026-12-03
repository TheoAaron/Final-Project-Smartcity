import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";
import {
  DEMO_CHART_POINTS,
  DEMO_FACILITY_MASS,
  DEMO_MASS_GENERATED_TON,
  DEMO_MASS_SORTED_TON,
} from "../config/constants";
import { appStore } from "../platform/store";
import type { AppState } from "../platform/store";
import type { MassSummary, WasteCategory } from "../types";

export const useData = <T>(selector: (state: AppState) => T): T =>
  useStore(appStore, useShallow(selector));

const massFromState = (state: AppState): MassSummary => {
  const boost =
    state.scenario === "Lonjakan timbulan"
      ? 1.45
      : state.scenario === "Hari insentif"
        ? 1.18
        : 1;
  const generated = DEMO_MASS_GENERATED_TON * boost;
  const sorted = Math.min(
    generated,
    DEMO_MASS_SORTED_TON +
      state.deposits.filter((deposit) => deposit.status === "verified").length *
        0.3,
  );
  return { generated, sorted, residual: Math.max(0, generated - sorted) };
};

export const dataService = {
  getFacilities: () => appStore.getState().facilities,
  getOverview: () => ({ mass: massFromState(appStore.getState()) }),
  getMassChart: (period: string) => {
    const days =
      period === "Hari ini"
        ? ["06", "09", "12", "15", "18", "21"]
        : ["Jum", "Sab", "Min", "Sen", "Sel", "Rab", "Kam"];
    const factor =
      appStore.getState().scenario === "Lonjakan timbulan" ? 1.5 : 1;
    return days.map((day, index) => ({
      day,
      terpilah: Math.round(
        DEMO_CHART_POINTS[index % DEMO_CHART_POINTS.length].terpilah * factor,
      ),
      residu: Math.round(
        DEMO_CHART_POINTS[index % DEMO_CHART_POINTS.length].residu * factor,
      ),
    }));
  },
  getFacilityMass: () =>
    appStore
      .getState()
      .facilities.slice(0, 3)
      .map((facility, index) => ({
        name: facility.name,
        area: facility.kecamatan,
        generated: DEMO_FACILITY_MASS[index].generated.toFixed(1),
        sorted: DEMO_FACILITY_MASS[index].sorted.toFixed(1),
        residual: DEMO_FACILITY_MASS[index].residual.toFixed(1),
      })),
  tick: () => appStore.getState().tick(),
  recordDeposit: (input: {
    qrCode: string;
    category: WasteCategory;
    kg: number;
  }) => {
    if (!["RP-BDG-0001", "nasabah-01"].includes(input.qrCode.trim()))
      throw new Error("Kode warga tidak dikenali oleh simulasi.");
    if (!Number.isFinite(input.kg) || input.kg <= 0)
      throw new Error("Berat setoran harus lebih dari nol.");
    return appStore.getState().recordDeposit(input);
  },
  verifyDeposit: (id: string) => appStore.getState().verifyDeposit(id),
  redeemPoints: (cost: number) => appStore.getState().redeemPoints(cost),
  ackAlert: (id: string) => appStore.getState().ackAlert(id),
  ackFacility: (id: string) => appStore.getState().ackFacility(id),
  setScenario: (scenario: Parameters<AppState["setScenario"]>[0]) =>
    appStore.getState().setScenario(scenario),
  setSpeed: (speed: number) => appStore.getState().setSpeed(speed),
  setPointsPerKg: (category: WasteCategory, value: number) =>
    appStore.getState().setPointsPerKg(category, value),
  logAction: (action: string, detail: string) =>
    appStore.getState().logAction(action, detail),
  reset: () => appStore.getState().reset(),
  downloadCsv: (kind = "mass") => {
    const state = appStore.getState();
    const rows =
      kind === "ritase"
        ? [
            ["Kendaraan dummy", "Status simulasi", "Ritase demo"],
            ...state.vehicles.map((vehicle) => [
              vehicle.name,
              vehicle.status,
              String(vehicle.trips),
            ]),
          ]
        : kind === "audit"
          ? [
              ["Waktu lokal", "Peran simulasi", "Tindakan", "Detail"],
              ...state.auditLog.map((entry) => [
                entry.time,
                entry.role,
                entry.action,
                entry.detail,
              ]),
            ]
          : [
              [
                "Fasilitas dummy",
                "Kecamatan placeholder",
                "Timbulan ton",
                "Terpilah ton",
                "Residu estimasi ton",
              ],
              ...state.facilities
                .slice(0, 3)
                .map((facility, index) => [
                  facility.name,
                  facility.kecamatan,
                  DEMO_FACILITY_MASS[index].generated.toFixed(1),
                  DEMO_FACILITY_MASS[index].sorted.toFixed(1),
                  DEMO_FACILITY_MASS[index].residual.toFixed(1),
                ]),
            ];
    const csv = `\uFEFF${rows.map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(";")).join("\r\n")}`;
    downloadFile(csv, `ruang-pilah-${kind}.csv`, "text/csv;charset=utf-8");
  },
  downloadPublicJson: () => {
    const mass = massFromState(appStore.getState());
    const body = JSON.stringify(
      {
        label: "DATA SIMULASI — BUKAN DATA RESMI",
        diperbarui: new Date().toISOString(),
        agregat: {
          timbulanTon: Number(mass.generated.toFixed(1)),
          terpilahTon: Number(mass.sorted.toFixed(1)),
          residuEstimasiTon: Number(mass.residual.toFixed(1)),
          jumlahFasilitasDummy: appStore.getState().facilities.length,
        },
      },
      null,
      2,
    );
    downloadFile(
      body,
      "ruang-pilah-data-agregat-demo.json",
      "application/json",
    );
  },
};

function downloadFile(contents: string, filename: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
