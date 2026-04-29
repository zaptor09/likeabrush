import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import { PrismaClient } from "@prisma/client";
import { Lot } from "@tapx/shared";
import { weightedSpin } from "../utils/spin";
import { sendVoucherEmail } from "../services/email";
import { buildReviewUrl } from "../services/google";

const router = Router();
const prisma = new PrismaClient();

// --- GET /public/redirect/:tapxId ---
// Redirige le client vers la page de dépôt d'avis Google du merchant
router.get("/redirect/:tapxId", async (req: Request, res: Response): Promise<void> => {
  const tapx = await prisma.tapX.findUnique({
    where: { id: req.params.tapxId },
    include: { user: { include: { wheel: true } } },
  });

  if (!tapx) {
    res.status(404).json({ error: "Carte TapX introuvable" });
    return;
  }

  const placeId = tapx.user.wheel?.googlePlaceId;

  if (!placeId) {
    // Pas de place ID configuré → rediriger vers la page de jeu
    const frontUrl = process.env.FRONT_URL || "http://localhost:5173";
    res.redirect(`${frontUrl}/play/${tapx.id}`);
    return;
  }

  const reviewUrl = buildReviewUrl(placeId);
  res.redirect(reviewUrl);
});

// --- GET /public/wheel/:tapxId ---
// Retourne la config publique de la roue (sans données sensibles)
router.get("/wheel/:tapxId", async (req: Request, res: Response): Promise<void> => {
  const tapx = await prisma.tapX.findUnique({
    where: { id: req.params.tapxId },
    include: {
      user: {
        select: {
          companyName: true,
          wheel: {
            select: {
              primaryColor: true,
              secondaryColor: true,
              bgColor: true,
              logoUrl: true,
              lots: true,
            },
          },
        },
      },
    },
  });

  if (!tapx) {
    res.status(404).json({ error: "Carte TapX introuvable" });
    return;
  }

  res.json({
    companyName: tapx.user.companyName,
    wheel: tapx.user.wheel,
  });
});

// --- POST /public/spin/:tapxId ---
// Effectue un tirage, enregistre le client et envoie l'email voucher
router.post(
  "/spin/:tapxId",
  [
    body("email").isEmail().withMessage("Email invalide"),
    body("phone").optional().isMobilePhone("any"),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { email, phone } = req.body;

    const tapx = await prisma.tapX.findUnique({
      where: { id: req.params.tapxId },
      include: {
        user: {
          include: { wheel: true },
        },
      },
    });

    if (!tapx) {
      res.status(404).json({ error: "Carte TapX introuvable" });
      return;
    }

    const wheel = tapx.user.wheel;
    if (!wheel) {
      res.status(400).json({ error: "Aucune roue configurée pour ce merchant" });
      return;
    }

    const lots = wheel.lots as Lot[];
    if (!lots || lots.length === 0) {
      res.status(400).json({ error: "La roue ne contient aucun lot" });
      return;
    }

    // Tirage pondéré
    const won = weightedSpin(lots);

    if (!won) {
      // Pas de lot gagné — on enregistre quand même le client
      await prisma.client.create({
        data: {
          userId: tapx.userId,
          tapxId: tapx.id,
          email,
          phone,
          lotName: "Pas de lot",
          status: "used",
        },
      });
      res.json({ lotName: null, message: "Merci pour votre avis !" });
      return;
    }

    // Enregistrer le client avec le lot gagné
    await prisma.client.create({
      data: {
        userId: tapx.userId,
        tapxId: tapx.id,
        email,
        phone,
        lotName: won.name,
        status: "pending",
      },
    });

    // Envoyer le voucher par email (non bloquant si erreur)
    try {
      await sendVoucherEmail({
        to: email,
        companyName: tapx.user.companyName,
        lotName: won.name,
        mailText: won.mailText,
      });
    } catch (err) {
      console.error("Échec envoi email voucher:", err);
    }

    res.json({
      lotName: won.name,
      message: `Félicitations ! Vous avez gagné : ${won.name}`,
    });
  }
);

export default router;
