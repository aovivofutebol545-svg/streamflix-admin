import { useEffect, useState } from "react";
import { get, post, patch, del } from "../lib/api";

const AD_TYPES = ["banner", "interstitial", "rewarded"];
const AD_PROVIDERS = ["admob", "custom", "none"];
const AD_POSITIONS = ["home_top", "home_bottom", "player_before", "player_after", "details_bottom", "search_top"];

export default function Ads() {
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", type: "banner", provider: "admob", unitId: "", imageUrl: "", linkUrl: "", position: "home_bottom", enabled: true, startDate: "", endDate: "" });

  const load = () => get("/ads").then(setAds).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const toggle = async (ad: any) => {
    await patch(`/ads/${ad.id}`, { enabled: !ad.enabled });
    load();
  };

  const save = async () => {
    if (editing) {
      await patch(`/ads/${editing.id}`, form);
    } else {
      await post("/ads", form);
    }
    setModal(false);
    setEditing(null);
    load();
  };

  const remove = async (id: number) => {
    if (!confirm("Remover este anúncio?")) return;
    await del(`/ads/${id}`);
    load();
  };

  const openEdit = (ad: any) => {
    setEditing(ad);
    setForm({ name: ad.name, type: ad.type, provider: ad.provider, unitId: ad.unitId ?? "", imageUrl: ad.imageUrl ?? "", linkUrl: ad.linkUrl ?? "", position: ad.position ?? "home_bottom", enabled: ad.enabled, startDate: ad.startDate ?? "", endDate: ad.endDate ?? "" });
    setModal(true);
  };

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", type: "banner", provider: "admob", unitId: "", imageUrl: "", linkUrl: "", position: "home_bottom", enabled: true, startDate: "", endDate: "" });
    setModal(true);
  };

  const totalImpressions = ads.reduce((acc, a) => acc + (a.impressions ?? 0), 0);
  const totalClicks = ads.reduce((acc, a) => acc + (a.clicks ?? 0), 0);
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">🎯 Anúncios</h1>
          <p className="text-gray-400 text-sm">Gerencie banners, interstitials e anúncios recompensados</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm text-white font-semibold transition-colors">
          + Novo Anúncio
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <p className="text-xs text-gray-400">Impressões Total</p>
          <p className="text-2xl font-bold text-white">{totalImpressions.toLocaleString()}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <p className="text-xs text-gray-400">Cliques Total</p>
          <p className="text-2xl font-bold text-white">{totalClicks.toLocaleString()}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <p className="text-xs text-gray-400">CTR Médio</p>
          <p className="text-2xl font-bold text-white">{ctr}%</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" /></div>
      ) : (
        <div className="space-y-3">
          {ads.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-4xl mb-3">🎯</p>
              <p>Nenhum anúncio configurado.</p>
              <p className="text-sm mt-1">Adicione banners AdMob ou links personalizados.</p>
            </div>
          )}
          {ads.map((ad) => (
            <div key={ad.id} className={`flex items-center gap-4 p-4 rounded-xl border ${ad.enabled ? 'bg-gray-900 border-gray-800' : 'bg-gray-950 border-gray-900 opacity-50'}`}>
              <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-lg">
                {ad.type === "banner" ? "📐" : ad.type === "interstitial" ? "📺" : "🎁"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-white">{ad.name}</p>
                  <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">{ad.type}</span>
                  <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">{ad.provider}</span>
                  {ad.enabled ? <span className="text-xs bg-green-900/50 text-green-400 px-2 py-0.5 rounded-full">Ativo</span> : <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full">Inativo</span>}
                </div>
                <div className="flex gap-4 mt-1">
                  <span className="text-xs text-gray-500">{ad.position}</span>
                  <span className="text-xs text-blue-400">{ad.impressions?.toLocaleString()} impressões</span>
                  <span className="text-xs text-green-400">{ad.clicks?.toLocaleString()} cliques</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggle(ad)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${ad.enabled ? 'bg-yellow-900/30 text-yellow-400 hover:bg-yellow-900/50' : 'bg-green-900/30 text-green-400 hover:bg-green-900/50'}`}>
                  {ad.enabled ? "Pausar" : "Ativar"}
                </button>
                <button onClick={() => openEdit(ad)} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs text-gray-300 transition-colors">Editar</button>
                <button onClick={() => remove(ad.id)} className="px-3 py-1.5 bg-red-900/30 hover:bg-red-900/50 rounded-lg text-xs text-red-400 transition-colors">Remover</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="font-bold text-white text-lg mb-5">{editing ? "Editar Anúncio" : "Novo Anúncio"}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Nome</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" placeholder="Banner Home" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Tipo</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white">
                    {AD_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Provider</label>
                  <select value={form.provider} onChange={e => setForm(f => ({ ...f, provider: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white">
                    {AD_PROVIDERS.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Posição no App</label>
                <select value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white">
                  {AD_POSITIONS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              {form.provider === "admob" && (
                <div>
                  <label className="block text-xs text-gray-400 mb-1">AdMob Unit ID</label>
                  <input value={form.unitId} onChange={e => setForm(f => ({ ...f, unitId: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white font-mono" placeholder="ca-app-pub-XXXXX/XXXXX" />
                </div>
              )}
              {form.provider === "custom" && (
                <>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">URL da Imagem</label>
                    <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" placeholder="https://..." />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">URL de Destino</label>
                    <input value={form.linkUrl} onChange={e => setForm(f => ({ ...f, linkUrl: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" placeholder="https://..." />
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Data Início</label>
                  <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Data Fim</label>
                  <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(false)} className="flex-1 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors">Cancelar</button>
              <button onClick={save} className="flex-1 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm text-white font-semibold transition-colors">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
