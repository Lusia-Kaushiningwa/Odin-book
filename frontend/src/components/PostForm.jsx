import { useState } from "react";
import { api } from "../api";

export default function PostForm({ onCreated }) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { post } = await api.post("/posts", { content, imageUrl });
      onCreated(post);
      setContent("");
      setImageUrl("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card post-form" onSubmit={submit}>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind?"
        maxLength={500}
        rows={3}
      />
      <input
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        placeholder="Image URL (optional)"
        type="url"
      />
      {error && <p className="error">{error}</p>}
      <div className="row end">
        <span className="muted small">{content.length}/500</span>
        <button className="btn" disabled={busy || !content.trim()}>Post</button>
      </div>
    </form>
  );
}
