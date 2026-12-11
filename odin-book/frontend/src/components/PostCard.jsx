import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

const when = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function PostCard({ post }) {
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [comments, setComments] = useState(post.comments);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const toggleLike = async () => {
    const d = await api.post(`/posts/${post.id}/like`);
    setLiked(d.likedByMe);
    setLikeCount(d.likeCount);
  };

  const addComment = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { comment } = await api.post(`/posts/${post.id}/comments`, { content: text });
      setComments((c) => [...c, comment]);
      setText("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <article className="card post">
      <header className="row">
        <img className="avatar" src={post.author.avatarUrl} alt="" />
        <div>
          <Link to={`/profile/${post.author.id}`} className="author">{post.author.name}</Link>
          <div className="muted small">@{post.author.username} · {when(post.createdAt)}</div>
        </div>
      </header>

      <p className="post-body">{post.content}</p>
      {post.imageUrl && <img className="post-image" src={post.imageUrl} alt="" />}

      <div className="row actions">
        <button className={`like ${liked ? "on" : ""}`} onClick={toggleLike} aria-pressed={liked}>
          {liked ? "♥" : "♡"} {likeCount}
        </button>
        <span className="muted small">{comments.length} {comments.length === 1 ? "comment" : "comments"}</span>
      </div>

      {comments.length > 0 && (
        <ul className="comments">
          {comments.map((c) => (
            <li key={c.id}>
              <Link to={`/profile/${c.author.id}`}><strong>{c.author.name}</strong></Link> {c.content}
            </li>
          ))}
        </ul>
      )}

      <form className="row comment-form" onSubmit={addComment}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment" maxLength={300} />
        <button className="btn ghost" disabled={!text.trim()}>Reply</button>
      </form>
      {error && <p className="error">{error}</p>}
    </article>
  );
}
