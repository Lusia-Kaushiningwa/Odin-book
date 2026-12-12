import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try { await register(form); } catch (err) { setError(err.message); }
  };

  return (
    <div className="auth">
      <h1>Create your account</h1>
      <form className="card stack" onSubmit={submit}>
        <label>Full name <input value={form.name} onChange={set("name")} required /></label>
        <label>Username <input value={form.username} onChange={set("username")} required /></label>
        <label>Email <input type="email" value={form.email} onChange={set("email")} required />
          <span className="muted small">Your profile photo comes from Gravatar using this email.</span>
        </label>
        <label>Password <input type="password" value={form.password} onChange={set("password")} minLength={6} required /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn">Create account</button>
      </form>
      <p className="center">Already registered? <Link to="/login">Sign in</Link></p>
    </div>
  );
}
