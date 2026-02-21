// src/App.jsx
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { clearToken, isLoggedIn } from "./auth";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AddConsumption from "./pages/AddConsumption";
import ImportCsv from "./pages/ImportCsv";
import Compare from "./pages/Compare";
import logo from "./assets/images/logo-voltaris.png";

function PrivateRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" />;
}

function NavBar() {
  const nav = useNavigate();
  const logged = isLoggedIn();

  return (
    <div className="navbar">
      <div className="navbar-left">

        <div className="brand">
          <img src={logo} alt="Voltaris Logo" className="brand-logo" />
        </div>

        {logged && (
          <>
            <Link to="/">Dashboard</Link>
            <Link to="/add">Ajouter</Link>
            <Link to="/import">Import CSV</Link>
            <Link to="/compare">Comparer</Link>
          </>
        )}
      </div>

      <div className="navbar-right">
        {!logged && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

        {logged && (
          <button
            className="btn-outline"
            onClick={() => {
              clearToken();
              nav("/login");
            }}
          >
            Déconnexion
          </button>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <NavBar />
      <div className="container">
        <Routes>
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/add"
            element={
              <PrivateRoute>
                <AddConsumption />
              </PrivateRoute>
            }
          />
          <Route
            path="/import"
            element={
              <PrivateRoute>
                <ImportCsv />
              </PrivateRoute>
            }
          />
          <Route
            path="/compare"
            element={
              <PrivateRoute>
                <Compare />
              </PrivateRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </div>
    </>
  );
}
