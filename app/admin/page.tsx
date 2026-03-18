"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import { getUser } from "@/lib/auth";
import {
  adminGetUsers, adminUpdateUser, adminDeleteUser,
  adminGetConfig, adminUpdateConfig,
  adminGetDoacoes, adminGetVendas, adminGetStats,
  adminCreateProduct, adminUpdateProduct, adminDeleteProduct,
  listProdutos,
} from "@/lib/api";

type Tab = "dashboard" | "usuarios" | "config" | "doacoes" | "vendas" | "produtos";

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [config, setConfig] = useState<Record<string, unknown>>({ system_prompt: "", consultations_per_donation: 3, min_donation_amount: 10 });
  const [doacoes, setDoacoes] = useState<Record<string, unknown>[]>([]);
  const [vendas, setVendas] = useState<Record<string, unknown>[]>([]);
  const [produtos, setProdutos] = useState<Record<string, unknown>[]>([]);
  const [newProduct, setNewProduct] = useState({ title: "", description: "", price: "", type: "ebook", file_url: "", thumbnail_url: "", preview_text: "" });
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u || !u.is_admin) { router.push("/"); return; }
    loadAll();
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [s, u, c, d, v, p] = await Promise.all([
        adminGetStats(), adminGetUsers(), adminGetConfig(),
        adminGetDoacoes(), adminGetVendas(), listProdutos(),
      ]);
      setStats(s); setUsers(u); setConfig(c);
      setDoacoes(d); setVendas(v); setProdutos(p);
    } catch { toast.error("Erro ao carregar dados"); }
  }, []);

  const handleDeleteUser = async (id: number) => {
    if (!confirm("Remover este usuário?")) return;
    await adminDeleteUser(id);
    setUsers((prev) => prev.filter((u) => (u as { id: number }).id !== id));
    toast.success("Usuário removido");
  };

  const handleGrantCredits = async (id: number) => {
    const n = prompt("Quantas consultas adicionar?");
    if (!n || isNaN(Number(n))) return;
    const user = users.find((u) => (u as { id: number }).id === id) as { id: number; consultations_remaining: number };
    await adminUpdateUser(id, { consultations_remaining: user.consultations_remaining + Number(n) });
    toast.success("Créditos adicionados");
    const updated = await adminGetUsers();
    setUsers(updated);
  };

  const handleSaveConfig = async () => {
    setSavingConfig(true);
    try {
      await adminUpdateConfig(config);
      toast.success("Configuração salva");
    } catch { toast.error("Erro ao salvar"); }
    finally { setSavingConfig(false); }
  };

  const handleCreateProduct = async () => {
    if (!newProduct.title || !newProduct.price) { toast.error("Título e preço são obrigatórios"); return; }
    await adminCreateProduct({ ...newProduct, price: parseFloat(newProduct.price) });
    toast.success("Produto criado");
    setNewProduct({ title: "", description: "", price: "", type: "ebook", file_url: "", thumbnail_url: "", preview_text: "" });
    const p = await listProdutos();
    setProdutos(p);
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Remover produto?")) return;
    await adminDeleteProduct(id);
    setProdutos((prev) => prev.filter((p) => (p as { id: number }).id !== id));
    toast.success("Produto removido");
  };

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "dashboard", label: "Dashboard", icon: "dashboard" },
    { key: "usuarios", label: "Usuários", icon: "group" },
    { key: "config", label: "Config IA", icon: "smart_toy" },
    { key: "doacoes", label: "Doações", icon: "volunteer_activism" },
    { key: "vendas", label: "Vendas", icon: "receipt_long" },
    { key: "produtos", label: "Produtos", icon: "menu_book" },
  ];

  return (
    <>
      <div className="ambient-top" />
      <div className="ambient-right" />
      <div className="relative flex flex-col min-h-screen">
        <Navbar />
        <div className="z-content flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 72px)" }}>

          {/* Sidebar */}
          <aside className="w-56 flex-shrink-0 border-r border-[rgba(242,208,13,0.1)] bg-[#0e0c07] p-4 flex flex-col gap-1">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#4a4535" }}>Administração</p>
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${tab === t.key ? "bg-[rgba(242,208,13,0.1)] text-gold" : ""}`}
                style={{ color: tab === t.key ? "#f2d00d" : "#7a7460" }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "1rem" }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </aside>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-8">

            {/* Dashboard */}
            {tab === "dashboard" && (
              <div className="flex flex-col gap-6">
                <h2 className="cinzel text-2xl font-bold text-white">Dashboard</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Usuários", value: stats.total_users, icon: "group" },
                    { label: "Consultas", value: stats.total_consultations, icon: "chat_bubble" },
                    { label: "Doações", value: stats.total_donations, icon: "volunteer_activism" },
                    { label: "Receita Total", value: `R$ ${Number(stats.total_revenue || 0).toFixed(2)}`, icon: "payments" },
                  ].map((s) => (
                    <div key={s.label} className="card p-5 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-widest" style={{ color: "#4a4535" }}>{s.label}</span>
                        <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "1.2rem" }}>{s.icon}</span>
                      </div>
                      <p className="cinzel text-2xl font-bold text-white">{s.value ?? "—"}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Usuários */}
            {tab === "usuarios" && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="cinzel text-2xl font-bold text-white">Usuários</h2>
                  <input className="input-gold w-60" placeholder="Buscar por nome ou e-mail..."
                    value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
                </div>
                <div className="card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[rgba(242,208,13,0.08)]">
                        {["Nome", "E-mail", "Consultas", "Admin", "Ações"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-widest" style={{ color: "#4a4535" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.filter((u: Record<string, unknown>) =>
                        !userSearch ||
                        String(u.name).toLowerCase().includes(userSearch.toLowerCase()) ||
                        String(u.email).toLowerCase().includes(userSearch.toLowerCase())
                      ).map((u: Record<string, unknown>) => (
                        <tr key={String(u.id)} className="border-b border-[rgba(242,208,13,0.05)] hover:bg-[rgba(255,255,255,0.02)]">
                          <td className="px-4 py-3" style={{ color: "#c8be9a" }}>{String(u.name)}</td>
                          <td className="px-4 py-3" style={{ color: "#7a7460" }}>{String(u.email)}</td>
                          <td className="px-4 py-3 text-gold font-bold">{String(u.consultations_remaining)}</td>
                          <td className="px-4 py-3">
                            {u.is_admin ? <span className="badge" style={{ fontSize: "0.6rem" }}>Admin</span> : null}
                          </td>
                          <td className="px-4 py-3 flex gap-2">
                            <button onClick={() => handleGrantCredits(u.id as number)} className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem" }}>
                              <span className="material-symbols-outlined" style={{ fontSize: "0.8rem" }}>add</span> Créditos
                            </button>
                            <button onClick={() => handleDeleteUser(u.id as number)} className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", borderColor: "rgba(239,68,68,0.3)", color: "#ef4444" }}>
                              <span className="material-symbols-outlined" style={{ fontSize: "0.8rem" }}>delete</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Config IA */}
            {tab === "config" && (
              <div className="flex flex-col gap-5 max-w-2xl">
                <h2 className="cinzel text-2xl font-bold text-white">Configuração da IA</h2>
                <div>
                  <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ color: "#7a7460" }}>System Prompt do Oráculo</label>
                  <textarea
                    className="input-gold" rows={12}
                    value={String(config.system_prompt || "")}
                    onChange={(e) => setConfig({ ...config, system_prompt: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ color: "#7a7460" }}>Consultas por doação</label>
                    <input type="number" min={1} className="input-gold"
                      value={String(config.consultations_per_donation)}
                      onChange={(e) => setConfig({ ...config, consultations_per_donation: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ color: "#7a7460" }}>Valor mínimo de doação (R$)</label>
                    <input type="number" min={1} step="0.01" className="input-gold"
                      value={String(config.min_donation_amount)}
                      onChange={(e) => setConfig({ ...config, min_donation_amount: Number(e.target.value) })} />
                  </div>
                </div>
                <button onClick={handleSaveConfig} disabled={savingConfig} className="btn-primary w-fit">
                  <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>save</span>
                  {savingConfig ? "Salvando..." : "Salvar Configuração"}
                </button>
              </div>
            )}

            {/* Doações */}
            {tab === "doacoes" && (
              <div className="flex flex-col gap-4">
                <h2 className="cinzel text-2xl font-bold text-white">Doações</h2>
                <div className="card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[rgba(242,208,13,0.08)]">
                        {["ID", "Usuário", "Valor", "Status", "Créditos", "Data"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-widest" style={{ color: "#4a4535" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {doacoes.map((d: Record<string, unknown>) => (
                        <tr key={String(d.id)} className="border-b border-[rgba(242,208,13,0.05)]">
                          <td className="px-4 py-3" style={{ color: "#4a4535" }}>#{String(d.id)}</td>
                          <td className="px-4 py-3" style={{ color: "#7a7460" }}>User #{String(d.user_id)}</td>
                          <td className="px-4 py-3 text-gold font-bold">R$ {Number(d.amount).toFixed(2)}</td>
                          <td className="px-4 py-3">
                            <span className={`badge`} style={{ fontSize: "0.6rem", color: d.mp_status === "approved" ? "#22c55e" : "#f59e0b" }}>
                              {String(d.mp_status || "pending")}
                            </span>
                          </td>
                          <td className="px-4 py-3" style={{ color: "#c8be9a" }}>{String(d.consultations_granted)}</td>
                          <td className="px-4 py-3" style={{ color: "#4a4535" }}>{new Date(String(d.created_at)).toLocaleDateString("pt-BR")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Vendas */}
            {tab === "vendas" && (
              <div className="flex flex-col gap-4">
                <h2 className="cinzel text-2xl font-bold text-white">Vendas</h2>
                <div className="card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[rgba(242,208,13,0.08)]">
                        {["ID", "Usuário", "Produto", "Valor", "Status", "Data"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-widest" style={{ color: "#4a4535" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {vendas.map((v: Record<string, unknown>) => (
                        <tr key={String(v.id)} className="border-b border-[rgba(242,208,13,0.05)]">
                          <td className="px-4 py-3" style={{ color: "#4a4535" }}>#{String(v.id)}</td>
                          <td className="px-4 py-3" style={{ color: "#7a7460" }}>User #{String(v.user_id)}</td>
                          <td className="px-4 py-3" style={{ color: "#c8be9a" }}>{String(v.product_title || "—")}</td>
                          <td className="px-4 py-3 text-gold font-bold">R$ {Number(v.amount).toFixed(2)}</td>
                          <td className="px-4 py-3">
                            <span className="badge" style={{ fontSize: "0.6rem", color: v.status === "approved" ? "#22c55e" : "#f59e0b" }}>
                              {String(v.status)}
                            </span>
                          </td>
                          <td className="px-4 py-3" style={{ color: "#4a4535" }}>{new Date(String(v.created_at)).toLocaleDateString("pt-BR")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Produtos */}
            {tab === "produtos" && (
              <div className="flex flex-col gap-6">
                <h2 className="cinzel text-2xl font-bold text-white">Gerenciar Produtos</h2>

                {/* Novo produto */}
                <div className="card p-6 flex flex-col gap-4">
                  <h3 className="cinzel text-lg font-semibold" style={{ color: "#c8be9a" }}>Novo Produto</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: "#7a7460" }}>Título *</label>
                      <input className="input-gold" value={newProduct.title} onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: "#7a7460" }}>Preço (R$) *</label>
                      <input type="number" step="0.01" className="input-gold" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: "#7a7460" }}>Tipo</label>
                      <select className="input-gold" value={newProduct.type} onChange={(e) => setNewProduct({ ...newProduct, type: e.target.value })}>
                        <option value="ebook">E-book</option>
                        <option value="article">Artigo</option>
                        <option value="audio">Áudio</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: "#7a7460" }}>URL do Arquivo</label>
                      <input className="input-gold" placeholder="https://..." value={newProduct.file_url} onChange={(e) => setNewProduct({ ...newProduct, file_url: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: "#7a7460" }}>URL da Thumbnail</label>
                      <input className="input-gold" placeholder="https://..." value={newProduct.thumbnail_url} onChange={(e) => setNewProduct({ ...newProduct, thumbnail_url: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: "#7a7460" }}>Descrição curta</label>
                      <input className="input-gold" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
                    </div>
                  </div>
                  <button onClick={handleCreateProduct} className="btn-primary w-fit">
                    <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>add</span>
                    Adicionar Produto
                  </button>
                </div>

                {/* Lista de produtos */}
                <div className="card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[rgba(242,208,13,0.08)]">
                        {["Título", "Tipo", "Preço", "Ativo", "Ações"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-widest" style={{ color: "#4a4535" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {produtos.map((p: Record<string, unknown>) => (
                        <tr key={String(p.id)} className="border-b border-[rgba(242,208,13,0.05)]">
                          <td className="px-4 py-3" style={{ color: "#c8be9a" }}>{String(p.title)}</td>
                          <td className="px-4 py-3"><span className="badge" style={{ fontSize: "0.6rem" }}>{String(p.type)}</span></td>
                          <td className="px-4 py-3 text-gold font-bold">R$ {Number(p.price).toFixed(2)}</td>
                          <td className="px-4 py-3">
                            {p.is_active
                              ? <span style={{ color: "#22c55e", fontSize: "0.8rem" }}>✓ Ativo</span>
                              : <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>✗ Inativo</span>
                            }
                          </td>
                          <td className="px-4 py-3 flex gap-2">
                            <button
                              onClick={() => adminUpdateProduct(p.id as number, { is_active: !p.is_active }).then(() => { toast.success("Atualizado"); loadAll(); })}
                              className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                            >
                              {p.is_active ? "Desativar" : "Ativar"}
                            </button>
                            <button onClick={() => handleDeleteProduct(p.id as number)} className="btn-ghost" style={{ padding: "4px 10px", fontSize: "0.75rem", borderColor: "rgba(239,68,68,0.3)", color: "#ef4444" }}>
                              <span className="material-symbols-outlined" style={{ fontSize: "0.8rem" }}>delete</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </>
  );
}
