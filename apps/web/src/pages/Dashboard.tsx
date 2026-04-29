import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../store/auth";
import TabTapX from "../components/tabs/TabTapX";
import TabWheel from "../components/tabs/TabWheel";
import TabClients from "../components/tabs/TabClients";
import TabAccount from "../components/tabs/TabAccount";

type Tab = "tapx" | "wheel" | "clients" | "account";

const TABS: { key: Tab; icon: string }[] = [
  { key: "tapx", icon: "📡" },
  { key: "wheel", icon: "🎰" },
  { key: "clients", icon: "👥" },
  { key: "account", icon: "⚙️" },
];

export default function Dashboard() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>("tapx");
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-lg">
              🎰
            </div>
            <span className="font-extrabold text-gray-900 text-lg">TapX</span>
            {user?.companyName && (
              <span className="text-gray-400 text-sm hidden sm:inline">
                — {user.companyName}
              </span>
            )}
          </div>

          <button
            onClick={logout}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            {t("auth.logout")}
          </button>
        </div>

        {/* Onglets */}
        <nav className="max-w-5xl mx-auto px-4">
          <div className="flex gap-1 pb-0 -mb-px overflow-x-auto">
            {TABS.map(({ key, icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === key
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <span>{icon}</span>
                <span>{t(`dashboard.tabs.${key}`)}</span>
              </button>
            ))}
          </div>
        </nav>
      </header>

      {/* Contenu */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {activeTab === "tapx" && <TabTapX />}
        {activeTab === "wheel" && <TabWheel />}
        {activeTab === "clients" && <TabClients />}
        {activeTab === "account" && <TabAccount />}
      </main>
    </div>
  );
}
