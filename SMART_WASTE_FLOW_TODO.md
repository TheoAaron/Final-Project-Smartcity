# Smart Waste Flow Bandung — Website Prototype (Frontend-Only)
Arsitektur sistem + To-Do List untuk coding agent

---

## 0. Instruksi Utama untuk Agent (BACA DULU)

Kamu membangun **prototipe website** dari proposal "Smart Waste Flow Bandung": sistem pemantauan aliran sampah terpadu dan insentif pemilahan untuk DLH Kota Bandung (isu: ±1.496 ton sampah/hari, ±10% terolah, ketergantungan pada TPA Sarimukti).

**Aturan keras:**
1. **TANPA BACKEND.** Tidak ada server, database, atau API sendiri. Semua jalan di browser.
2. **Semua data adalah SIMULASI.** Sensor, armada, timbangan, dan setoran warga dibangkitkan oleh simulator di browser. Tampilkan label permanen **"Mode Simulasi — data dummy"** di header. Jangan pernah menampilkan data dummy seolah data nyata.
3. Framework sederhana: **React + Vite + TypeScript + Tailwind CSS**. Jangan tambah library besar di luar daftar di bagian 1 tanpa alasan kuat.
4. Seluruh teks UI dalam **Bahasa Indonesia**. Responsif (mobile-first untuk aplikasi warga/operator/sopir, desktop-first untuk dashboard DLH).
5. Semua akses data lewat satu lapisan `dataService` (bagian 2.4) supaya backend asli dapat dipasang kelak tanpa mengubah UI.
6. Jangan mengarang angka "fakta". Nilai bertanda **[PLACEHOLDER]** harus ditaruh di `src/config/` agar mudah diganti.
7. Hasil akhir harus bisa di-build sebagai **static site** (`npm run build`) dan dideploy ke GitHub Pages / Netlify / Vercel. Gunakan `HashRouter` agar aman di static hosting.

---

## 1. Tech Stack

| Kebutuhan | Pilihan | Catatan |
| --- | --- | --- |
| Build tool | Vite + React 18 + TypeScript | |
| Styling | Tailwind CSS | Light/dark mode via `prefers-color-scheme` |
| Routing | `react-router-dom` (HashRouter) | Aman untuk static hosting |
| State | Zustand | Satu store, slice per domain |
| Peta | Leaflet + `react-leaflet` | Tile OpenStreetMap (satu-satunya request eksternal) |
| Grafik | Recharts | |
| QR Code | `qrcode.react` (generate) | Scan disimulasikan lewat input kode / tombol "Pindai (simulasi)"; kamera opsional |
| Ikon | `lucide-react` | |
| Tanggal | `date-fns` | Locale `id` |
| Ekspor | CSV manual (Blob) + `window.print()` dengan print stylesheet untuk PDF | Tanpa library PDF berat |
| Persistensi | `localStorage` (dibungkus try/catch) | Ada tombol "Reset data demo" |
| Lint/format | ESLint + Prettier | |
| Test (opsional tapi disarankan) | Vitest untuk simulator, rule engine, dan massBalance | |

---

## 2. Arsitektur Sistem

### 2.1 Gambaran: 4 lapis proposal dipetakan ke kode

Proposal memakai arsitektur empat lapis (Perangkat → Jaringan → Platform → Aplikasi). Prototipe ini **meniru keempat lapis tersebut di dalam browser**.

```mermaid
flowchart LR
  subgraph L1["Lapis 1 - Perangkat (simulasi)"]
    S["sensorSim<br/>EM400-UDL: keterisian %"]
    F["fleetSim<br/>FMC920: posisi + ritase"]
    W["weighingSim<br/>timbangan + tablet operator"]
    D["depositSim<br/>setoran warga (QR)"]
  end
  subgraph L2["Lapis 2 - Jaringan (simulasi)"]
    N["networkSim<br/>LoRaWAN: delay, packet loss, offline<br/>4G: delay kecil"]
  end
  subgraph L3["Lapis 3 - Platform (in-browser)"]
    ST[("Zustand store<br/>+ localStorage")]
    RE["ruleEngine<br/>ambang 80% / kuota 90% / offline"]
    MB["massBalance<br/>timbulan - terpilah - terolah - residu"]
    RB["rbac<br/>5 peran + audit log"]
  end
  subgraph L4["Lapis 4 - Aplikasi (UI)"]
    A1["Dashboard DLH"]
    A2["Aplikasi Warga/Kader"]
    A3["Aplikasi Operator TPS3R"]
    A4["Aplikasi Sopir"]
    A5["Portal Publik"]
  end
  S --> N
  F --> N
  W --> N
  D --> N
  N --> ST
  ST --> RE
  ST --> MB
  RE --> ST
  RB --- ST
  ST --> DS["dataService (satu-satunya pintu data UI)"]
  DS --> A1
  DS --> A2
  DS --> A3
  DS --> A4
  DS --> A5
  A2 -- "setoran / klaim poin" --> DS
  A3 -- "input timbangan" --> DS
  A1 -- "ubah konfigurasi / skenario" --> DS
```

