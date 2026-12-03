import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Clock3,
  Cloud,
  Download,
  Droplets,
  Factory,
  Gauge,
  Leaf,
  MapPin,
  Menu,
  MoreHorizontal,
  PackageCheck,
  Recycle,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import {
  HashRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import {
  DEMO_CRISIS_TRIP_QUOTA,
  DEMO_TRIP_COUNT,
  DEMO_TRIP_QUOTA,
  SIMULATION_INTERVAL_MS,
} from "./config/constants";
import { dataService, useData } from "./services/dataService";
import type {
  AppRole,
  Deposit,
  Facility,
  ScenarioName,
  WasteCategory,
} from "./types";
import "./App.css";

const BalanceChart = lazy(() =>
  import("./components/charts/ChartVisuals").then((module) => ({
    default: module.BalanceChart,
  })),
);
const DonutChart = lazy(() =>
  import("./components/charts/ChartVisuals").then((module) => ({
    default: module.DonutChart,
  })),
);

const roleNames: Record<AppRole, string> = {
  admin_dlh: "Dinas Lingkungan Hidup",
  operator: "Operator TPS3R",
  sopir: "Petugas armada",
  warga: "Warga Bandung",
  publik: "Portal publik",
};

const navByRole: Record<
  AppRole,
  { label: string; to: string; icon: typeof Activity }[]
> = {
  admin_dlh: [
    { label: "Ringkasan", to: "/", icon: Gauge },
    { label: "Fasilitas & sensor", to: "/fasilitas", icon: MapPin },
    { label: "Neraca massa", to: "/neraca", icon: Recycle },
    { label: "Armada", to: "/armada", icon: Truck },
    { label: "Peringatan", to: "/peringatan", icon: Bell },
    { label: "Warga & insentif", to: "/insentif", icon: Users },
    { label: "Catatan aktivitas", to: "/audit", icon: ClipboardList },
    { label: "Skenario demo", to: "/skenario", icon: Sparkles },
  ],
  operator: [
    { label: "Meja operator", to: "/operator", icon: ClipboardList },
    { label: "Setoran masuk", to: "/setoran", icon: PackageCheck },
  ],
  sopir: [{ label: "Tugas angkut", to: "/sopir", icon: Truck }],
  warga: [
    { label: "Beranda saya", to: "/warga", icon: Leaf },
    { label: "Riwayat & hadiah", to: "/riwayat", icon: Wallet },
  ],
  publik: [{ label: "Data terbuka", to: "/publik", icon: Activity }],
};

function App() {
  return (
    <HashRouter>
      <Workspace />
    </HashRouter>
  );
}

function Workspace() {
  const { role, speed, alerts, setRole } = useData((state) => ({
    role: state.role,
    speed: state.speed,
    alerts: state.alerts,
    setRole: state.setRole,
  }));
  const location = useLocation();
  const nav = navByRole[role];
  const openAlertCount = alerts.filter(
    (alert) => alert.status === "open",
  ).length;
  const isAllowed = nav.some((item) => item.to === location.pathname);
  const [mobileMenu, setMobileMenu] = useState(false);

  const fallback = role === "admin_dlh" ? "/" : nav[0].to;
  const pageTitle =
    nav.find((item) => item.to === location.pathname)?.label ??
    "Smart Waste Flow";

  useEffect(() => {
    const timer = window.setInterval(
      () => dataService.tick(),
      SIMULATION_INTERVAL_MS / speed,
    );
    return () => window.clearInterval(timer);
  }, [speed]);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-icon">
            <Recycle size={21} strokeWidth={2.2} />
          </div>
          <div>
            <strong>
              ruang<span>pilah</span>
            </strong>
            <small>SMART WASTE FLOW</small>
          </div>
          <button
            className="icon-button mobile-close"
            aria-label="Tutup menu"
            onClick={() => setMobileMenu(false)}
          >
            <X size={19} />
          </button>
        </div>
        <div className="side-label">RUANG KERJA</div>
        <nav className="side-nav" aria-label="Navigasi utama">
          {nav.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setMobileMenu(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Peringatan" && (
                <i className="nav-count">{openAlertCount}</i>
              )}
            </NavLink>
          ))}
        </nav>
        <label className="mobile-role-switch">
          <span>GANTI PERAN · SIMULASI</span>
          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value as AppRole);
              setMobileMenu(false);
            }}
          >
            {Object.entries(roleNames).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <div className="side-bottom">
          <div className="pilot-card">
            <div className="pilot-mark">
              <MapPin size={16} />
            </div>
            <div>
              <b>Percontohan Bandung</b>
              <span>3 fasilitas · data dummy</span>
            </div>
          </div>
          <div className="sidebar-user">
            <div className="avatar avatar-sage">
              {role === "warga" ? "NA" : role === "sopir" ? "DS" : "SW"}
            </div>
            <div className="user-copy">
              <b>
                {role === "warga"
                  ? "Nadia Aulia"
                  : role === "sopir"
                    ? "Dedi Saputra"
                    : roleNames[role]}
              </b>
              <span>Simulasi peran</span>
            </div>
            <ShieldCheck size={16} className="user-shield" />
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="scrim"
          aria-label="Tutup navigasi"
          onClick={() => setMobileMenu(false)}
        />
      )}
      <main className="main-column">
        <header className="topbar">
          <button
            className="icon-button mobile-menu-button"
            aria-label="Buka menu"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={20} />
          </button>
          <div className="crumb">
            <span>Ruang Pilah</span>
            <span className="crumb-slash">/</span>
            <b>{pageTitle}</b>
          </div>
          <div className="topbar-actions">
            <div className="simulation-pill">
              <span className="live-dot" />
              Mode Simulasi <span className="sim-divider">—</span> data dummy
            </div>
            <label className="role-select-wrap">
              <span className="sr-only">Pilih peran simulasi</span>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as AppRole)}
                aria-label="Pilih peran simulasi"
              >
                {Object.entries(roleNames).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
            <button
              className="icon-button top-notification"
              aria-label="Lihat notifikasi"
            >
              <Bell size={18} />
              <i />
            </button>
          </div>
        </header>
        <div className="demo-notice">
          <span>i</span> Prototipe ini memakai data dummy. Bukan data
          operasional atau resmi DLH Kota Bandung.
        </div>
        <div className="page-wrap">
          {!isAllowed ? (
            <Navigate to={fallback} replace />
          ) : (
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/fasilitas" element={<FacilitiesPage />} />
              <Route path="/neraca" element={<MassBalancePage />} />
              <Route path="/armada" element={<FleetPage />} />
              <Route path="/peringatan" element={<AlertsPage />} />
              <Route path="/insentif" element={<IncentivePage />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/skenario" element={<ScenarioPage />} />
              <Route path="/warga" element={<ResidentPage />} />
              <Route path="/riwayat" element={<HistoryPage />} />
              <Route path="/operator" element={<OperatorPage />} />
              <Route path="/setoran" element={<DepositsPage />} />
              <Route path="/sopir" element={<DriverPage />} />
              <Route path="/publik" element={<PublicPage />} />
              <Route path="*" element={<Navigate to={fallback} replace />} />
            </Routes>
          )}
        </div>
        <footer className="page-footer">
          <span>Ruang Pilah Bandung</span>
          <span>Purwarupa interaktif · data simulasi</span>
          <button onClick={() => window.print()}>
            <Download size={14} /> Cetak halaman
          </button>
        </footer>
      </main>
    </div>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

function DashboardPage() {
  const { facilities, vehicles, alerts, scenario, speed } = useData(
    (state) => ({
      facilities: state.facilities,
      vehicles: state.vehicles,
      alerts: state.alerts,
      scenario: state.scenario,
      speed: state.speed,
    }),
  );
  const { mass } = dataService.getOverview();
  const highBins = facilities.filter((item) => item.fillPct >= 80).length;
  const [period, setPeriod] = useState("Hari ini");

  return (
    <>
      <PageHeading
        eyebrow={`DASHBOARD · ${format(new Date(), "EEEE, d MMMM yyyy", { locale: id }).toLocaleUpperCase("id-ID")}`}
        title="Aliran yang lebih tertata."
        description="Gambaran ringkas fasilitas, pemilahan, dan pergerakan armada dalam satu ruang."
        action={
          <button
            className="button button-outline"
            onClick={() => window.print()}
          >
            <Download size={16} /> Unduh ringkasan
          </button>
        }
      />
      <div className="kpi-grid">
        <MetricCard
          label="Sampah tercatat"
          value={`${mass.generated.toFixed(1)} ton`}
          delta="Periode simulasi"
          icon={Recycle}
          tone="mint"
          change="Dummy"
        />
        <MetricCard
          label="Terkelola"
          value={`${mass.sorted.toFixed(1)} ton`}
          delta="Terpilah & terolah"
          icon={Leaf}
          tone="peach"
          change="Dummy"
        />
        <MetricCard
          label="Perlu diangkut"
          value={`${highBins} titik`}
          delta="Keterisian ≥ 80%"
          icon={Truck}
          tone="lavender"
          change="Perlu cek"
        />
        <MetricCard
          label="Armada bergerak"
          value={`${vehicles.filter((v) => v.status !== "Menunggu").length} dari ${vehicles.length}`}
          delta="Pembaruan simulasi"
          icon={Activity}
          tone="blue"
          change="Aktif"
          up
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel map-panel">
          <div className="panel-head">
            <div>
              <h2>Jaringan fasilitas</h2>
              <p>Lokasi percontohan · posisi simulasi</p>
            </div>
            <Link className="plain-button" to="/fasilitas">
              Lihat semua <ArrowRight size={14} />
            </Link>
          </div>
          <MapIllustration facilities={facilities} />
          <div className="map-legend">
            <span>
              <i className="legend-dot green" />
              Aman
            </span>
            <span>
              <i className="legend-dot amber" />
              Perlu perhatian
            </span>
            <span>
              <i className="legend-dot navy" />
              Armada
            </span>
            <span className="legend-note">Titik lokasi placeholder</span>
          </div>
        </section>
        <section className="panel balance-panel">
          <div className="panel-head">
            <div>
              <h2>Neraca massa</h2>
              <p>Ringkasan data dummy</p>
            </div>
            <select
              aria-label="Periode neraca massa"
              className="small-select"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option>Hari ini</option>
              <option>7 hari</option>
              <option>Bulan ini</option>
            </select>
          </div>
          <div className="balance-total">
            <strong>
              {mass.generated.toFixed(1)} <small>ton</small>
            </strong>
            <span>total tercatat</span>
          </div>
          <div className="balance-chart">
            <Suspense
              fallback={
                <div className="chart-fallback">Memuat visualisasi…</div>
              }
            >
              <BalanceChart data={dataService.getMassChart(period)} compact />
            </Suspense>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot green" />
              Terpilah
            </span>
            <span>
              <i className="legend-dot peach" />
              Residu
            </span>
            <small>Ton · dummy</small>
          </div>
        </section>
      </div>
      <div className="lower-grid">
        <section className="panel facility-panel">
          <div className="panel-head">
            <div>
              <h2>Kondisi titik pantau</h2>
              <p>Ambang perhatian simulasi: 80%</p>
            </div>
            <Link className="plain-button" to="/fasilitas">
              Detail fasilitas <ArrowRight size={14} />
            </Link>
          </div>
          <div className="facility-list">
            {facilities.slice(0, 4).map((facility) => (
              <FacilityRow key={facility.id} facility={facility} />
            ))}
          </div>
        </section>
        <section className="panel alerts-panel">
          <div className="panel-head">
            <div>
              <h2>Perlu ditinjau</h2>
              <p>
                {alerts.filter((a) => a.status === "open").length} catatan
                terbuka
              </p>
            </div>
            <Link className="plain-button" to="/peringatan">
              Semua catatan <ArrowRight size={14} />
            </Link>
          </div>
          <div className="alert-list">
            {alerts.slice(0, 3).map((alert) => (
              <div className="alert-row" key={alert.id}>
                <div className={`alert-symbol ${alert.severity}`}>
                  <Bell size={15} />
                </div>
                <div className="alert-copy">
                  <b>{alert.title}</b>
                  <span>{alert.place}</span>
                </div>
                <time>{alert.time}</time>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="bottom-strip">
        <div className="strip-icon">
          <Activity size={17} />
        </div>
        <div>
          <b>Skenario aktif: {scenario}</b>
          <span>Kecepatan simulasi {speed}× · data berubah otomatis</span>
        </div>
        <Link to="/skenario" className="strip-link">
          Atur simulasi <ArrowRight size={14} />
        </Link>
      </div>
    </>
  );
}

function MetricCard({
  label,
  value,
  delta,
  icon: Icon,
  tone,
  change,
  up,
}: {
  label: string;
  value: string;
  delta: string;
  icon: typeof Activity;
  tone: string;
  change: string;
  up?: boolean;
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon size={18} strokeWidth={1.8} />
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-bottom">
        <span>{delta}</span>
        <span className={`metric-change ${up ? "positive" : ""}`}>
          {up && <ArrowUpRight size={13} />}
          {change}
        </span>
      </div>
    </article>
  );
}

function MapIllustration({ facilities }: { facilities: Facility[] }) {
  return (
    <div
      className="map-illustration"
      aria-label="Ilustrasi peta Bandung dengan titik fasilitas simulasi"
    >
      <div className="map-wash" />
      <svg
        className="map-streets"
        viewBox="0 0 640 310"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M-20 240 C90 190 96 200 160 148 S265 80 350 108 480 190 660 98" />
        <path d="M-10 55 C85 88 143 96 211 74 S350 30 430 84 547 145 660 135" />
        <path d="M45 320 C130 245 125 205 216 185 S370 235 434 203 528 170 607 230" />
        <path d="M166 -20 C192 66 242 120 258 174 S266 253 309 330" />
        <path d="M495 -10 C456 42 423 96 452 142 S516 222 486 330" />
        <path d="M-10 142 C111 128 144 157 204 146 S342 100 387 141 490 260 660 198" />
      </svg>
      <span className="map-water water-one" />
      <span className="map-water water-two" />
      <span className="map-label label-center">KOTA BANDUNG</span>
      <span className="map-label label-north">UTARA</span>
      <span className="map-label label-east">TIMUR</span>
      {facilities.slice(0, 3).map((facility, index) => (
        <div
          className={`map-pin pin-${index}`}
          key={facility.id}
          title={facility.name}
        >
          <span>
            <Recycle size={14} />
          </span>
          <b>{facility.name}</b>
        </div>
      ))}
      <div className="map-vehicle vehicle-one">
        <Truck size={14} />
      </div>
      <div className="map-vehicle vehicle-two">
        <Truck size={14} />
      </div>
      <div className="map-scale">
        <span /> Skala ilustrasi
      </div>
    </div>
  );
}

function FacilityRow({ facility }: { facility: Facility }) {
  const isHigh = facility.fillPct >= 80;
  return (
    <div className="facility-row">
      <div className={`facility-avatar ${isHigh ? "fill-high" : ""}`}>
        <Factory size={16} />
      </div>
      <div className="facility-name">
        <b>{facility.name}</b>
        <span>
          {facility.type} · {facility.kecamatan}
        </span>
      </div>
      <div className="fill-meter">
        <div className="meter-track">
          <span
            className={isHigh ? "meter-high" : ""}
            style={{ width: `${facility.fillPct}%` }}
          />
        </div>
        <b className={isHigh ? "text-amber" : ""}>{facility.fillPct}%</b>
      </div>
      <span
        className={`status-tag ${facility.online ? "status-online" : "status-offline"}`}
      >
        <i />
        {facility.online ? "Terhubung" : "Terputus"}
      </span>
      <button className="icon-button tiny" aria-label={`Opsi ${facility.name}`}>
        <MoreHorizontal size={17} />
      </button>
    </div>
  );
}

function FacilitiesPage() {
  const facilities = useData((state) => state.facilities);
  const [query, setQuery] = useState("");
  const filtered = facilities.filter((f) =>
    `${f.name} ${f.kecamatan}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="PEMANTAUAN"
        title="Titik pantau"
        description="Kondisi keterisian dan konektivitas fasilitas dalam simulasi."
        action={
          <button
            className="button button-soft"
            onClick={() => dataService.tick()}
          >
            <Activity size={16} /> Segarkan simulasi
          </button>
        }
      />
      <div className="stats-row">
        <div className="mini-stat">
          <span>Semua fasilitas</span>
          <b>{facilities.length}</b>
          <i>
            <MapPin size={16} />
          </i>
        </div>
        <div className="mini-stat">
          <span>Ambang ≥ 80%</span>
          <b>{facilities.filter((f) => f.fillPct >= 80).length}</b>
          <i className="amber">
            <Bell size={16} />
          </i>
        </div>
        <div className="mini-stat">
          <span>Sensor terhubung</span>
          <b>
            {facilities.filter((f) => f.online).length}
            <small>/{facilities.length}</small>
          </b>
          <i className="green">
            <Cloud size={16} />
          </i>
        </div>
      </div>
      <section className="panel table-panel">
        {" "}
        <div className="panel-head">
          <div>
            <h2>Daftar fasilitas</h2>
            <p>Lokasi dan telemetri dummy</p>
          </div>
          <label className="search-field">
            <Search size={16} />
            <input
              aria-label="Cari fasilitas"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari fasilitas..."
            />
          </label>
        </div>
        <div className="facility-list table-list">
          {filtered.map((f) => (
            <FacilityRow key={f.id} facility={f} />
          ))}
        </div>
        <p className="footnote">
          * Koordinat dan pembacaan sensor merupakan placeholder, bukan data
          lapangan.
        </p>
      </section>
    </>
  );
}

function MassBalancePage() {
  const { mass } = dataService.getOverview();
  const [group, setGroup] = useState("Per fasilitas");
  const data = dataService.getMassChart("7 hari");
  return (
    <>
      <PageHeading
        eyebrow="PELAPORAN"
        title="Neraca massa"
        description="Perjalanan sampah dari pencatatan sampai residu. Angka berikut sepenuhnya simulasi."
        action={
          <button
            className="button button-outline"
            onClick={() => dataService.downloadCsv()}
          >
            <Download size={16} /> Ekspor CSV
          </button>
        }
      />
      <div className="filter-row">
        <div className="segmented-control">
          {["Per fasilitas", "Per kecamatan"].map((option) => (
            <button
              key={option}
              className={group === option ? "selected" : ""}
              onClick={() => setGroup(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <button
          className="button button-soft"
          onClick={() => dataService.downloadPublicJson()}
        >
          <Download size={15} /> Data agregat JSON
        </button>
      </div>
      <div className="balance-summary-grid">
        <MetricCard
          label="Timbulan tercatat"
          value={`${mass.generated.toFixed(1)} ton`}
          delta="Total input simulasi"
          icon={Recycle}
          tone="mint"
          change="dummy"
        />
        <MetricCard
          label="Terpilah"
          value={`${mass.sorted.toFixed(1)} ton`}
          delta="Organik & anorganik"
          icon={Leaf}
          tone="peach"
          change="dummy"
        />
        <MetricCard
          label="Residu"
          value={`${mass.residual.toFixed(1)} ton`}
          delta="Estimasi sisa"
          icon={PackageCheck}
          tone="lavender"
          change="dummy"
        />
      </div>
      <section className="panel report-panel">
        <div className="panel-head">
          <div>
            <h2>Tren pencatatan</h2>
            <p>Volume harian · ton simulasi</p>
          </div>
          <span className="range-badge">7 hari terakhir</span>
        </div>
        <div className="large-chart">
          <Suspense
            fallback={<div className="chart-fallback">Memuat visualisasi…</div>}
          >
            <BalanceChart data={data} />
          </Suspense>
        </div>
      </section>
      <section className="panel report-table">
        <div className="panel-head">
          <div>
            <h2>Rincian {group.toLowerCase()}</h2>
            <p>Periode berjalan · placeholder</p>
          </div>
          <button className="icon-button" aria-label="Opsi tabel">
            <MoreHorizontal size={18} />
          </button>
        </div>
        <div className="responsive-table">
          <table>
            <thead>
              <tr>
                <th>Fasilitas</th>
                <th>Timbulan</th>
                <th>Terpilah</th>
                <th>Residu estimasi</th>
                <th>Terolah</th>
              </tr>
            </thead>
            <tbody>
              {dataService.getFacilityMass().map((row) => (
                <tr key={row.name}>
                  <td>
                    <b>{row.name}</b>
                    <small>{row.area}</small>
                  </td>
                  <td>{row.generated} ton</td>
                  <td>{row.sorted} ton</td>
                  <td>{row.residual} ton</td>
                  <td>
                    <span className="status-tag status-online">
                      <i />
                      Simulasi
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="definition-note">
          <CircleHelp size={15} />
          <span>
            “Terolah” adalah placeholder visual. Definisi akhir perlu
            diselaraskan dengan DLH dan SIPSN.
          </span>
        </div>
      </section>
    </>
  );
}

function FleetPage() {
  const { vehicles, scenario } = useData((state) => ({
    vehicles: state.vehicles,
    scenario: state.scenario,
  }));
  const quota =
    scenario === "Krisis TPA" ? DEMO_CRISIS_TRIP_QUOTA : DEMO_TRIP_QUOTA;
  const tripsToday = DEMO_TRIP_COUNT;
  const [selected, setSelected] = useState("Semua armada");
  return (
    <>
      <PageHeading
        eyebrow="OPERASI"
        title="Armada bergerak"
        description="Ikhtisar ritase dan status kendaraan pada rute simulasi."
        action={
          <button
            className="button button-outline"
            onClick={() => dataService.downloadCsv("ritase")}
          >
            <Download size={16} /> Ekspor ritase
          </button>
        }
      />
      <div className="fleet-overview">
        <div className="panel fleet-map-card">
          <div className="panel-head">
            <div>
              <h2>Rute percontohan</h2>
              <p>Bandung → Sarimukti · jalur ilustrasi</p>
            </div>
            <span className="status-tag status-online">
              <i />
              Live simulasi
            </span>
          </div>
          <MapIllustration facilities={dataService.getFacilities()} />
          <div className="route-footer">
            <span>
              <i className="route-dot start" />
              Titik kumpul
            </span>
            <span className="route-line" />
            <span>
              <i className="route-dot end" />
              Tujuan placeholder
            </span>
          </div>
        </div>
        <div className="panel quota-card">
          <div className="eyebrow">RITASE HARI INI</div>
          <div className="quota-number">
            {tripsToday} <span>/ {quota}</span>
          </div>
          <div className="quota-track">
            <span
              style={{ width: `${Math.min(100, (tripsToday / quota) * 100)}%` }}
            />
          </div>
          <div className="quota-info">
            <span>
              {Math.round((tripsToday / quota) * 100)}% dari kuota simulasi
            </span>
            <b>Kuota placeholder</b>
          </div>
          <div className="quota-alert">
            <Bell size={16} />
            <span>
              {scenario === "Krisis TPA"
                ? "Kuota demo dipangkas 50%; hanya residu diprioritaskan."
                : "Ritase simulasi melewati ambang perhatian. Evaluasi prioritas angkut."}
            </span>
          </div>
          <button
            className="button button-soft full-button"
            onClick={() => dataService.downloadCsv("ritase")}
          >
            Unduh ringkasan ritase
          </button>
        </div>
      </div>
      <section className="panel table-panel">
        <div className="panel-head">
          <div>
            <h2>Daftar kendaraan</h2>
            <p>Identitas armada dummy</p>
          </div>
          <select
            aria-label="Filter armada"
            className="small-select"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option>Semua armada</option>
            <option>Bergerak</option>
            <option>Menunggu</option>
          </select>
        </div>
        <div className="responsive-table">
          <table>
            <thead>
              <tr>
                <th>Kendaraan</th>
                <th>Status</th>
                <th>Ritase hari ini</th>
                <th>Kecepatan</th>
                <th>Pembaruan</th>
              </tr>
            </thead>
            <tbody>
              {vehicles
                .filter(
                  (v) =>
                    selected === "Semua armada" ||
                    (selected === "Bergerak"
                      ? v.status !== "Menunggu"
                      : v.status === "Menunggu"),
                )
                .map((v) => (
                  <tr key={v.id}>
                    <td>
                      <b>{v.name}</b>
                      <small>{v.plate}</small>
                    </td>
                    <td>
                      <span
                        className={`status-tag ${v.status === "Menunggu" ? "status-idle" : "status-online"}`}
                      >
                        <i />
                        {v.status}
                      </span>
                    </td>
                    <td>{v.trips} ritase</td>
                    <td>{v.speed} km/j</td>
                    <td>Baru saja</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function AlertsPage() {
  const { alerts, ackAlert } = useData((state) => ({
    alerts: state.alerts,
    ackAlert: state.ackAlert,
  }));
  const [filter, setFilter] = useState("Semua");
  const rows = alerts.filter(
    (a) =>
      filter === "Semua" ||
      (filter === "Terbuka" ? a.status === "open" : a.status !== "open"),
  );
  return (
    <>
      <PageHeading
        eyebrow="PEMANTAUAN"
        title="Kotak perhatian"
        description="Catatan otomatis untuk membantu tim menentukan tindak lanjut."
        action={
          <span className="inbox-chip">
            <span className="live-dot" />
            Kotak pesan simulasi
          </span>
        }
      />
      <div className="filter-row">
        <div className="segmented-control">
          {["Semua", "Terbuka", "Ditangani"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={filter === f ? "selected" : ""}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="footnote">
          Tidak ada pesan yang dikirim ke luar aplikasi.
        </span>
      </div>
      <section className="panel alerts-full">
        {rows.map((alert) => (
          <div className="alert-card" key={alert.id}>
            <div className={`alert-symbol ${alert.severity}`}>
              <Bell size={17} />
            </div>
            <div className="alert-main">
              <div className="alert-title-row">
                <b>{alert.title}</b>
                <span
                  className={`alert-state ${alert.status !== "open" ? "handled" : ""}`}
                >
                  {alert.status === "open" ? "Perlu ditinjau" : "Ditangani"}
                </span>
              </div>
              <p>{alert.message}</p>
              <div className="alert-meta">
                <span>
                  <MapPin size={13} />
                  {alert.place}
                </span>
                <span>
                  <Clock3 size={13} />
                  {alert.time}
                </span>
              </div>
            </div>
            {alert.status === "open" && (
              <button
                className="button button-soft"
                onClick={() => ackAlert(alert.id)}
              >
                <Check size={15} /> Tandai ditangani
              </button>
            )}
          </div>
        ))}
      </section>
      <div className="message-preview">
        <div className="message-header">
          <div className="message-logo">
            <Bell size={16} />
          </div>
          <div>
            <b>Notifikasi tim operasi</b>
            <span>Pratinjau lokal · simulasi saja</span>
          </div>
          <span className="message-status">Tidak terkirim</span>
        </div>
        <div className="message-bubble">
          <span>Ruang Pilah · notifikasi sistem</span>
          <p>
            Ada fasilitas yang perlu diperiksa. Buka halaman peringatan untuk
            melihat detail.
          </p>
          <small>Baru saja · simulasi</small>
        </div>
      </div>
    </>
  );
}

function IncentivePage() {
  const { points, setPoints } = useData((state) => ({
    points: state.pointsPerKg,
    setPoints: state.setPointsPerKg,
  }));
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="PROGRAM WARGA"
        title="Poin yang terasa berarti."
        description="Atur skema insentif demo. Perubahan hanya berlaku di browser ini."
      />
      <div className="incentive-layout">
        <section className="panel incentive-form">
          <div className="panel-head">
            <div>
              <h2>Nilai poin per kilogram</h2>
              <p>Nilai awal adalah placeholder, bukan ketetapan program.</p>
            </div>
            <Settings2 size={18} className="muted-icon" />
          </div>
          {(
            [
              ["organik", "Organik", "Dari sisa dapur & kebun"],
              ["anorganik", "Daur ulang", "Plastik, kertas, dan logam"],
              ["residu", "Residu", "Material yang belum terpilah"],
            ] as [WasteCategory, string, string][]
          ).map(([key, name, desc]) => (
            <label className="point-input-row" key={key}>
              <span>
                <b>{name}</b>
                <small>{desc}</small>
              </span>
              <div className="number-input">
                <input
                  aria-label={`Poin ${name} per kg`}
                  type="number"
                  min="0"
                  value={points[key]}
                  onChange={(e) => {
                    setPoints(key, Number(e.target.value));
                    setSaved(false);
                  }}
                />
                <small>poin / kg</small>
              </div>
            </label>
          ))}
          <button
            className="button button-primary"
            onClick={() => {
              dataService.logAction(
                "Ubah aturan insentif",
                "Skema poin diperbarui",
              );
              setSaved(true);
            }}
          >
            <Check size={16} />
            {saved ? "Perubahan tersimpan" : "Simpan aturan"}
          </button>
          {saved && (
            <span className="saved-hint">
              Tersimpan di perangkat ini dan masuk catatan aktivitas.
            </span>
          )}
        </section>
        <aside className="panel reward-panel">
          <div className="reward-art">
            <div className="reward-orbit orbit-a" />
            <div className="reward-orbit orbit-b" />
            <div className="reward-center">
              <Sparkles size={30} />
            </div>
            <span className="reward-leaf leaf-a">✳</span>
            <span className="reward-leaf leaf-b">✿</span>
          </div>
          <div className="eyebrow">IDE HADIAH · PLACEHOLDER</div>
          <h2>
            Apresiasi sederhana,
            <br />
            kebiasaan yang tumbuh.
          </h2>
          <p>
            Contoh katalog hadiah dapat diubah setelah skema program dan mitra
            dikonfirmasi.
          </p>
          <div className="reward-sample">
            <span className="reward-token">
              <Droplets size={16} />
            </span>
            <div>
              <b>Isi ulang kebutuhan harian</b>
              <small>Contoh hadiah · nilai poin belum final</small>
            </div>
            <span className="reward-points">
              250 <small>poin</small>
            </span>
          </div>
        </aside>
      </div>
    </>
  );
}

function AuditPage() {
  const audits = useData((state) => state.auditLog);
  return (
    <>
      <PageHeading
        eyebrow="TATA KELOLA"
        title="Catatan aktivitas"
        description="Riwayat tindakan pada sesi demo ini. Tidak ada autentikasi nyata."
        action={
          <button
            className="button button-outline"
            onClick={() => dataService.downloadCsv("audit")}
          >
            <Download size={16} /> Ekspor
          </button>
        }
      />
      <section className="panel report-table">
        <div className="panel-head">
          <div>
            <h2>Aktivitas terbaru</h2>
            <p>{audits.length} catatan lokal</p>
          </div>
          <span className="status-tag status-idle">
            <i />
            Log demo
          </span>
        </div>
        <div className="responsive-table">
          <table>
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Peran</th>
                <th>Tindakan</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {audits.map((a) => (
                <tr key={a.id}>
                  <td>{a.time}</td>
                  <td>
                    <span className="role-badge">{a.role}</span>
                  </td>
                  <td>
                    <b>{a.action}</b>
                  </td>
                  <td>{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function ScenarioPage() {
  const { scenario, speed, setScenario, setSpeed } = useData((state) => ({
    scenario: state.scenario,
    speed: state.speed,
    setScenario: state.setScenario,
    setSpeed: state.setSpeed,
  }));
  const choices: {
    name: ScenarioName;
    detail: string;
    icon: typeof Activity;
  }[] = [
    {
      name: "Normal",
      detail: "Alur harian berjalan seperti biasa.",
      icon: Activity,
    },
    {
      name: "Krisis TPA",
      detail: "Kuota dummy dipangkas; fokus pada residu.",
      icon: Factory,
    },
    {
      name: "Sensor offline",
      detail: "Sebagian sensor berhenti mengirim pembacaan.",
      icon: Cloud,
    },
    {
      name: "Lonjakan timbulan",
      detail: "Volume masuk naik untuk menguji respons.",
      icon: ArrowUpRight,
    },
    {
      name: "Hari insentif",
      detail: "Setoran warga meningkat pada periode ini.",
      icon: Sparkles,
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="KENDALI DEMO"
        title="Pilih suasana simulasi."
        description="Skenario dan jam demo memengaruhi data di seluruh halaman."
      />
      <div className="scenario-grid">
        {choices.map(({ name, detail, icon: Icon }) => (
          <button
            key={name}
            onClick={() => setScenario(name)}
            className={`scenario-card ${scenario === name ? "scenario-active" : ""}`}
          >
            <div className="scenario-icon">
              <Icon size={18} />
            </div>
            <div>
              <b>{name}</b>
              <span>{detail}</span>
            </div>
            {scenario === name && (
              <span className="scenario-check">
                <Check size={14} />
              </span>
            )}
          </button>
        ))}
      </div>
      <section className="panel clock-panel">
        <div className="clock-copy">
          <div className="clock-icon">
            <Clock3 size={19} />
          </div>
          <div>
            <h2>Kecepatan jam simulasi</h2>
            <p>Waktu di layar bergerak mengikuti pilihan ini.</p>
          </div>
        </div>
        <div className="segmented-control speed-control">
          {[1, 60, 600].map((rate) => (
            <button
              key={rate}
              onClick={() => setSpeed(rate)}
              className={speed === rate ? "selected" : ""}
            >
              {rate}×
            </button>
          ))}
        </div>
      </section>
      <div className="bottom-strip">
        <div className="strip-icon">
          <ShieldCheck size={17} />
        </div>
        <div>
          <b>Kontrol demo, bukan sistem operasional</b>
          <span>
            Semua perubahan tetap berada di browser dan dapat direset kapan
            saja.
          </span>
        </div>
        <button onClick={() => dataService.reset()} className="strip-link">
          Reset data demo <ArrowRight size={14} />
        </button>
      </div>
    </>
  );
}

function ResidentPage() {
  const { points, allDeposits } = useData((state) => ({
    points: state.residentPoints,
    allDeposits: state.deposits,
  }));
  const deposits = allDeposits.filter(
    (deposit) => deposit.nasabahId === "nasabah-01",
  );
  return (
    <>
      <PageHeading
        eyebrow="RUANG WARGA · SIMULASI PERAN"
        title="Sedikit pilah, banyak arti."
        description="Lihat saldo poin dan riwayat setoran demo."
        action={
          <Link className="button button-primary" to="/riwayat">
            <Recycle size={16} /> Riwayat setoran
          </Link>
        }
      />
      <div className="resident-grid">
        <section className="panel resident-card">
          <div className="resident-card-top">
            <div>
              <div className="eyebrow">SALDO POIN SAYA</div>
              <div className="point-balance">
                {points.toLocaleString("id-ID")} <small>poin</small>
              </div>
              <span className="member-tag">
                <Leaf size={13} /> Warga · RW 06
              </span>
            </div>
            <div className="resident-illustration">
              <div className="sun" />
              <div className="hill hill-back" />
              <div className="hill hill-front" />
              <span>
                <Recycle size={24} />
              </span>
            </div>
          </div>
          <div className="resident-card-footer">
            <span>
              <Sparkles size={14} /> Poin bertambah setelah setoran diverifikasi
              petugas.
            </span>
            <Link to="/riwayat">
              Lihat riwayat <ArrowRight size={14} />
            </Link>
          </div>
        </section>
        <section className="panel qr-panel">
          <div className="panel-head">
            <div>
              <h2>ID pilah saya</h2>
              <p>Pindai saat menyerahkan material</p>
            </div>
            <span className="member-tag">DEMO</span>
          </div>
          <div className="qr-container">
            <QRCodeSVG
              value="RUANG-PILAH-NASABAH-01-DEMO"
              size={142}
              bgColor="#ffffff"
              fgColor="#233b32"
              level="M"
            />
          </div>
          <div className="qr-id">RP-BDG-0001</div>
          <span className="footnote">
            QR dummy · bukan identitas warga nyata
          </span>
        </section>
      </div>
      <section className="panel recent-deposits">
        <div className="panel-head">
          <div>
            <h2>Setoran terakhir</h2>
            <p>Aktivitas pada sesi simulasi</p>
          </div>
          <Link className="plain-button" to="/riwayat">
            Riwayat lengkap <ArrowRight size={14} />
          </Link>
        </div>
        {deposits.length ? (
          deposits
            .slice(0, 3)
            .map((deposit) => <DepositRow key={deposit.id} deposit={deposit} />)
        ) : (
          <div className="empty-state">
            <Recycle size={20} />
            <b>Belum ada setoran</b>
            <span>Setoran demo akan muncul di sini.</span>
          </div>
        )}
      </section>
    </>
  );
}

function HistoryPage() {
  const { points, allDeposits } = useData((state) => ({
    points: state.residentPoints,
    allDeposits: state.deposits,
  }));
  const deposits = allDeposits.filter(
    (deposit) => deposit.nasabahId === "nasabah-01",
  );
  const [claimed, setClaimed] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="RUANG WARGA"
        title="Riwayat & apresiasi"
        description="Pantau setoran, status verifikasi, dan contoh hadiah."
      />
      <div className="history-top">
        <div className="history-balance">
          <div className="wallet-icon">
            <Wallet size={19} />
          </div>
          <span>Saldo tersedia</span>
          <b>
            {points.toLocaleString("id-ID")} <small>poin</small>
          </b>
          <span className="history-caption">
            Poin dari setoran terverifikasi
          </span>
        </div>
        <div className="history-stats">
          <div>
            <span>Setoran tercatat</span>
            <b>{deposits.length}</b>
          </div>
          <div>
            <span>Menunggu verifikasi</span>
            <b>{deposits.filter((d) => d.status === "pending").length}</b>
          </div>
        </div>
      </div>
      <section className="panel recent-deposits">
        <div className="panel-head">
          <div>
            <h2>Riwayat setoran</h2>
            <p>Status poin mengikuti verifikasi petugas</p>
          </div>
        </div>
        {deposits.length ? (
          deposits.map((deposit) => (
            <DepositRow key={deposit.id} deposit={deposit} />
          ))
        ) : (
          <div className="empty-state">
            <Recycle size={20} />
            <b>Belum ada riwayat</b>
            <span>Mulai dari satu setoran kecil.</span>
          </div>
        )}
      </section>
      <section className="panel rewards-list">
        <div className="panel-head">
          <div>
            <h2>Apresiasi komunitas</h2>
            <p>Contoh penukaran, belum menjadi program resmi</p>
          </div>
          <span className="member-tag">PLACEHOLDER</span>
        </div>
        <div className="reward-item">
          <div className="reward-token">
            <Droplets size={18} />
          </div>
          <div>
            <b>Isi ulang kebutuhan harian</b>
            <small>Contoh hadiah ramah lingkungan</small>
          </div>
          <div className="reward-cost">
            250 <small>poin</small>
          </div>
          <button
            className="button button-soft"
            disabled={points < 250 || claimed}
            onClick={() => {
              const result = dataService.redeemPoints(250);
              setClaimed(result);
            }}
          >
            {claimed ? "Ditukar" : "Tukar poin"}
          </button>
        </div>
        <p className="footnote">
          Penukaran pada prototipe ini hanya mengubah saldo dummy di perangkat.
        </p>
      </section>
    </>
  );
}

function DepositRow({ deposit }: { deposit: Deposit }) {
  const statusLabels = {
    pending: "Menunggu verifikasi",
    verified: "Terverifikasi",
    rejected: "Ditolak",
  };
  const categoryLabels = {
    organik: "Organik",
    anorganik: "Daur ulang",
    residu: "Residu",
  };
  return (
    <div className="deposit-row">
      <div className="deposit-category">
        <span className={`category-dot ${deposit.category}`} />
        <div>
          <b>{categoryLabels[deposit.category]}</b>
          <small>
            {deposit.facilityName} · {deposit.time}
          </small>
        </div>
      </div>
      <b className="deposit-weight">{deposit.kg.toFixed(1)} kg</b>
      <span className={`deposit-status ${deposit.status}`}>
        {statusLabels[deposit.status]}
      </span>
      <span className="deposit-points">
        {deposit.status === "verified" ? `+${deposit.points} poin` : "—"}
      </span>
    </div>
  );
}

function OperatorPage() {
  const { deposits, step, setStep, qrCode, setQrCode } = useData((state) => ({
    deposits: state.deposits,
    step: state.depositStep,
    setStep: state.setDepositStep,
    qrCode: state.qrCode,
    setQrCode: state.setQrCode,
  }));
  const [category, setCategory] = useState<WasteCategory>("organik");
  const [kg, setKg] = useState("2.5");
  const [scanError, setScanError] = useState(false);
  const [weightError, setWeightError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const pending = deposits.filter((d) => d.status === "pending");
  const confirmDeposit = () => {
    const weight = Number(kg);
    if (!Number.isFinite(weight) || weight <= 0) {
      setWeightError("Berat harus lebih dari nol.");
      return;
    }
    const result = dataService.recordDeposit({ qrCode, category, kg: weight });
    if (result) {
      setSuccessMessage("Setoran tercatat dan menunggu verifikasi petugas.");
      setStep(0);
    }
  };
  return (
    <>
      <PageHeading
        eyebrow="MEJA OPERATOR · MODE SIMULASI"
        title="Catat setoran warga."
        description="Tiga langkah singkat, lalu setoran menunggu verifikasi petugas."
      />
      <div className="operator-grid">
        <section className="panel deposit-flow">
          {successMessage && (
            <div className="deposit-success" role="status">
              <Check size={15} />
              {successMessage}
            </div>
          )}
          <div className="flow-progress">
            {["Pindai ID", "Input material", "Konfirmasi"].map(
              (stepName, index) => (
                <div
                  className={`flow-step ${step >= index ? "done" : ""}`}
                  key={stepName}
                >
                  <span>{step > index ? <Check size={13} /> : index + 1}</span>
                  <b>{stepName}</b>
                  {index < 2 && <i />}
                </div>
              ),
            )}
          </div>
          {step === 0 && (
            <div className="flow-body">
              <div className="flow-illustration">
                <div>
                  <QRCodeSVG
                    value="SCAN-SIMULATION"
                    size={66}
                    bgColor="transparent"
                    fgColor="#77927c"
                    level="L"
                  />
                </div>
                <span>
                  <Search size={18} />
                </span>
              </div>
              <h2>Pindai kartu warga</h2>
              <p>Gunakan kode demo atau masukkan ID nasabah.</p>
              <label className="input-label">
                ID warga
                <input
                  value={qrCode}
                  onChange={(e) => {
                    setQrCode(e.target.value);
                    setScanError(false);
                  }}
                  placeholder="Contoh: RP-BDG-0001"
                />
              </label>
              {scanError && (
                <span className="field-error" role="alert">
                  Kode demo tidak dikenali. Gunakan RP-BDG-0001.
                </span>
              )}
              <button
                className="button button-primary full-button"
                onClick={() => {
                  setSuccessMessage("");
                  if (["RP-BDG-0001", "nasabah-01"].includes(qrCode.trim()))
                    setStep(1);
                  else setScanError(true);
                }}
              >
                Pindai (simulasi) <ArrowRight size={16} />
              </button>
            </div>
          )}
          {step === 1 && (
            <div className="flow-body">
              <div className="flow-mini-icon">
                <Recycle size={21} />
              </div>
              <h2>Berat material</h2>
              <p>Masukkan kategori dan berat dari timbangan demo.</p>
              <label className="input-label">
                Kategori material
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as WasteCategory)}
                >
                  <option value="organik">Organik</option>
                  <option value="anorganik">Daur ulang (anorganik)</option>
                  <option value="residu">Residu</option>
                </select>
              </label>
              <label className="input-label">
                Berat (kg)
                <div className="weight-input">
                  <input
                    type="number"
                    value={kg}
                    min="0.1"
                    step="0.1"
                    onChange={(e) => {
                      setKg(e.target.value);
                      setWeightError("");
                    }}
                  />
                  <span>kg</span>
                </div>
              </label>
              {weightError && (
                <span className="field-error" role="alert">
                  {weightError}
                </span>
              )}
              <div className="flow-actions">
                <button
                  className="button button-outline"
                  onClick={() => setStep(0)}
                >
                  Kembali
                </button>
                <button
                  className="button button-primary"
                  onClick={() => {
                    if (Number.isFinite(Number(kg)) && Number(kg) > 0)
                      setStep(2);
                    else setWeightError("Berat harus lebih dari nol.");
                  }}
                >
                  Lanjutkan <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="flow-body">
              <div className="flow-mini-icon success">
                <Check size={21} />
              </div>
              <h2>Setoran siap dicatat</h2>
              <p>
                {Number(kg).toFixed(1)} kg ·{" "}
                {category === "organik"
                  ? "Organik"
                  : category === "anorganik"
                    ? "Daur ulang"
                    : "Residu"}
              </p>
              <div className="pending-note">
                <Clock3 size={15} /> Poin akan masuk setelah verifikasi petugas.
              </div>
              <div className="flow-actions">
                <button
                  className="button button-outline"
                  onClick={() => setStep(1)}
                >
                  Kembali
                </button>
                <button
                  className="button button-primary"
                  onClick={confirmDeposit}
                >
                  Konfirmasi setoran <Check size={15} />
                </button>
              </div>
            </div>
          )}
          {step === 1 && (
            <button className="flow-back-link" onClick={() => setStep(0)}>
              Batalkan pencatatan
            </button>
          )}
        </section>
        <section className="panel pending-panel">
          <div className="panel-head">
            <div>
              <h2>Menunggu verifikasi</h2>
              <p>{pending.length} setoran belum selesai</p>
            </div>
            <span className="pending-count">{pending.length}</span>
          </div>
          {pending.length ? (
            pending.map((deposit) => (
              <div className="pending-deposit" key={deposit.id}>
                <div className="avatar avatar-peach">NA</div>
                <div>
                  <b>Nasabah RP-BDG-0001</b>
                  <span>
                    {deposit.kg} kg · {deposit.category} · baru saja
                  </span>
                </div>
                <button
                  className="button button-soft verify-button"
                  onClick={() => dataService.verifyDeposit(deposit.id)}
                >
                  Verifikasi <Check size={14} />
                </button>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <ClipboardList size={20} />
              <b>Semua setoran sudah ditinjau</b>
              <span>Setoran baru akan tampil di sini.</span>
            </div>
          )}
          <div className="verify-note">
            <ShieldCheck size={15} /> Verifikasi mencatat poin ke akun warga dan
            masuk ke log demo.
          </div>
        </section>
      </div>
    </>
  );
}

function DepositsPage() {
  const { deposits } = useData((state) => ({ deposits: state.deposits }));
  return (
    <>
      <PageHeading
        eyebrow="OPERATOR"
        title="Setoran warga"
        description="Daftar setoran demo untuk pemeriksaan dan verifikasi."
      />
      <section className="panel recent-deposits">
        <div className="panel-head">
          <div>
            <h2>Seluruh setoran</h2>
            <p>{deposits.length} catatan · status lokal</p>
          </div>
          <Link to="/operator" className="button button-primary">
            Catat setoran <ArrowRight size={15} />
          </Link>
        </div>
        {deposits.length ? (
          deposits.map((deposit) => (
            <div key={deposit.id} className="deposit-row">
              <div className="deposit-category">
                <span className={`category-dot ${deposit.category}`} />
                <div>
                  <b>Nasabah RP-BDG-0001 · {deposit.category}</b>
                  <small>
                    {deposit.facilityName} · {deposit.time}
                  </small>
                </div>
              </div>
              <b className="deposit-weight">{deposit.kg.toFixed(1)} kg</b>
              <span className={`deposit-status ${deposit.status}`}>
                {deposit.status === "pending"
                  ? "Menunggu verifikasi"
                  : deposit.status === "verified"
                    ? "Terverifikasi"
                    : "Ditolak"}
              </span>
              {deposit.status === "pending" ? (
                <button
                  className="button button-soft verify-button"
                  onClick={() => dataService.verifyDeposit(deposit.id)}
                >
                  Verifikasi
                </button>
              ) : (
                <span className="deposit-points">
                  {deposit.status === "verified"
                    ? `${deposit.points} poin`
                    : "—"}
                </span>
              )}
            </div>
          ))
        ) : (
          <div className="empty-state">
            <PackageCheck size={20} />
            <b>Belum ada setoran</b>
            <span>Gunakan alur catat setoran untuk membuat data demo.</span>
          </div>
        )}
      </section>
    </>
  );
}

function DriverPage() {
  const { facilities, vehicles } = useData((state) => ({
    facilities: state.facilities,
    vehicles: state.vehicles,
  }));
  const prioritized = [...facilities].sort((a, b) => b.fillPct - a.fillPct);
  return (
    <>
      <PageHeading
        eyebrow="RUANG SOPIR · SIMULASI PERAN"
        title="Rute hari ini."
        description="Titik dengan keterisian tertinggi ditampilkan lebih dulu."
        action={
          <span className="status-tag status-online">
            <i />
            Rute simulasi
          </span>
        }
      />
      <div className="driver-summary">
        <div className="driver-greeting">
          <div className="avatar avatar-sage">DS</div>
          <div>
            <span>Selamat bertugas,</span>
            <b>Dedi Saputra</b>
            <small>Kendaraan dummy · D 1234 SW</small>
          </div>
        </div>
        <div className="driver-trip">
          <span>Ritase hari ini</span>
          <b>
            3 <small>/ 4</small>
          </b>
          <div className="quota-track">
            <span style={{ width: "75%" }} />
          </div>
        </div>
      </div>
      <section className="panel route-list-panel">
        <div className="panel-head">
          <div>
            <h2>Prioritas pengangkutan</h2>
            <p>Diurutkan dari keterisian tertinggi · data dummy</p>
          </div>
          <span className="range-badge">3 titik</span>
        </div>
        {prioritized.map((facility, index) => (
          <div className="route-stop" key={facility.id}>
            <div
              className={`route-number ${facility.fillPct >= 80 ? "urgent" : ""}`}
            >
              {index + 1}
            </div>
            <div className="route-stop-copy">
              <b>{facility.name}</b>
              <span>
                {facility.type} · {facility.kecamatan}
              </span>
              <div className="route-fill">
                <div className="meter-track">
                  <span
                    style={{ width: `${facility.fillPct}%` }}
                    className={facility.fillPct >= 80 ? "meter-high" : ""}
                  />
                </div>
                <small>{facility.fillPct}% terisi</small>
              </div>
            </div>
            <span
              className={`status-tag ${facility.fillPct >= 80 ? "status-warning" : "status-online"}`}
            >
              <i />
              {facility.fillPct >= 80 ? "Prioritas" : "Terpantau"}
            </span>
            <button
              className="button button-outline"
              onClick={() => dataService.ackFacility(facility.id)}
            >
              <Check size={14} /> {facility.acknowledged ? "Selesai" : "Tiba"}
            </button>
          </div>
        ))}
      </section>
      <div className="driver-callout">
        <Truck size={18} />
        <div>
          <b>{vehicles[0]?.status ?? "Kendaraan tersedia"}</b>
          <span>
            Kecepatan lokasi diperbarui dalam simulasi. Batas ritase masih
            placeholder.
          </span>
        </div>
        <ArrowDownRight size={17} />
      </div>
    </>
  );
}

function PublicPage() {
  const { mass } = dataService.getOverview();
  const data = [
    { name: "Terpilah", value: mass.sorted, color: "#91b59d" },
    { name: "Residu estimasi", value: mass.residual, color: "#e9b69a" },
  ];
  return (
    <>
      <PageHeading
        eyebrow="RUANG PUBLIK · DATA AGREGAT"
        title="Bandung bergerak bersama."
        description="Cuplikan agregat anonim dari purwarupa. Seluruh angka hanya untuk demonstrasi."
        action={
          <button
            className="button button-outline"
            onClick={() => dataService.downloadPublicJson()}
          >
            <Download size={16} /> Unduh data
          </button>
        }
      />
      <div className="public-hero">
        <div>
          <div className="eyebrow">PILAH HARI INI · SIMULASI</div>
          <h2>
            Perubahan besar
            <br />
            dimulai dari yang dekat.
          </h2>
          <p>
            Setiap pemilahan membantu kita melihat aliran material dengan lebih
            jernih.
          </p>
          <Link className="button button-primary" to="/publik">
            Jelajahi data agregat <ArrowRight size={15} />
          </Link>
        </div>
        <div className="public-art">
          <div className="public-sun" />
          <div className="public-plant plant-one">♣</div>
          <div className="public-plant plant-two">♣</div>
          <div className="public-bin">
            <Recycle size={32} />
          </div>
          <span>DATA DUMMY</span>
        </div>
      </div>
      <div className="public-stats">
        <div>
          <span>Total dicatat</span>
          <b>
            {mass.generated.toFixed(1)} <small>ton</small>
          </b>
          <i>
            <Recycle size={17} />
          </i>
        </div>
        <div>
          <span>Material terpilah</span>
          <b>
            {mass.sorted.toFixed(1)} <small>ton</small>
          </b>
          <i>
            <Leaf size={17} />
          </i>
        </div>
        <div>
          <span>Fasilitas demo</span>
          <b>
            {dataService.getFacilities().length} <small>titik</small>
          </b>
          <i>
            <MapPin size={17} />
          </i>
        </div>
      </div>
      <section className="panel public-chart-panel">
        <div className="panel-head">
          <div>
            <h2>Gambaran material</h2>
            <p>Agregat anonim · angka simulasi</p>
          </div>
          <span className="member-tag">TANPA DATA PRIBADI</span>
        </div>
        <div className="donut-wrap">
          <div className="donut">
            <Suspense fallback={<div className="chart-fallback">…</div>}>
              <DonutChart data={data} />
              <div className="donut-center">
                <Recycle size={20} />
                <b>{mass.generated.toFixed(1)}</b>
                <span>ton dummy</span>
              </div>
            </Suspense>
          </div>
          <div className="donut-legend">
            {data.map((item) => (
              <div key={item.name}>
                <i style={{ background: item.color }} />
                <span>{item.name}</span>
                <b>{item.value.toFixed(1)} ton</b>
              </div>
            ))}
          </div>
        </div>
      </section>
      <p className="privacy-note">
        <ShieldCheck size={15} /> Halaman ini hanya menampilkan data agregat.
        Tidak ada nama, QR, atau riwayat warga yang dibagikan.
      </p>
    </>
  );
}

export default App;
