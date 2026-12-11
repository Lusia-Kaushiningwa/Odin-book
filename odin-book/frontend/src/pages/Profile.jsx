import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import PostCard from "../components/PostCard";
import FollowButton from "../components/FollowButton";

export default function Profile() {
  const { id } = useParams();
  const { user: me, setUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "", avatarUrl: "" });

  useEffect(() => {
    setData(null);
    setError("");
    api.get(`/users/${id}`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading profile…</p>;

  const { user, posts } = data;
  const isMe = user.id === me.id;

  const startEdit = () => {
    setForm({ name: user.name, bio: user.bio, avatarUrl: user.avatarUrl });
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { user: updated } = await api.put("/users/me", form);
      setUser(updated);
      setData((d) => ({ ...d, user: { ...d.user, ...updated } }));
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <section className="card profile">
        <img className="avatar big" src={user.avatarUrl} alt="" />
        <div className="grow">
          {editing ? (
            <form className="stack" onSubmit={save}>
              <label>Name <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label>Bio <input value={form.bio} maxLength={160} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
              <label>Photo URL <input value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} /></label>
              <div className="row">
                <button className="btn">Save changes</button>
                <button type="button" className="btn ghost" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <h2>{user.name}</h2>
              <div className="muted">@{user.username}</div>
              {user.bio && <p>{user.bio}</p>}
              <div className="muted small">
                {user._count.posts} posts · {user.followers} followers · {user.following} following
              </div>
            </>
          )}
        </div>
        {!editing && (isMe
          ? !me.isGuest && <button className="btn ghost" onClick={startEdit}>Edit profile</button>
          : <FollowButton userId={user.id} status={user.followStatus}
              onChange={(s) => setData((d) => ({ ...d, user: { ...d.user, followStatus: s } }))} />)}
      </section>

      {posts.length === 0 && <p className="card muted">No posts yet.</p>}
      {posts.map((p) => <PostCard key={p.id} post={p} />)}
    </>
  );
}
