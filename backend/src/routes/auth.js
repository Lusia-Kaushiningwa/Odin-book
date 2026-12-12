import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import passport from "../passport.js";
import { prisma } from "../db.js";
import { asyncHandler } from "../middleware/auth.js";

const router = Router();

const gravatar = (email) =>
  `https://www.gravatar.com/avatar/${crypto.createHash("md5").update(email.trim().toLowerCase()).digest("hex")}?d=identicon&s=200`;

const logIn = (req, res, user) =>
  req.login(user, (err) => {
    if (err) return res.status(500).json({ error: "Could not sign you in." });
    const { id, username, name, bio, avatarUrl, isGuest } = user;
    res.json({ user: { id, username, name, bio, avatarUrl, isGuest } });
  });

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { username, email, name, password } = req.body;
    if (!username || !email || !name || !password)
      return res.status(400).json({ error: "Fill in every field." });
    if (password.length < 6)
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username))
      return res.status(400).json({ error: "Username: 3–20 letters, numbers or underscores." });

    const exists = await prisma.user.findFirst({
      where: { OR: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }] },
    });
    if (exists) return res.status(409).json({ error: "That username or email is already taken." });

    const user = await prisma.user.create({
      data: {
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        name: name.trim(),
        passwordHash: await bcrypt.hash(password, 10),
        avatarUrl: gravatar(email),
      },
    });
    logIn(req, res, user);
  })
);

router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ error: info?.message || "Could not sign in." });
    logIn(req, res, user);
  })(req, res, next);
});

// Guest sign-in: one shared guest account, created on first use
router.post(
  "/guest",
  asyncHandler(async (req, res) => {
    let user = await prisma.user.findUnique({ where: { username: "guest" } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          username: "guest",
          email: "guest@odinbook.local",
          name: "Guest Visitor",
          bio: "Just looking around.",
          isGuest: true,
          passwordHash: await bcrypt.hash(crypto.randomUUID(), 10),
          avatarUrl: gravatar("guest@odinbook.local"),
        },
      });
    }
    logIn(req, res, user);
  })
);

router.post("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.json({ ok: true });
  });
});

router.get("/me", (req, res) => {
  res.json({ user: req.isAuthenticated() ? req.user : null });
});

export default router;
