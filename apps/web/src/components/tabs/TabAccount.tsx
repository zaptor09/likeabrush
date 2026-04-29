import { useState, FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../../store/auth";
import { api } from "../../lib/api";
import { UserProfile } from "@tapx/shared";

export default function TabAccount() {
  const { t, i18n } = useTranslation();
  const { user, updateUser } = useAuthStore();

  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [lang, setLang] = useState(user?.lang || "fr");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { data } = await api.patch<{ user: UserProfile }>("/account", {
        companyName,
        email,
        lang,
      });
      updateUser(data.user);
      // Changer la langue i18n en temps réel
      i18n.changeLanguage(lang);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || t("common.error"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-lg">
      <h2 className="text-xl font-bold">{t("dashboard.account.title")}</h2>

      <div className="card">
        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 mb-4 text-sm">
            {error}
          </div>
        )}

        {saved && (
          <div className="bg-green-50 text-green-700 border border-green-200 rounded-xl px-4 py-3 mb-4 text-sm">
            ✅ {t("dashboard.account.savedSuccess")}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("dashboard.account.companyName")}
            </label>
            <input
              type="text"
              className="input-field"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("dashboard.account.email")}
            </label>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("dashboard.account.language")}
            </label>
            <select
              className="input-field"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="fr">{t("dashboard.account.fr")}</option>
              <option value="en">{t("dashboard.account.en")}</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? t("common.loading") : t("common.save")}
          </button>
        </form>
      </div>
    </div>
  );
}