### 2.2 Struktur Folder

```
smart-waste-flow/
├─ public/
│  └─ data/seed/            # tps.json, armada.json, users.json, nasabah.json, route.json
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ routes.tsx            # definisi route + guard peran
│  ├─ config/
│  │  ├─ thresholds.ts      # TPS_FULL_PCT=80, QUOTA_WARN_PCT=90, OFFLINE_FACTOR=2 (dari FR-07)
│  │  ├─ constants.ts       # kuota ritase, kurs poin, dll [PLACEHOLDER]
│  │  └─ geo.ts             # koordinat lokasi pilot & TPA [PLACEHOLDER]
│  ├─ types/                # semua interface (bagian 3)
│  ├─ simulator/
│  │  ├─ clock.ts           # jam simulasi + faktor kecepatan (1x, 60x, 600x)
│  │  ├─ sensorSim.ts
│  │  ├─ fleetSim.ts
│  │  ├─ weighingSim.ts
│  │  ├─ depositSim.ts
│  │  ├─ networkSim.ts
│  │  ├─ scenarios.ts       # skenario demo (bagian 4.3)
│  │  └─ index.ts           # start/stop/reset
│  ├─ platform/
│  │  ├─ store.ts           # Zustand (slice: devices, transactions, alerts, users, config, audit)
│  │  ├─ persistence.ts     # localStorage + versi skema
│  │  ├─ ruleEngine.ts
│  │  ├─ massBalance.ts
│  │  ├─ incentives.ts      # hitung poin, verifikasi, penukaran
│  │  ├─ rbac.ts
│  │  └─ selectors.ts
│  ├─ services/
│  │  ├─ dataService.ts     # interface + implementasi in-browser
│  │  └─ exportService.ts   # CSV, print/PDF, JSON "API" agregat
│  ├─ components/
│  │  ├─ layout/            # AppShell, Sidebar, Header, RoleSwitcher, SimBanner
│  │  ├─ ui/                # Button, Card, Badge, Table, Modal, Toast, EmptyState
│  │  ├─ map/               # WasteMap, TpsMarker, FleetMarker
│  │  ├─ charts/            # FillChart, MassBalanceChart, RitaseGauge
│  │  └─ qr/                # QrCard, QrScanSim
│  ├─ pages/
│  │  ├─ dlh/               # DashboardPage, TpsDetailPage, MassBalancePage, FleetPage, AlertsPage, IncentiveConfigPage, AuditLogPage, ScenarioPage
│  │  ├─ warga/             # WargaHomePage, WargaHistoryPage
│  │  ├─ operator/          # OperatorPage
│  │  ├─ sopir/             # SopirPage
│  │  ├─ publik/            # PublicPage
│  │  └─ LoginDemoPage.tsx  # pilih peran (tanpa autentikasi nyata)
│  └─ utils/
├─ index.html
├─ vite.config.ts           # base: './' agar aman di GitHub Pages
└─ README.md
```

### 2.3 Peran dan Hak Akses (RBAC, sesuai FR-08)

Tidak ada login sungguhan. `LoginDemoPage` + `RoleSwitcher` di header hanya mengganti peran aktif di store (tampilkan catatan "simulasi peran, bukan autentikasi").

| Peran | Halaman yang boleh diakses |
| --- | --- |
| `admin_dlh` | Semua halaman DLH, konfigurasi insentif, audit log, skenario, ekspor |
| `operator` | OperatorPage, TPS terkait (baca), neraca massa fasilitasnya (baca) |
| `sopir` | SopirPage (TPS perlu diangkut, ritase sendiri) |
| `warga` | WargaHomePage, WargaHistoryPage (data diri sendiri saja) |
| `publik` | PublicPage (data agregat anonim, baca saja) |

