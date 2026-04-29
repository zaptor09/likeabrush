import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

/** Étend l'interface Request Express pour ajouter userId */
export interface AuthRequest extends Request {
  userId?: string;
  userEmail?: string;
}

/** Middleware JWT — protège les routes privées */
export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token manquant" });
    return;
  }

  const token = header.split(" ")[1];

  try {
    const payload = verifyToken(token);
    req.userId = payload.userId;
    req.userEmail = payload.email;
    next();
  } catch {
    res.status(401).json({ error: "Token invalide ou expiré" });
  }
}
