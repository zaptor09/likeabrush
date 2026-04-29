import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);

// --- GET /clients --- Liste tous les participants du merchant
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  const clients = await prisma.client.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
    include: { tapx: { select: { label: true } } },
  });
  res.json(clients);
});

export default router;