Tambahan (turunan peran, bukan peran baru): `kader` = warga + verifikasi setoran terbatas; `mitra` (pemulung/lapak terdaftar) = warga dengan label "Mitra". Penerima data ritase TPA Sarimukti disimulasikan sebagai tampilan baca-saja untuk `admin_dlh` ("Ekspor data ritase"). [PLACEHOLDER: hak akses kader dan UPTD Sarimukti belum final di proposal.]

Semua aksi tulis (setoran, verifikasi, ubah konfigurasi, ubah skenario) dicatat ke **audit log**.

### 2.4 Lapisan `dataService` (kunci agar backend bisa dipasang kelak)

UI **tidak boleh** mengimpor simulator atau store secara langsung. Semua lewat `dataService`:

```ts
interface DataService {
  // baca
  getFacilities(): Facility[]
  getContainers(facilityId?: string): Container[]
  getFleet(): Vehicle[]
  getMassBalance(params: { from: Date; to: Date; groupBy: 'facility' | 'kecamatan'; granularity: 'day' | 'month' }): MassBalanceRow[]
  getAlerts(filter?: AlertFilter): Alert[]
  getRitaseSummary(date: Date): RitaseSummary
  getNasabah(id: string): Nasabah
  getDeposits(nasabahId: string): Deposit[]
  getPublicAggregates(): PublicAggregate
  // tulis
  recordWeighing(input: WeighingInput): WeighTransaction
  recordDeposit(input: DepositInput): Deposit            // status awal 'pending'
  verifyDeposit(id: string, verifierId: string): Deposit // kredit poin setelah verifikasi
  redeemPoints(nasabahId: string, rewardId: string): Redemption
  updateIncentiveRules(rules: IncentiveRules): void
  setScenario(id: ScenarioId): void
  // langganan real-time (simulasi)
  subscribe(topic: Topic, cb: (payload: unknown) => void): Unsubscribe
}
```

### 2.5 Alur Data

1. `simulator` menghasilkan event perangkat berkala (sensor: tiap 15 menit simulasi; armada: tiap 30 detik simulasi).
2. `networkSim` menambah delay dan sesekali menjatuhkan paket (LoRaWAN) atau membuat perangkat offline.
3. Event yang lolos masuk ke `store` (telemetri terbaru + riwayat).
4. `ruleEngine` mengevaluasi tiap pembaruan dan membuat `Alert`.
5. `massBalance` menghitung agregat dari `WeighTransaction` (selector turunan).
6. UI membaca lewat `dataService.subscribe`/selector; aksi pengguna menulis lewat `dataService`.
7. `persistence` menyimpan snapshot ke `localStorage` (throttle) dan memuatnya saat start.

---

## 3. Model Data (ringkas)

```ts
type FacilityType = 'TPS' | 'TPS3R' | 'TPST'
interface Facility { id: string; name: string; type: FacilityType; kecamatan: string; lat: number; lng: number; isPilot: boolean }
interface Container { id: string; facilityId: string; sensorId: string; fillPct: number; battery: number; rssi?: number; lastSeen: string; online: boolean }
interface Vehicle { id: string; plate: string; lat: number; lng: number; speedKmh: number; status: 'idle'|'to_tps'|'to_tpa'|'at_tpa'|'returning'; ritaseToday: number; lastSeen: string }
type WasteCategory = 'organik' | 'anorganik' | 'residu'
interface WeighTransaction { id: string; ts: string; facilityId: string; operatorId: string; category: WasteCategory; kg: number; nasabahId?: string }
interface Nasabah { id: string; name: string; rw: string; qrCode: string; points: number; isMitra: boolean }
interface Deposit { id: string; nasabahId: string; facilityId: string; category: WasteCategory; kg: number; status: 'pending'|'verified'|'rejected'; points: number; ts: string; verifiedBy?: string }
interface Alert { id: string; type: 'TPS_FULL'|'QUOTA_NEAR'|'DEVICE_OFFLINE'; severity: 'info'|'warn'|'critical'; entityId: string; message: string; ts: string; status: 'open'|'ack'|'resolved' }
interface IncentiveRules { pointsPerKg: Record<WasteCategory, number>; rewards: Reward[] }
interface AuditEntry { id: string; ts: string; actorId: string; role: Role; action: string; entityId?: string; detail?: string }
```

---

