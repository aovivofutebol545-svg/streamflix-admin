import { useEffect, useState } from "react";
import { get } from "../lib/api";

interface Stats {
  users: { total: number; today: number; week: number; banned: number };
  events: { total: number; errors: number; plays: number };
  ads: { active: number };
  recentEvents: any[];
  topErrors: any[];
}

function StatCard({ icon, label, value, sub, color = "red" }: any) {
  const colors: any = {
    red: "from-red-600/20 to-red-900/10 border-red-800/50",
    blue: "from-blue-600/20 to-blue-900/10 border-blue-800/50",
    green: "from-green-600/20 to-green-900/10 border-green-800/50",
    yellow: "from-yellow-600/20 to-yellow-900/10 border-yellow-800/50",
    purple: "from-purple-600/20 to-purple-900/10 border-purple-800/50",
  };
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-5`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{value?.toLocaleString()}</p>
          {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    get("/stats").then(setStats).catch(console.error).finally(() => setLoading(false));
  }, []);

  const EVENT_COLORS: any = {
    app_open: "bg-blue-500",
    play: "bg-green-500",
    error: "bg-red-500",
    search: "bg-yellow-500",
    source_fail: "bg-orange-500",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm">Visão geral do Streamflix Free</p>
        </div>
        <button
          onClick={() => { setLoading(true); get("/stats").then(setStats).finally(() => setLoading(false)); }}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors"
        >
          🔄 Atualizar
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="👥" label="Total Usuários" value={stats?.users.total} sub={`${stats?.users.banned} banidos`} color="blue" />
        <StatCard icon="📱" label="Ativos Hoje" value={stats?.users.today} sub="últimas 24h" color="green" />
        <StatCard icon="📅" label="Ativos 7 Dias" value={stats?.users.week} color="purple" />
        <StatCard icon="▶️" label="Total Plays" value={stats?.events.plays} sub="desde o início" color="red" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon="⚠️" label="Total Erros" value={stats?.events.errors} color="yellow" />
        <StatCard icon="📊" label="Total Eventos" value={stats?.events.total} color="blue" />
        <StatCard icon="🎯" label="Anúncios Ativos" value={stats?.ads.active} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Events */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-bold text-white mb-4">📋 Eventos Recentes</h2>
          {stats?.recentEvents.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">Nenhum evento ainda.<br/>Integre o SDK no app para rastrear.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {stats?.recentEvents.map((event: any) => (
                <div key={event.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800">
                  <span className={`w-2 h-2 rounded-full ${EVENT_COLORS[event.type] ?? 'bg-gray-500'}`} />
                  <span className="text-xs font-mono text-gray-400 w-24 shrink-0">{event.type}</span>
                  <span className="text-xs text-gray-500 truncate flex-1">{event.payload}</span>
                  <span className="text-xs text-gray-600 shrink-0">{event.createdAt?.slice(11, 16)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Errors */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-bold text-white mb-4">🔥 Erros Frequentes</h2>
          {!stats?.topErrors.length ? (
            <p className="text-gray-500 text-sm text-center py-8">Sem erros registrados. 🎉</p>
          ) : (
            <div className="space-y-3">
              {stats?.topErrors.map((err: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-300 truncate">{err.payload ?? "Unknown"}</p>
                  </div>
                  <span className="text-xs font-bold text-red-400">{err.count}x</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SDK Integration Guide */}
      <div className="bg-gray-900 rounded-xl border border-yellow-800/50 p-5">
        <h2 className="font-bold text-white mb-2">📡 Integração com o App</h2>
        <p className="text-gray-400 text-sm mb-3">Para rastrear usuários e eventos, adicione este código no seu app React Native:</p>
        <pre className="bg-gray-950 rounded-lg p-4 text-xs text-green-400 overflow-x-auto">{`// No App.tsx, ao iniciar:
const trackEvent = async (type, payload = {}) => {
  await fetch('SEU_PAINEL_URL/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      deviceId: await getUniqueId(),
      type,       // 'app_open' | 'play' | 'search' | 'error'
      payload,
      platform: Platform.OS,
      appVersion: '2.0.0',
    }),
  });
};

// Uso:
trackEvent('app_open');
trackEvent('play', { tmdbId: 123, title: 'Nome do Filme' });
trackEvent('error', { message: 'source_failed', source: 'vidsrc' });`}</pre>
      </div>
    </div>
  );
}
