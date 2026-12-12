import { Router } from "express";
import { prisma } from "../db.js";
import { asyncHandler } from "../middleware/auth.js";

const router = Router();

const authorSelect = { id: true, username: true, name: true, avatarUrl: true };

export const postInclude = (meId) => ({
  author: { select: authorSelect },
  comments: {
    orderBy: { createdAt: "asc" },
    include: { author: { select: authorSelect } },
  },
  likes: { where: { userId: meId }, select: { userId: true } },
  _count: { select: { likes: true, comments: true } },
});

export const shapePost = (p) => ({
  id: p.id,
  content: p.content,
  imageUrl: p.imageUrl,
  createdAt: p.createdAt,
  author: p.author,
  comments: p.comments,
  likeCount: p._count.likes,
  likedByMe: p.likes.length > 0,
});

// Feed: my posts + posts from people whose follow request I've had accepted
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const me = req.user.id;
    const following = await prisma.follow.findMany({
      where: { followerId: me, status: "ACCEPTED" },
      select: { followingId: true },
    });
    const authorIds = [me, ...following.map((f) => f.followingId)];
    const posts = await prisma.post.findMany({
      where: { authorId: { in: authorIds } },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: postInclude(me),
    });
    res.json({ posts: posts.map(shapePost) });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const content = (req.body.content || "").trim();
    const imageUrl = (req.body.imageUrl || "").trim() || null;
    if (!content) return res.status(400).json({ error: "Write something first." });
    if (content.length > 500) return res.status(400).json({ error: "Posts are limited to 500 characters." });
    if (imageUrl && !/^https?:\/\//i.test(imageUrl))
      return res.status(400).json({ error: "Image URL must start with http:// or https://" });

    const post = await prisma.post.create({
      data: { content, imageUrl, authorId: req.user.id },
      include: postInclude(req.user.id),
    });
    res.status(201).json({ post: shapePost(post) });
  })
);

router.post(
  "/:id/like",
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    const key = { userId_postId: { userId: req.user.id, postId } };
    const existing = await prisma.like.findUnique({ where: key });
    if (existing) await prisma.like.delete({ where: key });
    else await prisma.like.create({ data: { userId: req.user.id, postId } });
    const likeCount = await prisma.like.count({ where: { postId } });
    res.json({ likedByMe: !existing, likeCount });
  })
);

router.post(
  "/:id/comments",
  asyncHandler(async (req, res) => {
    const content = (req.body.content || "").trim();
    if (!content) return res.status(400).json({ error: "Write a comment first." });
    if (content.length > 300) return res.status(400).json({ error: "Comments are limited to 300 characters." });
    const comment = await prisma.comment.create({
      data: { content, postId: Number(req.params.id), authorId: req.user.id },
      include: { author: { select: authorSelect } },
    });
    res.status(201).json({ comment });
  })
);

export default router;