## 4. Aturan Simulator dan Rule Engine

### 4.1 Aturan dari proposal (WAJIB dipatuhi)
- Keterisian kontainer dikirim tiap **15 menit** (waktu simulasi); posisi armada tiap **≤30 detik**.
- Alert **TPS_FULL** bila keterisian **≥80%**.
- Alert **QUOTA_NEAR** bila ritase harian **≥90% kuota**.
- Alert **DEVICE_OFFLINE** bila perangkat tidak mengirim data **>2× selang pembaruan**.
- Alert muncul di dashboard dan di "kotak pesan" simulasi (meniru WhatsApp/Telegram/e-mail, **tidak mengirim apa pun** ke luar).
- Setoran warga selesai maksimal **3 langkah** (pindai QR → input kg per kategori → konfirmasi).
- Poin baru dikreditkan **setelah verifikasi petugas**.
- Neraca massa: timbulan → terpilah → terolah → residu ke TPA (ton/hari), per fasilitas/kecamatan, data terbaru ≤ H+1.

### 4.2 Perilaku simulator
- Keterisian naik acak per tick (laju berbeda tiap TPS); turun mendekati ~5% saat armada selesai mengangkut.
- Armada bergerak sepanjang polyline `route.json` (TPS → TPA Sarimukti → kembali); ritase +1 saat masuk geofence TPA.
- Timbangan: operator simulasi menghasilkan transaksi acak realistis per kategori.
- Jam simulasi punya kontrol: jeda, 1×, 60×, 600×. Default 60×.
- Gunakan seeded random (`seed` di config) agar demo bisa diulang.

### 4.3 Skenario Demo (halaman `ScenarioPage`, hanya admin)
1. **Normal**
2. **Krisis TPA** — kuota ritase dipotong 50% (meniru pembatasan Januari 2024) dan hanya residu boleh masuk
3. **Sensor offline** — 1–2 sensor berhenti kirim data
4. **Lonjakan timbulan** — laju keterisian ×2
5. **Hari insentif** — banyak setoran warga masuk

---

## 5. Pemetaan Fitur → Kebutuhan Proposal

| Halaman | Mockup proposal | Kebutuhan |
| --- | --- | --- |
| `DashboardPage` | 6.1 Dashboard Eksekutif DLH | FR-02, FR-03, FR-04, FR-07 |
| `TpsDetailPage` | 6.2 Detail TPS & Sensor | FR-02, FR-07 |
| `MassBalancePage` | 6.3 Neraca Massa & Laporan | FR-04, FR-09 |
| `WargaHomePage` | 6.4 Beranda Warga | FR-05, FR-06 |
| `WargaHistoryPage` | 6.5 Riwayat & Penukaran Poin | FR-05, FR-06 |
| `OperatorPage` | 6.6 Aplikasi Operator TPS3R | FR-01, FR-05 |
| `FleetPage` / `SopirPage` | 6.7 Pelacakan Armada & Ritase | FR-03, FR-07 |
| `AlertsPage` | — | FR-07 |
| `IncentiveConfigPage` | — | FR-06 |
| `AuditLogPage` + RBAC | — | FR-08 |
| `PublicPage` + ekspor | — | FR-09 |

Non-fungsional yang masih relevan di frontend: dashboard termuat ≤3 detik (persentil-95, ukur dengan Lighthouse), skor aksesibilitas Lighthouse ≥90, tampilan nyaman di layar 360 px.

---

## 6. TO-DO LIST

> Kerjakan berurutan. Centang `[x]` hanya jika kriteria penerimaan (KP) terpenuhi.

### Fase 0 — Setup Proyek
- [ ] **0.1** Inisialisasi Vite + React + TypeScript; pasang Tailwind, react-router-dom, zustand, leaflet, react-leaflet, recharts, qrcode.react, lucide-react, date-fns; ESLint + Prettier.
  - KP: `npm run dev` dan `npm run build` sukses tanpa error.
- [ ] **0.2** Buat struktur folder sesuai 2.2; set `base: './'` di `vite.config.ts`; gunakan `HashRouter`.
  - KP: build statis bisa dibuka dari subfolder tanpa 404 saat refresh.
- [ ] **0.3** Setup design tokens (warna, tipografi) dan dark mode via `prefers-color-scheme`.
  - KP: kedua mode terbaca jelas; kontras teks memenuhi WCAG AA.
