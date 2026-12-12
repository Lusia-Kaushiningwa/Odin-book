import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Login() {
  const { login, guest } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const run = (fn) => async (e) => {
    e?.preventDefault();
    setError("");
    try { await fn(); } catch (err) { setError(err.message); }
  };

  return (
    <div className="auth">
      <h1>Odin-Book</h1>
      <p className="muted">Sign in to see what your people are posting.</p>
      <form className="card stack" onSubmit={run(() => login(form.username, form.password))}>
        <label>Username
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoFocus required />
        </label>
        <label>Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn">Sign in</button>
        <button type="button" className="btn ghost" onClick={run(guest)}>Continue as guest</button>
      </form>
      <p className="center">New here? <Link to="/register">Create an account</Link></p>
    </div>
  );
}
