import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import "../styles/dashboard.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [energyTypes, setEnergyTypes] = useState([]);
  const [energyType, setEnergyType] = useState("");
  const [groupBy, setGroupBy] = useState("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");

  async function loadTypes() {
    const res = await api.get("/consumptions/energy-types");
    setEnergyTypes(res.data);
  }

  async function loadData() {
    setMsg("");
    const params = new URLSearchParams();

    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (energyType) params.set("energyType", energyType);

    params.set("groupBy", groupBy);

    try {
      const res = await api.get(`/consumptions?${params.toString()}`);
      setData(res.data);
    } catch (err) {
      setMsg(err?.response?.data?.error || "Erreur chargement");
    }
  }

  useEffect(() => {
    loadTypes();
    loadData();
  }, []);

  /* ------------------------------------------------------------
     CHART DATA
  ------------------------------------------------------------- */
  const chartData = useMemo(() => {
    if (!data?.rows) return null;

    const toLabel = (iso) => {
      const d = new Date(iso);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");

      if (groupBy === "day") return `${y}-${m}-${day}`;
      if (groupBy === "month") return `${y}-${m}`;

      // Semaine ISO simplifiée
      const tmp = new Date(Date.UTC(y, d.getMonth(), d.getDate()));
      const dow = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dow);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
      return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
    };

    const rows = data.rows.map((r) => ({
      ...r,
      _label: toLabel(r.dateTime),
      _type: (r.energyType?.name || "").toUpperCase(),
      _qty: Number(r.quantity) || 0,
    }));

    const labelsSet = new Set(rows.map((r) => r._label));
    const labels = Array.from(labelsSet).sort();
    const indexMap = new Map(labels.map((l, i) => [l, i]));

    const series = {
      ELECTRICITE: Array(labels.length).fill(0),
      GAZ: Array(labels.length).fill(0),
      EAU: Array(labels.length).fill(0),
    };

    for (const r of rows) {
      const i = indexMap.get(r._label);
      if (i === undefined) continue;

      if (r._type.includes("ELECT")) series.ELECTRICITE[i] += r._qty;
      else if (r._type.includes("GAZ")) series.GAZ[i] += r._qty;
      else if (r._type.includes("EAU")) series.EAU[i] += r._qty;
    }

    return {
      labels,
      datasets: [
        {
          label: "Électricité",
          data: series.ELECTRICITE,
          borderColor: "#2E7D32",
          backgroundColor: "rgba(46,125,50,0.18)",
          tension: 0.25,
          fill: true,
        },
        {
          label: "Gaz",
          data: series.GAZ,
          borderColor: "#F97316",
          backgroundColor: "rgba(249,115,22,0.18)",
          tension: 0.25,
          fill: true,
        },
        {
          label: "Eau",
          data: series.EAU,
          borderColor: "#1976D2",
          backgroundColor: "rgba(25,118,210,0.18)",
          tension: 0.25,
          fill: true,
        },
      ],
    };
  }, [data, groupBy]);

  /* ------------------------------------------------------------
     CHART OPTIONS
  ------------------------------------------------------------- */
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
    },
    scales: {
      x: { grid: { color: "#eee" } },
      y: { grid: { color: "#eee" } },
    },
  };

  /* ------------------------------------------------------------
     TABLE SEARCH
  ------------------------------------------------------------- */
  const filteredRows = useMemo(() => {
    if (!data?.rows) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.rows;

    return data.rows.filter((r) => {
      const date = new Date(r.dateTime).toLocaleString().toLowerCase();
      const type = (r.energyType?.name || "").toLowerCase();
      const note = (r.note || "").toLowerCase();
      return date.includes(q) || type.includes(q) || note.includes(q);
    });
  }, [data, search]);

  const typeClass = (name) => {
    if (!name) return "elec";
    const n = name.toLowerCase();
    if (n.includes("gaz")) return "gaz";
    if (n.includes("eau")) return "eau";
    return "elec";
  };

  /* ------------------------------------------------------------
     RETURN — UI
  ------------------------------------------------------------- */

  return (
    <div className="dashboard-root">

      {/* FILTER BAR */}
      <div className="filter-bar">
        <div className="filter-group">
          <span className="filter-label">Date début</span>
          <input className="filter-input" type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>

        <div className="filter-group">
          <span className="filter-label">Date fin</span>
          <input className="filter-input" type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>

        <div className="filter-group">
          <span className="filter-label">Type d'énergie</span>
          <select className="filter-select" value={energyType} onChange={(e) => setEnergyType(e.target.value)}>
            <option value="">Tous</option>
            {energyTypes.map((t) => (
              <option key={t.id} value={t.name}>{t.name}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <span className="filter-label">Regroupement</span>
          <select className="filter-select" value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
            <option value="day">Par jour</option>
            <option value="week">Par semaine</option>
            <option value="month">Par mois</option>
          </select>
        </div>

        <div className="filter-spacer" />
        <button className="btn-apply" onClick={loadData}>Appliquer</button>
      </div>

      {/* MAIN */}
      <div className="dashboard-main">
        {msg && <div className="text-danger">{msg}</div>}

        {/* STATS */}
        <section>
          <div className="section-label">Indicateurs clés</div>
          <div className="stats-grid">
            <div className="stat-card elec">
              <div className="stat-icon">⚡</div>
              <div className="stat-value">{data ? Number(data.total).toFixed(2) : "—"}</div>
              <div className="stat-sub">Consommation totale</div>
            </div>

            <div className="stat-card gaz">
              <div className="stat-icon">€</div>
              <div className="stat-value">{data ? Number(data.totalCost).toFixed(2) : "—"}</div>
              <div className="stat-sub">Coût total</div>
            </div>

            <div className="stat-card warn">
              <div className="stat-icon">📈</div>
              <div className="stat-value">{data ? data.rows.length : "—"}</div>
              <div className="stat-sub">Relevés</div>
            </div>

            <div className="stat-card eau">
              <div className="stat-icon">🧾</div>
              <div className="stat-value">{data ? data.aggregated.length : "—"}</div>
              <div className="stat-sub">Points agrégés</div>
            </div>
          </div>
        </section>

        {/* CHART */}
        <section>
          <div className="section-label">Évolution de la consommation</div>

          <div className="chart-card">
            <div className="chart-header">
              <div className="chart-title">Courbe agrégée</div>
            </div>

            <div className="chart-wrap">
              {chartData && chartData.labels.length > 0 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div className="text-muted">Aucune donnée à afficher.</div>
              )}
            </div>
          </div>
        </section>

        {/* TABLE */}
        <section>
          <div className="section-label">Détail des relevés</div>

          <div className="table-card">
            <div className="table-head-bar">
              <div>
                <div className="table-title">Consommations</div>
                <div className="table-count">{filteredRows.length} entrées</div>
              </div>

              <div className="table-search">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher…"
                />
              </div>
            </div>

            <table className="dash-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Quantité</th>
                  <th>Unité</th>
                  <th>Coût</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((r) => (
                  <tr key={r.id}>
                    <td>{new Date(r.dateTime).toLocaleString()}</td>
                    <td>
                      <span className={`type-badge ${typeClass(r.energyType?.name)}`}>
                        <span className="type-dot" />
                        {r.energyType?.name}
                      </span>
                    </td>
                    <td>{Number(r.quantity).toFixed(2)}</td>
                    <td className="text-muted">{r.unit}</td>
                    <td>{r.cost ? Number(r.cost).toFixed(2) : "—"}</td>
                    <td>{r.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        </section>

      </div>
    </div>
  );
}