- [ ] **0.4** Tulis `README.md` awal (cara menjalankan, ringkasan arsitektur, catatan "data simulasi").

### Fase 1 — Fondasi
- [ ] **1.1** Tulis semua tipe di `src/types/` sesuai bagian 3.
- [ ] **1.2** Buat seed data di `public/data/seed/`: 3 fasilitas pilot (TPST Batununggal Indah, TPS3R Saling Asih II, TPS3R Hikmah) + beberapa TPS dummy lain, 3–5 armada, 20–30 nasabah, `route.json` TPS→TPA. Koordinat dan kuota ke `src/config/` bertanda **[PLACEHOLDER]**.
  - KP: tidak ada angka "fakta" yang dikarang; semua placeholder bertanda jelas di config.
- [ ] **1.3** Implementasi `store.ts`, `persistence.ts` (localStorage + try/catch + versi skema + tombol reset).
  - KP: refresh halaman tidak menghilangkan data; storage kosong/gagal tidak membuat aplikasi crash.
- [ ] **1.4** Implementasi `rbac.ts` + guard route + `RoleSwitcher` + `LoginDemoPage`.
  - KP: tiap peran hanya melihat menu dan halaman sesuai 2.3; akses URL terlarang diarahkan ke halaman peran tersebut.
- [ ] **1.5** Implementasi `dataService.ts` (in-browser) sesuai 2.4 dan audit log untuk setiap aksi tulis.
  - KP: tidak ada komponen UI yang mengimpor `simulator/` atau `store` langsung (cek dengan grep/lint rule).
- [ ] **1.6** Bangun `AppShell`: sidebar adaptif per peran, header dengan `SimBanner` ("Mode Simulasi — data dummy"), responsif.

### Fase 2 — Simulator dan Rule Engine
- [ ] **2.1** `clock.ts`: jam simulasi dengan kontrol jeda/1×/60×/600×.
- [ ] **2.2** `sensorSim.ts`, `fleetSim.ts`, `weighingSim.ts`, `depositSim.ts` dengan seeded random.
  - KP: dengan seed sama, hasil simulasi identik; interval sesuai 4.1.
- [ ] **2.3** `networkSim.ts`: delay, packet loss LoRaWAN, status offline.
- [ ] **2.4** `ruleEngine.ts`: tiga jenis alert (TPS_FULL ≥80%, QUOTA_NEAR ≥90%, DEVICE_OFFLINE >2× interval), tanpa alert duplikat untuk kondisi yang sama; alert otomatis `resolved` saat kondisi pulih.
  - KP: unit test (Vitest) untuk ketiga aturan lulus.
- [ ] **2.5** `massBalance.ts`: agregasi timbulan/terpilah/terolah/residu per fasilitas dan kecamatan, harian dan bulanan.
  - KP: unit test dengan data kecil menghasilkan angka yang benar; tooltip UI menjelaskan definisi "terolah" **[PLACEHOLDER: definisi diseragamkan dengan SIPSN, perlu konfirmasi DLH]**.
- [ ] **2.6** `scenarios.ts`: 5 skenario pada 4.3 dengan fungsi aktifkan/reset.

### Fase 3 — Aplikasi DLH (desktop-first)
- [ ] **3.1** `DashboardPage` (mockup 6.1): peta Leaflet TPS (warna per ambang 80%) + posisi armada, kartu ringkasan neraca massa harian, indikator ritase vs kuota, daftar peringatan terbaru.
  - KP: update real-time terlihat tanpa refresh; TPS ≥80% berwarna berbeda dan memicu daftar peringatan.
- [ ] **3.2** `TpsDetailPage` (6.2): grafik keterisian 24 jam, baterai, konektivitas, riwayat alert.
- [ ] **3.3** `MassBalancePage` (6.3): tabel + grafik, filter periode dan fasilitas/kecamatan, tombol ekspor.
- [ ] **3.4** `FleetPage` (6.7): peta armada, hitungan ritase, gauge kuota harian, riwayat ritase per kendaraan.
- [ ] **3.5** `AlertsPage`: daftar, filter, tombol "Tandai ditangani" (ack/resolve) + panel "Kotak Pesan Simulasi" (tampilan seperti WhatsApp/Telegram/e-mail).
- [ ] **3.6** `IncentiveConfigPage`: atur poin per kg per kategori dan daftar hadiah/konversi.
  - KP: perubahan langsung memengaruhi perhitungan poin setoran berikutnya dan tercatat di audit log.
