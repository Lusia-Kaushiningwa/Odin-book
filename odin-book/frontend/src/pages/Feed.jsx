import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import PostForm from "../components/PostForm";
import PostCard from "../components/PostCard";

export default function Feed() {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/posts").then((d) => setPosts(d.posts)).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <PostForm onCreated={(p) => setPosts((list) => [p, ...list])} />
      {error && <p className="error">{error}</p>}
      {posts === null && !error && <p className="muted">Loading posts…</p>}
      {posts?.length === 0 && (
        <p className="card muted">Nothing here yet. Write a post, or <Link to="/people">find people to follow</Link>.</p>
      )}
      {posts?.map((p) => <PostCard key={p.id} post={p} />)}
    </>
  );
}
