import { useState } from "react";
import { api } from "../api";
import { setToken } from "../auth";
import { useNavigate, Link } from "react-router-dom";
import "../styles/login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");

    try {
      const res = await api.post("/auth/login", { email, password });
      setToken(res.data.token);
      nav("/");
    } catch (err) {
      setMsg(err?.response?.data?.error || "Erreur de connexion");
    }
  }

  return (
    <div className="login-root">
      <div className="login-card">
        <h2 className="login-title">Connexion</h2>

        <form onSubmit={handleSubmit} className="login-form">
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary full">
            Se connecter
          </button>
        </form>

        {msg && <p className="login-error">{msg}</p>}

        <p className="login-footer">
          Pas de compte ? <Link to="/register">Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}
