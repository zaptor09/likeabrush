import { Router, Response } from "express";
import { body, validationResult } from "express-validator";
import { PrismaClient } from "@prisma/client";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// Toutes les routes nécessitent d'être authentifié
router.use(requireAuth);

// --- GET /tapx --- Liste les cartes du merchant
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  const tapxs = await prisma.tapX.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { clients: true } } },
  });
  res.json(tapxs);
});

// --- POST /tapx --- Crée une nouvelle carte
router.post(
  "/",
  [body("label").notEmpty().withMessage("Le label est requis")],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const tapx = await prisma.tapX.create({
      data: { label: req.body.label, userId: req.userId! },
    });
    res.status(201).json(tapx);
  }
);

// --- DELETE /tapx/:id --- Supprime une carte
router.delete("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  const tapx = await prisma.tapX.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });

  if (!tapx) {
    res.status(404).json({ error: "Carte introuvable" });
    return;
  }

  await prisma.tapX.delete({ where: { id: tapx.id } });
  res.json({ message: "Carte supprimée" });
});

export default router;
