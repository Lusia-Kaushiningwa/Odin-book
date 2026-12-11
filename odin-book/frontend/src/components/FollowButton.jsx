import { useState } from "react";
import { api } from "../api";

export default function FollowButton({ userId, status, onChange }) {
  const [busy, setBusy] = useState(false);

  const act = async () => {
    setBusy(true);
    try {
      const d = status === "NONE" ? await api.post(`/follows/${userId}`) : await api.del(`/follows/${userId}`);
      onChange(d.followStatus);
    } finally {
      setBusy(false);
    }
  };

  const label = { NONE: "Follow", PENDING: "Request sent", ACCEPTED: "Following" }[status];
  return (
    <button className={`btn ${status === "NONE" ? "" : "ghost"}`} onClick={act} disabled={busy}
      title={status === "NONE" ? "" : "Click to undo"}>
      {label}
    </button>
  );
}
