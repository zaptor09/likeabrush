/**
 * Service Google Places — construit l'URL de dépôt d'avis
 * Utilise l'API Places pour valider un place_id
 */

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

/** Retourne l'URL directe vers la page de dépôt d'avis Google */
export function buildReviewUrl(placeId: string): string {
  return `https://search.google.com/local/writereview?placeid=${placeId}`;
}

/** Valide qu'un place_id existe via l'API Places Details */
export async function validatePlaceId(placeId: string): Promise<boolean> {
  if (!GOOGLE_API_KEY) {
    console.warn("GOOGLE_PLACES_API_KEY non définie, validation ignorée");
    return true;
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=place_id&key=${GOOGLE_API_KEY}`;
    const res = await fetch(url);
    const data = (await res.json()) as { status: string };
    return data.status === "OK";
  } catch {
    // En cas d'erreur réseau, on laisse passer
    return true;
  }
}