- [ ] **3.7** `AuditLogPage`: tabel audit dengan filter peran/aksi.
- [ ] **3.8** `ScenarioPage`: tombol skenario dan kontrol kecepatan simulasi.

### Fase 4 — Aplikasi Lapangan dan Warga (mobile-first)
- [ ] **4.1** `WargaHomePage` (6.4): saldo poin, QR ID nasabah, setoran terakhir.
- [ ] **4.2** `WargaHistoryPage` (6.5): riwayat setoran per kategori (kg, status pending/verified), penukaran poin.
- [ ] **4.3** `OperatorPage` (6.6): pindai QR (simulasi) → pilih kategori + input kg → konfirmasi (**maksimal 3 langkah**); setoran berstatus `pending` sampai diverifikasi; daftar setoran menunggu verifikasi untuk kader/operator.
  - KP: alur setoran selesai ≤3 langkah; poin bertambah hanya setelah verifikasi.
- [ ] **4.4** `SopirPage`: daftar TPS prioritas angkut (urut keterisian), status ritase hari ini, notifikasi kuota.
- [ ] **4.5** `PublicPage`: data agregat anonim (timbulan, terpilah, residu, tren) tanpa data pribadi.
- [ ] **4.6** Penanda "Mitra" untuk pemulung/lapak terdaftar pada profil nasabah.

### Fase 5 — Ekspor, Kualitas, dan Polesan
- [ ] **5.1** `exportService.ts`: ekspor CSV neraca massa, cetak/PDF via print stylesheet, dan unduhan JSON agregat anonim yang meniru "API data terbuka" (FR-09).
  - KP: file CSV terbuka benar di Excel (UTF-8 BOM); halaman cetak rapi.
- [ ] **5.2** Empty state, loading state, dan error state di setiap halaman; semua `localStorage` dibungkus try/catch.
- [ ] **5.3** Aksesibilitas: navigasi keyboard, label ARIA, kontras, ukuran target sentuh ≥44 px di halaman mobile.
- [ ] **5.4** Uji responsif di 360 px, 768 px, 1280 px.
- [ ] **5.5** Optimasi performa: lazy-load halaman (route-level code splitting), batasi re-render peta.
  - KP: Lighthouse performance dashboard ≥85 dan aksesibilitas ≥90 pada build produksi.
- [ ] **5.6** Typografi teks UI: gunakan tanda baca bahasa Indonesia yang benar, hindari teks hard-coded campur Inggris kecuali istilah teknis.

### Fase 6 — QA dan Deploy
- [ ] **6.1** Skrip demo walkthrough (di README): urutan klik untuk mendemonstrasikan skenario "Krisis TPA" dan alur setoran warga.
- [ ] **6.2** Jalankan checklist QA: tiap FR-01…FR-09 punya halaman/fitur yang bisa didemokan; tidak ada request jaringan selain tile peta; tidak ada error console.
- [ ] **6.3** Konfigurasi deploy statis (GitHub Pages / Netlify / Vercel) dan tautan demo di README.
- [ ] **6.4** Ambil screenshot tiap halaman (dipakai untuk bagian "Screenshot Mockup" proposal).

---

## 7. Di Luar Lingkup (JANGAN dikerjakan)

- Backend, database, autentikasi nyata, atau API server apa pun.
- Integrasi sungguhan ke LoRaWAN/ChirpStack/ThingsBoard, WhatsApp/Telegram, atau SIPSN.
- Menyimpan data pribadi sungguhan; seluruh nama dan ID nasabah adalah dummy.
- Klaim bahwa angka di UI adalah data resmi DLH atau BPS.

## 8. Item yang Perlu Dikonfirmasi Pemilik Proyek ([PLACEHOLDER])

1. Koordinat sebenarnya TPST Batununggal Indah, TPS3R Saling Asih II, TPS3R Hikmah, dan titik TPA Sarimukti.
2. Nilai kuota ritase harian (proposal hanya menyebut batas ±628 ton/hari pada Januari 2024; konversi ke jumlah ritase belum ada).
3. Jumlah armada dan nomor polisi dummy yang diinginkan.
4. Skema poin dan hadiah (nilai dummy dulu, misalnya poin per kg per kategori).
5. Definisi final "sampah terolah" (selaras SIPSN).
6. Hak akses kader RW dan UPTD TPA Sarimukti.
