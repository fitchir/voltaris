import { useEffect, useState } from "react";
import { api } from "../api";
import "../styles/compare.css";

export default function Compare() {
  const [energyTypes, setEnergyTypes] = useState([]);
  const [energyType, setEnergyType] = useState("");

  const [fromA, setFromA] = useState("");
  const [toA, setToA] = useState("");
  const [fromB, setFromB] = useState("");
  const [toB, setToB] = useState("");

  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api
      .get("/consumptions/energy-types")
      .then((res) => setEnergyTypes(res.data))
      .catch(() => {});
  }, []);

  async function handleCompare(e) {
    e.preventDefault();
    setMsg("");
    setResult(null);

    if (!fromA || !toA || !fromB || !toB) {
      setMsg("Veuillez remplir les 2 périodes (A et B).");
      return;
    }

    const params = new URLSearchParams();
    params.set("fromA", fromA);
    params.set("toA", toA);
    params.set("fromB", fromB);
    params.set("toB", toB);
    if (energyType) params.set("energyType", energyType);

    try {
      const res = await api.get(`/stats/compare?${params.toString()}`);
      setResult(res.data);
    } catch (err) {
      setMsg(err?.response?.data?.error || "Erreur comparaison");
    }
  }

  // Texte + couleur variation sécurisés
  let variationText = "Variation non calculable (période A = 0)";
  let variationClass = "variation-neutral";

  if (result && typeof result.variationPercent === "number") {
    const v = result.variationPercent;
    variationText = `${v.toFixed(2)} %`;

    if (v > 0) variationClass = "variation-up";
    else if (v < 0) variationClass = "variation-down";
    else variationClass = "variation-neutral";
  }

  return (
    <div className="compare-root">
      <div className="compare-card">
        <h2 className="compare-title">Comparer deux périodes</h2>
        <p className="compare-subtitle">
          Analysez l’évolution de votre consommation entre deux périodes A et B, globalement ou par
          type d’énergie.
        </p>

        <form className="compare-form" onSubmit={handleCompare}>
          <div className="form-group">
            <label>Type d’énergie (optionnel)</label>
            <select
              value={energyType}
              onChange={(e) => setEnergyType(e.target.value)}
            >
              <option value="">Toutes</option>
              {energyTypes.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="period-grid">
            <div className="period-card">
              <h3>Période A</h3>
              <div className="form-group">
                <label>Du</label>
                <input
                  type="datetime-local"
                  value={fromA}
                  onChange={(e) => setFromA(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Au</label>
                <input
                  type="datetime-local"
                  value={toA}
                  onChange={(e) => setToA(e.target.value)}
                />
              </div>
            </div>

            <div className="period-card">
              <h3>Période B</h3>
              <div className="form-group">
                <label>Du</label>
                <input
                  type="datetime-local"
                  value={fromB}
                  onChange={(e) => setFromB(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Au</label>
                <input
                  type="datetime-local"
                  value={toB}
                  onChange={(e) => setToB(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary compare-btn">
            Comparer
          </button>

          {msg && <p className="compare-error">{msg}</p>}
        </form>

        {result && (
          <div className="compare-result">
            <div className="result-row">
              <span>Total période A</span>
              <span className="result-value">{result.totalA}</span>
            </div>
            <div className="result-row">
              <span>Total période B</span>
              <span className="result-value">{result.totalB}</span>
            </div>
            <div className={`result-row highlight ${variationClass}`}>
              <span>Variation</span>
              <span className="result-value">{variationText}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
