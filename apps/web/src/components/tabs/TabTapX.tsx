import { useState, useEffect, FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";

interface TapXCard {
  id: string;
  label: string;
  createdAt: string;
  _count: { clients: number };
}

const FRONT_URL = window.location.origin;
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function TabTapX() {
  const { t } = useTranslation();
  const [cards, setCards] = useState<TapXCard[]>([]);
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function loadCards() {
    setLoading(true);
    try {
      const { data } = await api.get<TapXCard[]>("/tapx");
      setCards(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCards(); }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!label.trim()) return;
    setAdding(true);
    try {
      await api.post("/tapx", { label });
      setLabel("");
      await loadCards();
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(t("dashboard.tapx.confirmDelete"))) return;
    await api.delete(`/tapx/${id}`);
    setCards((prev) => prev.filter((c) => c.id !== id));
  }

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{t("dashboard.tapx.title")}</h2>
      </div>

      {/* Formulaire d'ajout */}
      <div className="card">
        <form onSubmit={handleAdd} className="flex gap-3">
          <input
            type="text"
            className="input-field flex-1"
            placeholder={t("dashboard.tapx.labelPlaceholder")}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
          />
          <button type="submit" className="btn-primary" disabled={adding}>
            {adding ? "…" : t("dashboard.tapx.addCard")}
          </button>
        </form>
      </div>

      {/* Liste des cartes */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">{t("common.loading")}</div>
      ) : cards.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">📡</div>
          <p>{t("dashboard.tapx.empty")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cards.map((card) => {
            const playLink = `${FRONT_URL}/play/${card.id}`;
            const redirectLink = `${API_URL}/public/redirect/${card.id}`;
            return (
              <div key={card.id} className="card space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{card.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">{card.id}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {card._count.clients} participant(s)
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(card.id)}
                    className="btn-danger text-xs py-1.5 px-3 shrink-0"
                  >
                    {t("common.delete")}
                  </button>
                </div>

                {/* Liens */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-24 shrink-0">
                      {t("dashboard.tapx.playLink")}
                    </span>
                    <span className="text-xs font-mono text-gray-700 truncate flex-1 bg-gray-50 px-2 py-1 rounded">
                      {playLink}
                    </span>
                    <button
                      onClick={() => copyToClipboard(playLink, `play_${card.id}`)}
                      className="text-xs text-primary hover:underline shrink-0"
                    >
                      {copiedId === `play_${card.id}` ? t("dashboard.tapx.copied") : t("dashboard.tapx.copyId")}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-24 shrink-0">
                      NFC URL
                    </span>
                    <span className="text-xs font-mono text-gray-700 truncate flex-1 bg-gray-50 px-2 py-1 rounded">
                      {redirectLink}
                    </span>
                    <button
                      onClick={() => copyToClipboard(redirectLink, `nfc_${card.id}`)}
                      className="text-xs text-primary hover:underline shrink-0"
                    >
                      {copiedId === `nfc_${card.id}` ? t("dashboard.tapx.copied") : t("dashboard.tapx.copyId")}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
