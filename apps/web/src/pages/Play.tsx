import { useState, useEffect, useRef, FormEvent } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { WheelConfig, Lot } from "@tapx/shared";
import WheelCanvas, { WheelCanvasHandle } from "../components/WheelCanvas";
import { assignLotColors } from "../store/wheel";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

interface PublicWheelResponse {
  companyName: string;
  wheel: WheelConfig | null;
}

interface SpinResult {
  lotName: string | null;
  message: string;
}

export default function Play() {
  const { tapxId } = useParams<{ tapxId: string }>();
  const { t } = useTranslation();
  const wheelRef = useRef<WheelCanvasHandle>(null);

  const [wheelData, setWheelData] = useState<PublicWheelResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [phase, setPhase] = useState<"form" | "spinning" | "result">("form");

  useEffect(() => {
    async function loadWheel() {
      try {
        const { data } = await axios.get<PublicWheelResponse>(
          `${API_URL}/public/wheel/${tapxId}`
        );
        setWheelData(data);
      } catch {
        setLoadError("Roue introuvable ou non configurée.");
      }
    }
    loadWheel();
  }, [tapxId]);

  const lots: Lot[] = wheelData?.wheel?.lots
    ? assignLotColors(wheelData.wheel.lots as Lot[])
    : [];

  const primaryColor = wheelData?.wheel?.primaryColor || "#FF6B35";
  const bgColor = wheelData?.wheel?.bgColor || "#ffffff";

  /** Calcule quel index va gagner selon les probabilités (miroir côté front pour l'animation) */
  function pickWinnerIndex(lotName: string | null): number {
    if (!lotName || !lots.length) return 0;
    const idx = lots.findIndex((l) => l.name === lotName);
    return idx >= 0 ? idx : 0;
  }

  async function handleSpin(e: FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setFormError(t("play.invalidEmail"));
      return;
    }

    setSpinning(true);
    setPhase("spinning");

    try {
      const { data } = await axios.post<SpinResult>(
        `${API_URL}/public/spin/${tapxId}`,
        { email, phone: phone || undefined }
      );

      // Déclencher l'animation avec l'index du lot gagnant
      const winnerIdx = pickWinnerIndex(data.lotName);
      wheelRef.current?.spin(winnerIdx);

      // Afficher le résultat après la fin de l'animation (4s)
      setTimeout(() => {
        setResult(data);
        setPhase("result");
        setSpinning(false);
      }, 4200);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setFormError(msg || t("common.error"));
      setSpinning(false);
      setPhase("form");
    }
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-teal-50">
        <div className="card text-center max-w-sm">
          <div className="text-5xl mb-4">😕</div>
          <p className="text-gray-600">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!wheelData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
      style={{ background: `linear-gradient(135deg, ${primaryColor}22, ${bgColor})` }}
    >
      {/* En-tête */}
      <div className="text-center mb-6">
        {wheelData.wheel?.logoUrl && (
          <img
            src={wheelData.wheel.logoUrl}
            alt="Logo"
            className="w-16 h-16 rounded-xl object-contain mx-auto mb-3"
          />
        )}
        <h1 className="text-2xl font-extrabold text-gray-900">{wheelData.companyName}</h1>
        <p className="text-gray-500 text-sm mt-1">{t("play.subtitle")}</p>
      </div>

      {/* Roue */}
      <div className="mb-8 flex items-center justify-center">
        <WheelCanvas
          ref={wheelRef}
          lots={lots}
          primaryColor={primaryColor}
          bgColor={bgColor}
          onSpinEnd={() => {}}
        />
      </div>

      {/* Formulaire / résultat */}
      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          {phase === "form" && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="card"
            >
              <h2 className="font-bold text-lg mb-4 text-center">{t("play.title")}</h2>

              {formError && (
                <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 mb-4 text-sm">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSpin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t("play.emailLabel")}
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {t("play.phoneLabel")}
                  </label>
                  <input
                    type="tel"
                    className="input-field"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+33 6 00 00 00 00"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full text-lg py-4"
                  style={{ background: primaryColor }}
                  disabled={spinning}
                >
                  🎰 {t("play.spin")}
                </button>
              </form>
            </motion.div>
          )}

          {phase === "spinning" && (
            <motion.div
              key="spinning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card text-center"
            >
              <div className="text-5xl mb-3 animate-bounce">🎰</div>
              <p className="text-gray-600 font-medium">{t("play.spinning")}</p>
            </motion.div>
          )}

          {phase === "result" && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card text-center"
            >
              {result.lotName ? (
                <>
                  <div className="text-6xl mb-4">🎉</div>
                  <h2 className="text-xl font-extrabold text-gray-900 mb-2">
                    {t("play.won")}
                  </h2>
                  <div
                    className="rounded-xl px-6 py-4 mb-4 font-bold text-white text-lg"
                    style={{ background: primaryColor }}
                  >
                    {result.lotName}
                  </div>
                  <p className="text-green-600 text-sm font-medium">{t("play.emailSent")}</p>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-4">😔</div>
                  <h2 className="text-xl font-bold text-gray-700">{t("play.noLot")}</h2>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
