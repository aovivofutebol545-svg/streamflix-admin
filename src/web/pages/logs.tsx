import { useEffect, useState } from "react";
import { get } from "../lib/api";

const EVENT_TYPES = ["", "app_open", "play", "search", "error", "source_fail"];
const TYPE_COLORS: any = {
  app_open: "text-blue-400 bg-blue-900/30",
  play: "text-green-400 bg-green-900/30",
  search: "text-yellow-400 bg-yellow-900/30",
  error: "text-red-400 bg-red-900/30",
  source_fail: "text-orange-400 bg-orange-900/30",
};

export default function Logs() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const load = () => {
    const q = filter ? `?type=${filter}&page=${page}` : `?page=${page}`;
    get(`/events${q}`).then(setEvents).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { setLoading(true); load(); }, [filter, page]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, filter]);

  const parsePayload = (payload: string) => {
    try { return JSON.stringify(JSON.parse(payload), null, 2); }
    catch { return payload; }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">⚠️ Logs de Eventos</h1>
          <p className="text-gray-400 text-sm">Todos os eventos rastreados do app</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
            <input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} className="rounded" />
            Auto-refresh 5s
          </label>
          <button onClick={load} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors">🔄 Atualizar</button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {EVENT_TYPES.map(t => (
          <button key={t} onClick={() => { setFilter(t); setPage(1); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === t ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
            {t || "Todos"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" /></div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-3">📋</p>
          <p>Nenhum evento encontrado.</p>
          <p className="text-sm mt-1">Integre o SDK de rastreamento no app para ver logs aqui.</p>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">TIPO</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">DEVICE</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">PLATAFORMA</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">PAYLOAD</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">DATA</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${TYPE_COLORS[event.type] ?? 'text-gray-400 bg-gray-800'}`}>{event.type}</span>
                  </td>
                  <td className="px-4 py-3"><span className="text-xs font-mono text-gray-500">{event.deviceId?.slice(0, 10) ?? "—"}</span></td>
                  <td className="px-4 py-3"><span className="text-xs text-gray-400">{event.platform ?? "—"}</span></td>
                  <td className="px-4 py-3 max-w-xs">
                    <span className="text-xs text-gray-400 truncate block">{event.payload?.slice(0, 80) ?? "—"}</span>
                  </td>
                  <td className="px-4 py-3"><span className="text-xs text-gray-500 whitespace-nowrap">{event.createdAt?.slice(0, 16).replace("T", " ")}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {events.length > 0 && (
        <div className="flex justify-end gap-2 mt-4">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 rounded-lg text-xs text-white transition-colors">← Anterior</button>
          <span className="px-3 py-1.5 text-xs text-gray-400">Página {page}</span>
          <button disabled={events.length < 50} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 rounded-lg text-xs text-white transition-colors">Próxima →</button>
        </div>
      )}
    </div>
  );
}
