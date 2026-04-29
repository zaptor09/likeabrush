import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";

interface ClientRow {
  id: string;
  email: string;
  phone: string | null;
  lotName: string;
  status: "pending" | "used" | "expired";
  createdAt: string;
  tapx: { label: string };
}

export default function TabClients() {
  const { t } = useTranslation();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await api.get<ClientRow[]>("/clients");
        setClients(data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function statusBadge(status: ClientRow["status"]) {
    const classes: Record<ClientRow["status"], string> = {
      pending: "badge-pending",
      used: "badge-used",
      expired: "badge-expired",
    };
    return (
      <span className={classes[status]}>
        {t(`dashboard.clients.statuses.${status}`)}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{t("dashboard.clients.title")}</h2>
        <span className="text-sm text-gray-500">{clients.length} participants</span>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">{t("common.loading")}</div>
      ) : clients.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <div className="text-5xl mb-3">👥</div>
          <p>{t("dashboard.clients.empty")}</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">
                    {t("dashboard.clients.email")}
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">
                    {t("dashboard.clients.phone")}
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">
                    {t("dashboard.clients.lot")}
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">
                    {t("dashboard.clients.card")}
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">
                    {t("dashboard.clients.status")}
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">
                    {t("dashboard.clients.date")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c, i) => (
                  <tr
                    key={c.id}
                    className={`border-b border-gray-50 ${i % 2 === 0 ? "" : "bg-gray-50/50"}`}
                  >
                    <td className="px-4 py-3 text-gray-700">{c.email}</td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">
                      {c.phone || "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">{c.lotName}</td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                      {c.tapx.label}
                    </td>
                    <td className="px-4 py-3">{statusBadge(c.status)}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell">
                      {new Date(c.createdAt).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
