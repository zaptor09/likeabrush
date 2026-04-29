import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useWheelStore, DEFAULT_LOT_COLORS } from "../../store/wheel";
import { Lot } from "@tapx/shared";
import WheelCanvas from "../WheelCanvas";

export default function TabWheel() {
  const { t } = useTranslation();
  const { wheel, loading, fetch, save } = useWheelStore();

  const [googlePlaceId, setGooglePlaceId] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#FF6B35");
  const [secondaryColor, setSecondaryColor] = useState("#4ECDC4");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [logoUrl, setLogoUrl] = useState("");
  const [lots, setLots] = useState<Lot[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetch(); }, []);

  useEffect(() => {
    if (wheel) {
      setGooglePlaceId(wheel.googlePlaceId || "");
      setPrimaryColor(wheel.primaryColor);
      setSecondaryColor(wheel.secondaryColor);
      setBgColor(wheel.bgColor);
      setLogoUrl(wheel.logoUrl || "");
      setLots((wheel.lots as Lot[]).map((l, i) => ({
        ...l,
        color: l.color || DEFAULT_LOT_COLORS[i % DEFAULT_LOT_COLORS.length],
      })));
    }
  }, [wheel]);

  const totalChance = lots.reduce((s, l) => s + (Number(l.chance) || 0), 0);

  function addLot() {
    const idx = lots.length;
    setLots((prev) => [
      ...prev,
      {
        name: "",
        chance: 10,
        mailText: "",
        color: DEFAULT_LOT_COLORS[idx % DEFAULT_LOT_COLORS.length],
      },
    ]);
  }

  function updateLot(index: number, field: keyof Lot, value: string | number) {
    setLots((prev) =>
      prev.map((l, i) =>
        i === index ? { ...l, [field]: field === "chance" ? Number(value) : value } : l
      )
    );
  }

  function removeLot(index: number) {
    setLots((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setError("");
    if (totalChance > 100) {
      setError(t("dashboard.wheel.totalError"));
      return;
    }
    setSaving(true);
    try {
      await save({ googlePlaceId: googlePlaceId || null, primaryColor, secondaryColor, bgColor, logoUrl: logoUrl || null, lots });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || t("common.error"));
    } finally {
      setSaving(false);
    }
  }

  if (loading && !wheel) {
    return <div className="text-center py-12 text-gray-400">{t("common.loading")}</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">{t("dashboard.wheel.title")}</h2>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Colonne gauche — config */}
        <div className="space-y-5">
          {/* Google Place ID */}
          <div className="card space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              {t("dashboard.wheel.googlePlaceId")}
            </label>
            <input
              type="text"
              className="input-field"
              value={googlePlaceId}
              onChange={(e) => setGooglePlaceId(e.target.value)}
              placeholder="ChIJ..."
            />
            <p className="text-xs text-gray-400">{t("dashboard.wheel.googlePlaceIdHelp")}</p>
          </div>

          {/* Couleurs */}
          <div className="card space-y-4">
            <p className="text-sm font-semibold text-gray-700">{t("dashboard.wheel.colors")}</p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: t("dashboard.wheel.primaryColor"), value: primaryColor, set: setPrimaryColor },
                { label: t("dashboard.wheel.secondaryColor"), value: secondaryColor, set: setSecondaryColor },
                { label: t("dashboard.wheel.bgColor"), value: bgColor, set: setBgColor },
              ].map(({ label, value, set }) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <input
                    type="color"
                    value={value}
                    onChange={(e) => set(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
                  />
                  <span className="text-xs text-gray-500 text-center leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Logo URL */}
          <div className="card">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Logo URL</label>
            <input
              type="url"
              className="input-field"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://mon-site.com/logo.png"
            />
          </div>

          {/* Lots */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-700">{t("dashboard.wheel.lots")}</p>
              <div
                className={`text-sm font-semibold ${totalChance > 100 ? "text-red-500" : "text-green-600"}`}
              >
                {t("dashboard.wheel.totalChance")} : {totalChance}%
              </div>
            </div>

            {lots.map((lot, i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-3 space-y-2 bg-gray-50">
                <div className="flex gap-2 items-start">
                  <input
                    type="color"
                    value={lot.color || "#FF6B35"}
                    onChange={(e) => updateLot(i, "color", e.target.value)}
                    className="w-8 h-8 rounded border border-gray-200 cursor-pointer mt-0.5 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      className="input-field"
                      placeholder={t("dashboard.wheel.lotName")}
                      value={lot.name}
                      onChange={(e) => updateLot(i, "name", e.target.value)}
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        className="input-field w-24"
                        placeholder="%"
                        min={1}
                        max={100}
                        value={lot.chance}
                        onChange={(e) => updateLot(i, "chance", e.target.value)}
                      />
                      <span className="text-gray-500 self-center text-sm">%</span>
                    </div>
                    <textarea
                      className="input-field resize-none text-xs"
                      rows={2}
                      placeholder={t("dashboard.wheel.lotMailText")}
                      value={lot.mailText}
                      onChange={(e) => updateLot(i, "mailText", e.target.value)}
                    />
                  </div>
                  <button
                    onClick={() => removeLot(i)}
                    className="text-gray-400 hover:text-red-500 mt-1"
                    title="Supprimer"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}

            <button onClick={addLot} className="btn-secondary w-full text-sm py-2">
              + {t("dashboard.wheel.addLot")}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {saved && (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded-xl px-4 py-3 text-sm">
              ✅ {t("dashboard.wheel.savedSuccess")}
            </div>
          )}

          <button
            onClick={handleSave}
            className="btn-primary w-full"
            disabled={saving || totalChance > 100}
          >
            {saving ? t("common.loading") : t("common.save")}
          </button>
        </div>

        {/* Colonne droite — aperçu */}
        <div>
          <div className="card flex flex-col items-center gap-4">
            <p className="text-sm font-semibold text-gray-700">{t("dashboard.wheel.preview")}</p>
            <WheelCanvas
              lots={lots}
              primaryColor={primaryColor}
              bgColor={bgColor}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
