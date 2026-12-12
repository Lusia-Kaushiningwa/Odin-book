import { Router } from "express";
import { prisma } from "../db.js";
import { asyncHandler } from "../middleware/auth.js";

const router = Router();

// Incoming pending requests
router.get(
  "/requests",
  asyncHandler(async (req, res) => {
    const requests = await prisma.follow.findMany({
      where: { followingId: req.user.id, status: "PENDING" },
      orderBy: { createdAt: "desc" },
      include: { follower: { select: { id: true, username: true, name: true, avatarUrl: true } } },
    });
    res.json({ requests: requests.map((r) => r.follower) });
  })
);

router.post(
  "/requests/:followerId/accept",
  asyncHandler(async (req, res) => {
    const followerId = Number(req.params.followerId);
    const result = await prisma.follow.updateMany({
      where: { followerId, followingId: req.user.id, status: "PENDING" },
      data: { status: "ACCEPTED" },
    });
    if (!result.count) return res.status(404).json({ error: "Request not found." });
    res.json({ ok: true });
  })
);

router.delete(
  "/requests/:followerId",
  asyncHandler(async (req, res) => {
    await prisma.follow.deleteMany({
      where: { followerId: Number(req.params.followerId), followingId: req.user.id, status: "PENDING" },
    });
    res.json({ ok: true });
  })
);

// Send a follow request
router.post(
  "/:userId",
  asyncHandler(async (req, res) => {
    const followingId = Number(req.params.userId);
    if (followingId === req.user.id) return res.status(400).json({ error: "You can't follow yourself." });
    const target = await prisma.user.findUnique({ where: { id: followingId } });
    if (!target) return res.status(404).json({ error: "User not found." });
    const follow = await prisma.follow.upsert({
      where: { followerId_followingId: { followerId: req.user.id, followingId } },
      update: {},
      create: { followerId: req.user.id, followingId },
    });
    res.status(201).json({ followStatus: follow.status });
  })
);

// Unfollow or cancel a pending request
router.delete(
  "/:userId",
  asyncHandler(async (req, res) => {
    await prisma.follow.deleteMany({
      where: { followerId: req.user.id, followingId: Number(req.params.userId) },
    });
    res.json({ followStatus: "NONE" });
  })
);

export default router;
