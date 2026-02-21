// src/pages/ImportCsv.jsx
import { useState } from "react";
import { api } from "../api";
import "../styles/import.css";

export default function ImportCsv() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");
    setResult(null);

    if (!file) {
      setMsg("Veuillez sélectionner un fichier CSV");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/consumptions/import-csv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
    } catch (err) {
      setMsg(err?.response?.data?.error || "Erreur import CSV");
    }
  }

  return (
    <div className="import-root">
      <div className="import-card">
        <h2 className="import-title">Import CSV</h2>
        <p className="import-sub">
          Importez plusieurs consommations en une seule fois à partir d’un fichier CSV.
        </p>

        <form onSubmit={handleSubmit} className="import-form">
          <div className="form-group">
            <label>Fichier CSV</label>
            <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files[0])} />
          </div>

          <button className="btn-primary" type="submit">Importer</button>
        </form>

        {msg && <p className="import-error">{msg}</p>}

        {result && (
          <div className="result-card">
            <p><b>Insérés :</b> {result.inserted}</p>
            <p><b>Rejetés :</b> {result.rejected}</p>

            {result.errors?.length > 0 && (
              <>
                <h4 className="import-errors-title">Détails des erreurs</h4>
                <ul className="import-error-list">
                  {result.errors.map((e, i) => (
                    <li key={i}>Ligne {e.line} : {e.error}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
