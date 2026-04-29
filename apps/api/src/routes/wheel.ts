import { Router, Response } from "express";
import { body, validationResult } from "express-validator";
import { PrismaClient } from "@prisma/client";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { Lot } from "@tapx/shared";

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);

// --- GET /wheel --- Récupère la config de la roue du merchant
router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  let wheel = await prisma.wheel.findUnique({ where: { userId: req.userId } });

  // Crée une roue par défaut si elle n'existe pas
  if (!wheel) {
    wheel = await prisma.wheel.create({ data: { userId: req.userId! } });
  }

  res.json(wheel);
});

// --- PUT /wheel --- Met à jour la config
router.put(
  "/",
  [
    body("primaryColor").optional().isHexColor(),
    body("secondaryColor").optional().isHexColor(),
    body("bgColor").optional().isHexColor(),
    body("lots").optional().isArray(),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { googlePlaceId, primaryColor, secondaryColor, bgColor, logoUrl, lots } = req.body;

    // Valider que la somme des chances ≤ 100
    if (lots && Array.isArray(lots)) {
      const total = (lots as Lot[]).reduce((sum, l) => sum + (l.chance || 0), 0);
      if (total > 100) {
        res.status(400).json({ error: `La somme des chances (${total}%) dépasse 100%` });
        return;
      }
    }

    const wheel = await prisma.wheel.upsert({
      where: { userId: req.userId },
      update: { googlePlaceId, primaryColor, secondaryColor, bgColor, logoUrl, lots },
      create: {
        userId: req.userId!,
        googlePlaceId,
        primaryColor,
        secondaryColor,
        bgColor,
        logoUrl,
        lots: lots ?? [],
      },
    });

    res.json(wheel);
  }
);

export default router;
