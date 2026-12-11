import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Nav() {
  const { user, logout } = useAuth();
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">Odin-Book</Link>
        <nav>
          <NavLink to="/" end>Feed</NavLink>
          <NavLink to="/people">People</NavLink>
          <NavLink to="/requests">Requests</NavLink>
          <NavLink to={`/profile/${user.id}`}>My profile</NavLink>
        </nav>
        <button className="btn ghost" onClick={logout}>Sign out</button>
      </div>
    </header>
  );
}
