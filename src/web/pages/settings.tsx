import { useEffect, useState } from "react";
import { get, post } from "../lib/api";

const DEFAULT_CONFIGS = [
  { key: "tmdb_api_key", label: "TMDB API Key", value: "8265bd1679663a7ea12ac168da84d2e8", type: "text", desc: "Chave da API do TMDB para buscar filmes e séries" },
  { key: "force_update_version", label: "Forçar Atualização (versão mínima)", value: "", type: "text", desc: "Ex: 2.1.0 — Usuários com versão menor serão obrigados a atualizar" },
  { key: "force_update_url", label: "URL de Download (forçar atualização)", value: "", type: "text", desc: "Link da nova versão do APK" },
  { key: "maintenance_mode", label: "Modo Manutenção", value: "false", type: "toggle", desc: "Exibe mensagem de manutenção no app" },
  { key: "maintenance_message", label: "Mensagem de Manutenção", value: "Estamos em manutenção. Volte em breve!", type: "text", desc: "" },
  { key: "player_timeout_ms", label: "Timeout do Player (ms)", value: "14000", type: "text", desc: "Tempo em ms para trocar para próxima fonte. Padrão: 14000" },
  { key: "max_sources_retry", label: "Máx. Tentativas por Fonte", value: "3", type: "text", desc: "Quantas vezes tenta cada fonte antes de passar pra próxima" },
  { key: "analytics_enabled", label: "Analytics Ativado", value: "true", type: "toggle", desc: "Habilitar/desabilitar rastreamento de eventos" },
  { key: "admob_app_id", label: "AdMob App ID", value: "", type: "text", desc: "ca-app-pub-XXXXXXXXXXXXX~XXXXXXXXXX" },
  { key: "banner_ad_unit_id", label: "Banner Ad Unit ID", value: "", type: "text", desc: "ca-app-pub-XXXXXXXXXXXXX/XXXXXXXXXX" },
  { key: "interstitial_ad_unit_id", label: "Interstitial Ad Unit ID", value: "", type: "text", desc: "" },
  { key: "rewarded_ad_unit_id", label: "Rewarded Ad Unit ID", value: "", type: "text", desc: "" },
  { key: "min_plays_before_ad", label: "Plays antes do Interstitial", value: "3", type: "text", desc: "Quantos plays antes de mostrar anúncio interstitial" },
  { key: "app_store_url", label: "URL Play Store", value: "", type: "text", desc: "Link do app na Play Store" },
  { key: "support_email", label: "Email de Suporte", value: "", type: "text", desc: "" },
  { key: "privacy_policy_url", label: "URL Política de Privacidade", value: "", type: "text", desc: "" },
];

export default function Settings() {
  const [configs, setConfigs] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminPassword, setAdminPassword] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    get("/config").then((data: any[]) => {
      const map: Record<string, string> = {};
      data.forEach((c: any) => { map[c.key] = c.value; });
      // Fill defaults
      DEFAULT_CONFIGS.forEach(d => { if (!(d.key in map)) map[d.key] = d.value; });
      setConfigs(map);
    }).catch(() => {
      const map: Record<string, string> = {};
      DEFAULT_CONFIGS.forEach(d => { map[d.key] = d.value; });
      setConfigs(map);
    }).finally(() => setLoading(false));
  }, []);

  const save = async (key: string, value: string) => {
    await post("/config", { key, value });
    setSaved(key);
    setTimeout(() => setSaved(null), 2000);
  };

  const saveAll = async () => {
    for (const [key, value] of Object.entries(configs)) {
      await post("/config", { key, value });
    }
    setSaved("all");
    setTimeout(() => setSaved(null), 2000);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" /></div>;

  const SECTIONS = [
    { title: "🔑 API & Autenticação", keys: ["tmdb_api_key"] },
    { title: "📱 App & Atualização", keys: ["force_update_version", "force_update_url", "maintenance_mode", "maintenance_message"] },
    { title: "▶️ Player", keys: ["player_timeout_ms", "max_sources_retry"] },
    { title: "📊 Analytics", keys: ["analytics_enabled"] },
    { title: "💰 AdMob", keys: ["admob_app_id", "banner_ad_unit_id", "interstitial_ad_unit_id", "rewarded_ad_unit_id", "min_plays_before_ad"] },
    { title: "📋 Informações do App", keys: ["app_store_url", "support_email", "privacy_policy_url"] },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">⚙️ Configurações</h1>
          <p className="text-gray-400 text-sm">Controle completo do comportamento do app</p>
        </div>
        <button onClick={saveAll} className="px-5 py-2.5 bg-red-600 hover:bg-red-700 rounded-lg text-sm text-white font-semibold transition-colors">
          {saved === "all" ? "✓ Salvo!" : "💾 Salvar Tudo"}
        </button>
      </div>

      {SECTIONS.map(section => (
        <div key={section.title} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-800 bg-gray-800/50">
            <h2 className="font-bold text-white text-sm">{section.title}</h2>
          </div>
          <div className="divide-y divide-gray-800">
            {section.keys.map(key => {
              const config = DEFAULT_CONFIGS.find(c => c.key === key)!;
              const isToggle = config.type === "toggle";
              const isKey = key.includes("key") || key.includes("id");

              return (
                <div key={key} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{config.label}</p>
                    {config.desc && <p className="text-xs text-gray-500 mt-0.5">{config.desc}</p>}
                  </div>
                  <div className="w-80 shrink-0">
                    {isToggle ? (
                      <button
                        onClick={() => {
                          const newVal = configs[key] === "true" ? "false" : "true";
                          setConfigs(c => ({ ...c, [key]: newVal }));
                          save(key, newVal);
                        }}
                        className={`relative w-12 h-6 rounded-full transition-colors ${configs[key] === "true" ? 'bg-red-600' : 'bg-gray-700'}`}
                      >
                        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${configs[key] === "true" ? 'translate-x-7' : 'translate-x-1'}`} />
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type={isKey && !showApiKey ? "password" : "text"}
                          value={configs[key] ?? ""}
                          onChange={e => setConfigs(c => ({ ...c, [key]: e.target.value }))}
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:border-red-500 focus:outline-none transition-colors"
                        />
                        {isKey && (
                          <button onClick={() => setShowApiKey(!showApiKey)} className="px-2 text-gray-500 hover:text-gray-300">
                            {showApiKey ? "🙈" : "👁"}
                          </button>
                        )}
                        <button onClick={() => save(key, configs[key] ?? "")} className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${saved === key ? 'bg-green-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}>
                          {saved === key ? "✓" : "OK"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* URL da API para o app */}
      <div className="bg-gray-900 rounded-xl border border-yellow-800/50 p-5">
        <h2 className="font-bold text-white mb-2">🔗 URL da API (para usar no app)</h2>
        <p className="text-xs text-gray-400 mb-3">Copie este endpoint e use no seu app React Native para buscar configurações remotas:</p>
        <div className="bg-gray-950 rounded-lg p-3">
          <code className="text-xs text-green-400">GET {window.location.origin}/api/config</code><br/>
          <code className="text-xs text-green-400">GET {window.location.origin}/api/sources</code><br/>
          <code className="text-xs text-green-400">GET {window.location.origin}/api/featured</code><br/>
          <code className="text-xs text-green-400">POST {window.location.origin}/api/track</code>
        </div>
      </div>
    </div>
  );
}
