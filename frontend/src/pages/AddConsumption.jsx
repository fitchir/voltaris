import { useEffect, useState } from "react";
import { api } from "../api";
import { useNavigate } from "react-router-dom";
import "../styles/add.css";

export default function AddConsumption() {
  const [energyTypes, setEnergyTypes] = useState([]);
  const [form, setForm] = useState({
    dateTime: "",
    energyType: "",
    quantity: "",
    unit: "",
    cost: "",
    note: "",
  });

  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    api.get("/consumptions/energy-types")
      .then(res => setEnergyTypes(res.data));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");

    try {
      await api.post("/consumptions", {
        ...form,
        quantity: Number(form.quantity),
        cost: form.cost ? Number(form.cost) : undefined,
      });

      nav("/");
    } catch (err) {
      setMsg(err?.response?.data?.error || "Erreur");
    }
  }

  return (
    <div className="add-root">
      <div className="form-card">
        <h2 className="form-title">Ajouter une consommation</h2>

        <form onSubmit={handleSubmit} className="add-form">

          <div className="form-group">
            <label>Date & heure</label>
            <input
              type="datetime-local"
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Type d'énergie</label>
            <select
              value={form.energyType}
              onChange={(e) => setForm({ ...form, energyType: e.target.value })}
            >
              <option value="">Choisir énergie</option>
              {energyTypes.map((t) => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Quantité</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Unité</label>
            <input
              placeholder="kWh, m³, litres…"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Coût (€)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={form.cost}
              onChange={(e) => setForm({ ...form, cost: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Note</label>
            <input
              placeholder="Facultatif"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>

          <button className="btn-primary full" type="submit">
            Ajouter
          </button>
        </form>

        {msg && <p className="form-error">{msg}</p>}
      </div>
    </div>
  );
}
