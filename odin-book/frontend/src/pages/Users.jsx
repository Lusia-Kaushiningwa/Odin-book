import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import FollowButton from "../components/FollowButton";

export default function Users() {
  const [users, setUsers] = useState(null);

  useEffect(() => {
    api.get("/users").then((d) => setUsers(d.users));
  }, []);

  const update = (id, followStatus) =>
    setUsers((list) => list.map((u) => (u.id === id ? { ...u, followStatus } : u)));

  if (!users) return <p className="muted">Loading people…</p>;
  return (
    <>
      <h2>People</h2>
      {users.length === 0 && <p className="card muted">No other users yet.</p>}
      {users.map((u) => (
        <div className="card row between" key={u.id}>
          <div className="row">
            <img className="avatar" src={u.avatarUrl} alt="" />
            <div>
              <Link to={`/profile/${u.id}`} className="author">{u.name}</Link>
              <div className="muted small">@{u.username}</div>
            </div>
          </div>
          <FollowButton userId={u.id} status={u.followStatus} onChange={(s) => update(u.id, s)} />
        </div>
      ))}
    </>
  );
}
