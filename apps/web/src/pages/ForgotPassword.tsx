import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-teal-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">🔑</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">TapX</h1>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-2">{t("auth.forgotPassword")}</h2>

          {sent ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">📧</div>
              <p className="text-gray-600">{t("auth.resetSent")}</p>
              <Link to="/login" className="btn-primary inline-block mt-6">
                {t("common.back")}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {t("common.email")}
                </label>
                <input
                  type="email"
                  className="input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="vous@exemple.com"
                />
              </div>

              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? t("common.loading") : t("common.submit")}
              </button>

              <p className="text-center text-sm text-gray-500">
                <Link to="/login" className="text-primary hover:underline">
                  {t("common.back")}
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
