import { useEffect, useState } from "react";
import { get, post, patch, del } from "../lib/api";

const DEFAULT_SOURCES = [
  { id: "vidsrc_to", name: "VidSrc.to", emoji: "🎬", enabled: true, priority: 0, movieUrl: "https://vidsrc.to/embed/movie/{id}", tvUrl: "https://vidsrc.to/embed/tv/{id}/{s}/{e}" },
  { id: "vidsrc_me", name: "VidSrc.me", emoji: "🎥", enabled: true, priority: 1, movieUrl: "https://vidsrc.me/embed/movie?tmdb={id}", tvUrl: "https://vidsrc.me/embed/tv?tmdb={id}&season={s}&episode={e}" },
  { id: "2embed", name: "2Embed", emoji: "▶️", enabled: true, priority: 2, movieUrl: "https://www.2embed.cc/embed/{id}", tvUrl: "https://www.2embed.cc/embedtv/{id}&s={s}&e={e}" },
  { id: "superembed", name: "SuperEmbed", emoji: "⚡", enabled: true, priority: 3, movieUrl: "https://multiembed.mov/?video_id={id}&tmdb=1", tvUrl: "https://multiembed.mov/?video_id={id}&tmdb=1&s={s}&e={e}" },
  { id: "embedsu", name: "Embed.su", emoji: "🔥", enabled: true, priority: 4, movieUrl: "https://embed.su/embed/movie/{id}", tvUrl: "https://embed.su/embed/tv/{id}/{s}/{e}" },
];

export default function Sources() {
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ id: "", name: "", emoji: "🎬", movieUrl: "", tvUrl: "", priority: 0 });

  const load = () => get("/sources").then(setSources).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const seedDefaults = async () => {
    for (const s of DEFAULT_SOURCES) {
      await post("/sources", s);
    }
    load();
  };

  const toggle = async (source: any) => {
    await patch(`/sources/${source.id}`, { enabled: !source.enabled });
    load();
  };

  const save = async () => {
    if (editing) {
      await patch(`/sources/${editing.id}`, form);
    } else {
      await post("/sources", form);
    }
    setModal(false);
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Remover esta fonte?")) return;
    await del(`/sources/${id}`);
    load();
  };

  const openEdit = (s: any) => {
    setEditing(s);
    setForm({ id: s.id, name: s.name, emoji: s.emoji, movieUrl: s.movieUrl, tvUrl: s.tvUrl, priority: s.priority });
    setModal(true);
  };

  const openNew = () => {
    setEditing(null);
    setForm({ id: "", name: "", emoji: "🎬", movieUrl: "", tvUrl: "", priority: 0 });
    setModal(true);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">🔧 Player Sources</h1>
          <p className="text-gray-400 text-sm">Gerencie as fontes de streaming do app</p>
        </div>
        <div className="flex gap-3">
          {sources.length === 0 && (
            <button onClick={seedDefaults} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-white transition-colors">
              📥 Importar padrões
            </button>
          )}
          <button onClick={openNew} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm text-white font-semibold transition-colors">
            + Nova Fonte
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" /></div>
      ) : (
        <div className="space-y-3">
          {sources.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-4xl mb-3">🔧</p>
              <p>Nenhuma fonte configurada.</p>
              <p className="text-sm">Clique em "Importar padrões" para adicionar as 5 fontes principais.</p>
            </div>
          )}
          {sources.map((s, i) => (
            <div key={s.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${s.enabled ? 'bg-gray-900 border-gray-800' : 'bg-gray-950 border-gray-900 opacity-50'}`}>
              <span className="text-xl w-8 text-center">{s.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-white">{s.name}</p>
                  <span className="text-xs text-gray-500">#{s.priority}</span>
                  {s.enabled ? <span className="text-xs bg-green-900/50 text-green-400 px-2 py-0.5 rounded-full">Ativo</span> : <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full">Inativo</span>}
                </div>
                <p className="text-xs text-gray-500 truncate mt-0.5">{s.movieUrl}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggle(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${s.enabled ? 'bg-yellow-900/30 text-yellow-400 hover:bg-yellow-900/50' : 'bg-green-900/30 text-green-400 hover:bg-green-900/50'}`}>
                  {s.enabled ? "Desativar" : "Ativar"}
                </button>
                <button onClick={() => openEdit(s)} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs text-gray-300 transition-colors">Editar</button>
                <button onClick={() => remove(s.id)} className="px-3 py-1.5 bg-red-900/30 hover:bg-red-900/50 rounded-lg text-xs text-red-400 transition-colors">Remover</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 w-full max-w-lg">
            <h2 className="font-bold text-white text-lg mb-5">{editing ? "Editar Fonte" : "Nova Fonte"}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">ID único</label>
                  <input value={form.id} onChange={e => setForm(f => ({ ...f, id: e.target.value }))} disabled={!!editing} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white disabled:opacity-50" placeholder="vidsrc_to" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Emoji</label>
                  <input value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Nome</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" placeholder="VidSrc.to" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Prioridade</label>
                  <input type="number" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: parseInt(e.target.value) }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">URL Filmes <span className="text-gray-600">(use {"{id}"} para TMDB ID)</span></label>
                <input value={form.movieUrl} onChange={e => setForm(f => ({ ...f, movieUrl: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white font-mono" placeholder="https://vidsrc.to/embed/movie/{id}" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">URL Séries <span className="text-gray-600">(use {"{id}"}, {"{s}"}, {"{e}"})</span></label>
                <input value={form.tvUrl} onChange={e => setForm(f => ({ ...f, tvUrl: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white font-mono" placeholder="https://vidsrc.to/embed/tv/{id}/{s}/{e}" />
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
