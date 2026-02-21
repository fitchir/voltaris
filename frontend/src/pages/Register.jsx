import { useState } from "react";
import { api } from "../api";
import { useNavigate, Link } from "react-router-dom";
import "../styles/register.css";

export default function Register() {
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
  });

  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  // Calcul des règles de mot de passe
  const pwd = form.password;
  const pwdRules = {
    length: pwd.length >= 12,
    upperLower: /[A-Z]/.test(pwd) && /[a-z]/.test(pwd),
    number: /[0-9]/.test(pwd),
    special: /[^A-Za-z0-9]/.test(pwd),
  };
  const pwdScore = Object.values(pwdRules).filter(Boolean).length;
  const isPasswordValid = pwdScore === 4;

  let pwdStrengthLabel = "";
  if (!pwd) pwdStrengthLabel = "";
  else if (pwdScore <= 1) pwdStrengthLabel = "faible";
  else if (pwdScore === 2 || pwdScore === 3) pwdStrengthLabel = "moyen";
  else if (pwdScore === 4) pwdStrengthLabel = "fort";

  const isFormValid =
    form.firstname &&
    form.lastname &&
    form.email &&
    isPasswordValid;

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");

    if (!isFormValid) {
      setMsg("Veuillez compléter tous les champs et choisir un mot de passe plus fort.");
      return;
    }

    try {
      await api.post("/auth/register", {
        firstname: form.firstname,
        lastname: form.lastname,
        email: form.email,
        password: form.password,
      });

      setMsg("Compte créé avec succès !");
      setTimeout(() => nav("/login"), 900);
    } catch (err) {
      setMsg(err?.response?.data?.error || "Erreur d'inscription");
    }
  }

  return (
    <div className="register-root">
      <div className="register-card">
        <h2 className="register-title">Créer un compte</h2>

        <form onSubmit={handleSubmit} className="register-form">
          {/* Prénom */}
          <div className="form-group">
            <label>Prénom</label>
            <input
              type="text"
              value={form.firstname}
              onChange={(e) => setForm({ ...form, firstname: e.target.value })}
              required
            />
          </div>

          {/* Nom */}
          <div className="form-group">
            <label>Nom</label>
            <input
              type="text"
              value={form.lastname}
              onChange={(e) => setForm({ ...form, lastname: e.target.value })}
              required
            />
          </div>

          {/* Email */}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          {/* Mot de passe */}
          <div className="form-group">
            <label>Mot de passe</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              required
            />

            {pwd && (
              <p className={`pwd-strength ${pwdStrengthLabel}`}>
                Sécurité : {pwdStrengthLabel}
              </p>
            )}

            <ul className="pwd-rules">
              <li className={pwdRules.length ? "ok" : ""}>
                • Au moins 12 caractères
              </li>
              <li className={pwdRules.upperLower ? "ok" : ""}>
                • Majuscules et minuscules
              </li>
              <li className={pwdRules.number ? "ok" : ""}>
                • Au moins un chiffre
              </li>
              <li className={pwdRules.special ? "ok" : ""}>
                • Au moins un caractère spécial (! @ # …)
              </li>
            </ul>
          </div>

          <button
            className="btn-primary full"
            type="submit"
            disabled={!isFormValid}
          >
            S’inscrire
          </button>
        </form>

        {msg && <p className="register-msg">{msg}</p>}

        <p className="register-footer">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
