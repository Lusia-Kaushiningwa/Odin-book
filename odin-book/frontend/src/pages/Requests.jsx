import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Requests() {
  const [list, setList] = useState(null);

  useEffect(() => {
    api.get("/follows/requests").then((d) => setList(d.requests));
  }, []);

  const resolve = async (id, accept) => {
    if (accept) await api.post(`/follows/requests/${id}/accept`);
    else await api.del(`/follows/requests/${id}`);
    setList((l) => l.filter((u) => u.id !== id));
  };

  if (!list) return <p className="muted">Loading requests…</p>;
  return (
    <>
      <h2>Follow requests</h2>
      {list.length === 0 && <p className="card muted">No pending requests.</p>}
      {list.map((u) => (
        <div className="card row between" key={u.id}>
          <div className="row">
            <img className="avatar" src={u.avatarUrl} alt="" />
            <Link to={`/profile/${u.id}`} className="author">{u.name}</Link>
          </div>
          <div className="row">
            <button className="btn" onClick={() => resolve(u.id, true)}>Accept</button>
            <button className="btn ghost" onClick={() => resolve(u.id, false)}>Decline</button>
          </div>
        </div>
      ))}
    </>
  );
}
