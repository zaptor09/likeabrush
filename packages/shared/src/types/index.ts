// ============================================================
// Types partagés entre le front (apps/web) et le back (apps/api)
// ============================================================

/** Un lot configurable dans la roue */
export interface Lot {
  /** Nom affiché sur la roue et dans l'email */
  name: string;
  /** Pourcentage de chance (0–100). La somme de tous les lots doit être ≤ 100 */
  chance: number;
  /** Texte personnalisé envoyé dans l'email voucher */
  mailText: string;
  /** Couleur hexadécimale de la section (optionnel, généré automatiquement si absent) */
  color?: string;
}

/** Configuration complète d'une roue */
export interface WheelConfig {
  id: string;
  googlePlaceId: string | null;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  logoUrl: string | null;
  lots: Lot[];
}

/** Données d'une carte TapX */
export interface TapXCard {
  id: string;
  label: string;
  createdAt: string;
}

/** Participant / client enregistré */
export interface Client {
  id: string;
  email: string;
  phone: string | null;
  lotName: string;
  status: ClientStatus;
  createdAt: string;
  validFrom: string;
  tapxId: string;
}

export type ClientStatus = "pending" | "used" | "expired";

/** Payload de connexion */
export interface LoginPayload {
  email: string;
  password: string;
}

/** Payload d'inscription */
export interface SignupPayload {
  email: string;
  password: string;
  companyName: string;
  lang?: string;
}

/** Réponse auth JWT */
export interface AuthResponse {
  token: string;
  user: UserProfile;
}

/** Profil utilisateur public */
export interface UserProfile {
  id: string;
  email: string;
  companyName: string;
  lang: string;
}

/** Payload de spin public */
export interface SpinPayload {
  email: string;
  phone?: string;
}

/** Résultat d'un spin */
export interface SpinResult {
  lotName: string;
  message: string;
}
