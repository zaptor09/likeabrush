import { Request, Response, NextFunction } from "express";

/** Gestionnaire d'erreurs global Express */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error("[Erreur]", err.message);
  res.status(500).json({ error: "Erreur interne du serveur" });
}
