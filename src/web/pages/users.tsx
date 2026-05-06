import { useEffect, useState } from "react";
import { get, patch, del } from "../lib/api";

export default function Users() {
  const [data, setData] = useState<{ users: any[]; total: number; page: number }>({ users: [], total: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [banModal, setBanModal] = useState<any>(null);
  const [banReason, setBanReason] = useState("");

  const load = (p = 1) => {
    get(`/users?page=${p}`).then(setData).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  const ban = async () => {
    await patch(`/users/${banModal.id}/ban`, { banned: true, banReason });
    setBanModal(null);
    setBanReason("");
    load(page);
  };

  const unban = async (id: string) => {
    await patch(`/users/${id}/ban`, { banned: false, banReason: null });
    load(page);
  };

  const remove = async (id: string) => {
    if (!confirm("Remover usuário?")) return;
    await del(`/users/${id}`);
    load(page);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">👥 Usuários</h1>
          <p className="text-gray-400 text-sm">{data.total.toLocaleString()} dispositivos registrados</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full" /></div>
      ) : data.users.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-3">👥</p>
          <p>Nenhum usuário registrado ainda.</p>
          <p className="text-sm mt-1">Os usuários aparecem aqui quando o app enviar eventos de rastreamento.</p>
        </div>
      ) : (
        <>
          <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">DEVICE ID</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">PLATAFORMA</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">VERSÃO</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">SESSÕES</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">ÚLTIMO ACESSO</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400">STATUS</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-gray-300">{user.id.slice(0, 16)}...</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-400">{user.platform === "android" ? "🤖" : "🍎"} {user.platform}</span>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs text-gray-400">{user.appVersion ?? "—"}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-bold text-white">{user.totalSessions ?? 0}</span></td>
                    <td className="px-4 py-3"><span className="text-xs text-gray-500">{user.lastSeen?.slice(0, 16).replace("T", " ")}</span></td>
                    <td className="px-4 py-3">
                      {user.banned
                        ? <span className="text-xs bg-red-900/50 text-red-400 px-2 py-1 rounded-full">Banido</span>
                        : <span className="text-xs bg-green-900/50 text-green-400 px-2 py-1 rounded-full">Ativo</span>
                      }
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        {user.banned ? (
                          <button onClick={() => unban(user.id)} className="text-xs text-green-400 hover:text-green-300">Desbanir</button>
                        ) : (
                          <button onClick={() => setBanModal(user)} className="text-xs text-red-400 hover:text-red-300">Banir</button>
                        )}
                        <button onClick={() => remove(user.id)} className="text-xs text-gray-600 hover:text-red-400">Remover</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-500">Mostrando {((page - 1) * 50) + 1}-{Math.min(page * 50, data.total)} de {data.total}</p>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 rounded-lg text-xs text-white transition-colors">← Anterior</button>
              <button disabled={page * 50 >= data.total} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 rounded-lg text-xs text-white transition-colors">Próxima →</button>
            </div>
          </div>
        </>
      )}

      {/* Ban Modal */}
      {banModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 w-full max-w-md">
            <h2 className="font-bold text-white text-lg mb-2">🚫 Banir Usuário</h2>
            <p className="text-sm text-gray-400 mb-4">Device: <span className="font-mono text-gray-300">{banModal.id.slice(0, 20)}...</span></p>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Motivo do ban</label>
              <input value={banReason} onChange={e => setBanReason(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" placeholder="Abuso, spam, etc." />
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setBanModal(null)} className="flex-1 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300">Cancelar</button>
              <button onClick={ban} className="flex-1 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm text-white font-semibold">Banir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
