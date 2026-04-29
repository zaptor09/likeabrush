import { Router, Response } from "express";
import { body, validationResult } from "express-validator";
import { PrismaClient } from "@prisma/client";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);

// --- PATCH /account --- Met à jour les infos du compte merchant
router.patch(
  "/",
  [
    body("companyName").optional().notEmpty(),
    body("email").optional().isEmail(),
    body("lang").optional().isIn(["fr", "en"]),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { companyName, email, lang } = req.body;

    // Vérifier unicité du nouvel email si changé
    if (email) {
      const existing = await prisma.user.findFirst({
        where: { email, id: { not: req.userId } },
      });
      if (existing) {
        res.status(409).json({ error: "Email déjà utilisé" });
        return;
      }
    }

    const updated = await prisma.user.update({
      where: { id: req.userId },
      data: { companyName, email, lang },
      select: { id: true, email: true, companyName: true, lang: true },
    });

    res.json({ user: updated });
  }
);

export default router;
