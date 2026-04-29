import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { PrismaClient } from "@prisma/client";
import { signToken } from "../utils/jwt";
import { sendPasswordResetEmail } from "../services/email";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// --- POST /auth/signup ---
router.post(
  "/signup",
  [
    body("email").isEmail().withMessage("Email invalide"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Mot de passe trop court (6 caractères min)"),
    body("companyName").notEmpty().withMessage("Nom de société requis"),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { email, password, companyName, lang = "fr" } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: "Email déjà utilisé" });
      return;
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, companyName, lang },
    });

    // Créer une roue vide par défaut
    await prisma.wheel.create({ data: { userId: user.id } });

    const token = signToken({ userId: user.id, email: user.email });
    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, companyName: user.companyName, lang: user.lang },
    });
  }
);

// --- POST /auth/login ---
router.post(
  "/login",
  [
    body("email").isEmail(),
    body("password").notEmpty(),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ error: "Email ou mot de passe incorrect" });
      return;
    }

    const token = signToken({ userId: user.id, email: user.email });
    res.json({
      token,
      user: { id: user.id, email: user.email, companyName: user.companyName, lang: user.lang },
    });
  }
);

// --- POST /auth/forgot-password ---
router.post(
  "/forgot-password",
  [body("email").isEmail()],
  async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    // Toujours répondre 200 pour ne pas divulguer l'existence d'un compte
    if (!user) {
      res.json({ message: "Si ce compte existe, un email a été envoyé." });
      return;
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 heure

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExpiresAt: expiresAt },
    });

    await sendPasswordResetEmail({ to: email, resetToken: token });
    res.json({ message: "Si ce compte existe, un email a été envoyé." });
  }
);

// --- POST /auth/reset-password ---
router.post(
  "/reset-password",
  [
    body("token").notEmpty(),
    body("password").isLength({ min: 6 }),
  ],
  async (req: Request, res: Response): Promise<void> => {
    const { token, password } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      res.status(400).json({ error: "Token invalide ou expiré" });
      return;
    }

    const hashed = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, resetToken: null, resetTokenExpiresAt: null },
    });

    res.json({ message: "Mot de passe mis à jour" });
  }
);

// --- GET /auth/me ---
router.get("/me", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, email: true, companyName: true, lang: true },
  });
  if (!user) { res.status(404).json({ error: "Utilisateur introuvable" }); return; }
  res.json({ user });
});

export default router;
