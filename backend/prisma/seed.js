import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const prisma = new PrismaClient();
const gravatar = (email) =>
  `https://www.gravatar.com/avatar/${crypto.createHash("md5").update(email).digest("hex")}?d=identicon&s=200`;

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const users = [];
  for (let i = 0; i < 12; i++) {
    const email = faker.internet.email().toLowerCase();
    const user = await prisma.user.create({
      data: {
        username: faker.internet.username().toLowerCase().replace(/[^a-z0-9_]/g, "") + i,
        email,
        passwordHash,
        name: faker.person.fullName(),
        bio: faker.lorem.sentence(),
        avatarUrl: gravatar(email),
      },
    });
    users.push(user);
  }

  for (const user of users) {
    for (let i = 0; i < 3; i++) {
      await prisma.post.create({
        data: { authorId: user.id, content: faker.lorem.sentences({ min: 1, max: 3 }) },
      });
    }
  }

  const posts = await prisma.post.findMany();
  for (const post of posts) {
    for (const u of faker.helpers.arrayElements(users, 3)) {
      await prisma.like.upsert({
        where: { userId_postId: { userId: u.id, postId: post.id } },
        update: {},
        create: { userId: u.id, postId: post.id },
      });
    }
    await prisma.comment.create({
      data: {
        postId: post.id,
        authorId: faker.helpers.arrayElement(users).id,
        content: faker.lorem.sentence(),
      },
    });
  }

  for (const a of users) {
    for (const b of faker.helpers.arrayElements(users, 4)) {
      if (a.id === b.id) continue;
      await prisma.follow.upsert({
        where: { followerId_followingId: { followerId: a.id, followingId: b.id } },
        update: {},
        create: {
          followerId: a.id,
          followingId: b.id,
          status: faker.helpers.arrayElement(["ACCEPTED", "ACCEPTED", "PENDING"]),
        },
      });
    }
  }

  console.log("Seeded 12 users. Log in with any seeded username and password: password123");
}

main().finally(() => prisma.$disconnect());
