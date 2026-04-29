import { Lot } from "@tapx/shared";

/**
 * Tire un lot selon les probabilités pondérées.
 * Si la somme des chances < 100, la différence représente "Pas de lot".
 * Retourne null si aucun lot n'est gagné.
 */
export function weightedSpin(lots: Lot[]): Lot | null {
  if (!lots.length) return null;

  // Construire la table cumulée
  const cumulative: { lot: Lot; upper: number }[] = [];
  let cursor = 0;

  for (const lot of lots) {
    cursor += lot.chance;
    cumulative.push({ lot, upper: cursor });
  }

  // Tirage aléatoire entre 0 et 100
  const roll = Math.random() * 100;

  for (const entry of cumulative) {
    if (roll < entry.upper) return entry.lot;
  }

  // Roll ≥ somme des chances → pas de lot gagné
  return null;
}
