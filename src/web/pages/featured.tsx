import { useEffect, useState } from "react";
import { get, post, patch, del } from "../lib/api";

const SECTIONS = ["hero", "trending", "editors_pick", "must_watch", "new_releases", "top_rated"];

export default function Featured() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ tmdbId: "", mediaType: "movie", title: "", posterPath: "", backdropPath: "", section: "hero", priority: 0, enabled: true });
  const [tmdbSearch, setTmdbSearch] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const load = () => get("/featured/all").then(setItems).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const searchTMDB = async () => {
    if (!tmdbSearch) return;
    const res = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=8265bd1679663a7ea12ac168da84d2e8&query=${encodeURIComponent(tmdbSearch)}&language=pt-BR`);
    const data = await res.json();
    setSearchResults(data.results?.slice(0, 6) ?? []);
  };

  const selectTMDB = (item: any) => {
    setForm(f => ({
      ...f,
      tmdbId: String(item.id),
      mediaType: item.media_type === "tv" ? "tv" : "movie",
      title: item.title || item.name || "",
      posterPath: item.poster_path ?? "",
      backdropPath: item.backdrop_path ?? "",
    }));
    setSearchResults([]);
    setTmdbSearch("");
  };

  const toggle = async (item: any) => {
    await patch(`/featured/${item.id}`, { enabled: !item.enabled });
    load();
  };

  const save = async () => {
    const payload = { ...form, tmdbId: parseInt(form.tmdbId as any), priority: parseInt(form.priority as any) };
    if (editing) {
      await patch(`/featured/${editing.id}`, payload);
    } else {
      await post("/featured", payload);
    }
    setModal(false);
    setEditing(null);
    load();
  };

  const remove = async (id: number) => {
    if (!confirm("Remover do destaque?")) return;
    await del(`/featured/${id}`);
    load();
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({ tmdbId: String(item.tmdbId), mediaType: item.mediaType, title: item.title, posterPath: item.posterPath ?? "", backdropPath: item.backdropPath ?? "", section: item.section, priority: item.priority, enabled: item.enabled });
    setModal(true);
  };

  const grouped = SECTIONS.reduce((acc: any, s) => {
    acc[s] = items.filter(i => i.section === s);
    return acc;
  }, {});

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">🎬 Conteúdo em Destaque</h1>
          <p className="text-gray-400 text-sm">Curadoria manual de filmes e séries</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ tmdbId: "", mediaType: "movie", title: "", posterPath: "", backdropPath: "", section: "hero", priority: 0, enabled: true }); setModal(true); }} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm text-white font-semibold transition-colors">
          + Adicionar
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" /></div>
      ) : (
        <div className="space-y-8">
          {SECTIONS.map(section => (
            grouped[section]?.length > 0 && (
              <div key={section}>
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">{section.replace("_", " ")}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {grouped[section].map((item: any) => (
                    <div key={item.id} className={`relative rounded-xl overflow-hidden border ${item.enabled ? 'border-gray-700' : 'border-gray-900 opacity-50'} group`}>
                      {item.posterPath ? (
                        <img src={`https://image.tmdb.org/t/p/w300${item.posterPath}`} alt={item.title} className="w-full aspect-[2/3] object-cover" />
                      ) : (
                        <div className="w-full aspect-[2/3] bg-gray-800 flex items-center justify-center text-gray-500 text-xs text-center p-2">{item.title}</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 gap-1">
                        <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                        <div className="flex gap-1">
                          <button onClick={() => toggle(item)} className="flex-1 py-1 bg-yellow-600/80 rounded text-xs text-white">{item.enabled ? "Off" : "On"}</button>
                          <button onClick={() => openEdit(item)} className="flex-1 py-1 bg-blue-600/80 rounded text-xs text-white">Edit</button>
                          <button onClick={() => remove(item.id)} className="flex-1 py-1 bg-red-600/80 rounded text-xs text-white">Del</button>
                        </div>
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${item.mediaType === 'tv' ? 'bg-blue-600' : 'bg-red-600'} text-white`}>{item.mediaType}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
          {items.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-4xl mb-3">🎬</p>
              <p>Nenhum conteúdo em destaque ainda.</p>
              <p className="text-sm mt-1">Busque por um filme ou série para adicionar.</p>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="font-bold text-white text-lg mb-5">{editing ? "Editar" : "Adicionar Destaque"}</h2>
            <div className="space-y-4">
              {/* Search TMDB */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">Buscar no TMDB</label>
                <div className="flex gap-2">
                  <input value={tmdbSearch} onChange={e => setTmdbSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && searchTMDB()} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" placeholder="Nome do filme ou série..." />
                  <button onClick={searchTMDB} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white">Buscar</button>
                </div>
                {searchResults.length > 0 && (
                  <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                    {searchResults.map((r: any) => (
                      <button key={r.id} onClick={() => selectTMDB(r)} className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 text-left">
                        {r.poster_path && <img src={`https://image.tmdb.org/t/p/w92${r.poster_path}`} className="w-8 h-12 object-cover rounded" />}
                        <div>
                          <p className="text-sm text-white">{r.title || r.name}</p>
                          <p className="text-xs text-gray-500">{r.media_type} · {(r.release_date || r.first_air_date || "").slice(0,4)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {form.tmdbId && (
                <div className="p-3 bg-gray-800 rounded-lg text-sm text-green-400">
                  ✓ Selecionado: <strong>{form.title}</strong> (ID: {form.tmdbId})
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Seção</label>
                  <select value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white">
                    {SECTIONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Prioridade</label>
                  <input type="number" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: parseInt(e.target.value) }))} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { setModal(false); setSearchResults([]); }} className="flex-1 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors">Cancelar</button>
              <button onClick={save} disabled={!form.tmdbId && !editing} className="flex-1 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-40 rounded-lg text-sm text-white font-semibold transition-colors">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
