import { Router } from "express";
import { prisma } from "../db.js";
import { asyncHandler } from "../middleware/auth.js";
import { postInclude, shapePost } from "./posts.js";

const router = Router();

// followStatus from the viewer's point of view: NONE | PENDING | ACCEPTED
const statusMap = async (meId) => {
  const rows = await prisma.follow.findMany({ where: { followerId: meId } });
  return new Map(rows.map((r) => [r.followingId, r.status]));
};

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const me = req.user.id;
    const [users, statuses] = await Promise.all([
      prisma.user.findMany({
        where: { id: { not: me } },
        orderBy: { createdAt: "desc" },
        select: { id: true, username: true, name: true, bio: true, avatarUrl: true },
      }),
      statusMap(me),
    ]);
    res.json({ users: users.map((u) => ({ ...u, followStatus: statuses.get(u.id) || "NONE" })) });
  })
);

router.put(
  "/me",
  asyncHandler(async (req, res) => {
    const data = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) data.name = req.body.name.trim();
    if (typeof req.body.bio === "string") data.bio = req.body.bio.slice(0, 160);
    if (typeof req.body.avatarUrl === "string" && req.body.avatarUrl.trim()) {
      if (!/^https?:\/\//i.test(req.body.avatarUrl))
        return res.status(400).json({ error: "Photo URL must start with http:// or https://" });
      data.avatarUrl = req.body.avatarUrl.trim();
    }
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: { id: true, username: true, name: true, bio: true, avatarUrl: true, isGuest: true },
    });
    res.json({ user });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const me = req.user.id;
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true, username: true, name: true, bio: true, avatarUrl: true, createdAt: true,
        _count: { select: { posts: true } },
      },
    });
    if (!user) return res.status(404).json({ error: "User not found." });

    const [posts, followers, following, mine] = await Promise.all([
      prisma.post.findMany({
        where: { authorId: id },
        orderBy: { createdAt: "desc" },
        include: postInclude(me),
      }),
      prisma.follow.count({ where: { followingId: id, status: "ACCEPTED" } }),
      prisma.follow.count({ where: { followerId: id, status: "ACCEPTED" } }),
      prisma.follow.findUnique({ where: { followerId_followingId: { followerId: me, followingId: id } } }),
    ]);

    res.json({
      user: { ...user, followers, following, followStatus: mine?.status || "NONE" },
      posts: posts.map(shapePost),
    });
  })
);

export default router;
