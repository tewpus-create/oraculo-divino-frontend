"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import { getUser, UserData } from "@/lib/auth";
import { listConsultas, createConsulta, getConsulta, sendMessage, createDoacao, getMe } from "@/lib/api";
import { saveAuth } from "@/lib/auth";
import Cookies from "js-cookie";

interface Message { role: "user" | "assistant"; content: string; timestamp: string; }
interface Consulta { id: number; title: string | null; messages: Message[]; created_at: string; }

export default function ConsultaPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [active, setActive] = useState<Consulta | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showDoacaoModal, setShowDoacaoModal] = useState(false);
  const [doacaoAmount, setDoacaoAmount] = useState(30);
  const [doacaoData, setDoacaoData] = useState<{ qr_code: string; qr_code_base64: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) { router.push("/login"); return; }
    setUser(u);
    loadConsultas();
    const params = new URLSearchParams(window.location.search);
    if (params.get("doacao") === "1") setShowDoacaoModal(true);
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.messages]);

  const loadConsultas = async () => {
    try {
      const list = await listConsultas();
      setConsultas(list);
      if (list.length > 0) setActive(list[0]);
    } catch { /* silent */ }
  };

  const refreshUser = async () => {
    try {
      const u = await getMe();
      const token = Cookies.get("token") || "";
      saveAuth(token, u);
      setUser(u);
    } catch { /* silent */ }
  };

  const handleNewConsulta = async () => {
    const u = getUser();
    if (!u || u.consultations_remaining < 1) {
      setShowDoacaoModal(true);
      return;
    }
    try {
      const c = await createConsulta();
      setConsultas((prev) => [c, ...prev]);
      setActive(c);
      await refreshUser();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 402) setShowDoacaoModal(true);
      else toast.error("Erro ao criar consulta");
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !active || sending) return;
    setSending(true);
    const msg = input.trim();
    setInput("");
    // Optimistic UI
    setActive((prev) => prev ? { ...prev, messages: [...prev.messages, { role: "user", content: msg, timestamp: new Date().toISOString() }] } : prev);
    try {
      const updated = await sendMessage(active.id, msg);
      setActive(updated);
      setConsultas((prev) => prev.map((c) => c.id === updated.id ? updated : c));
    } catch {
      toast.error("Erro ao enviar mensagem");
    } finally {
      setSending(false);
    }
  };

  const handleDoacao = async () => {
    try {
      const data = await createDoacao(doacaoAmount);
      setDoacaoData(data);
    } catch {
      toast.error("Erro ao criar doação");
    }
  };

  return (
    <>
      <div className="ambient-top" />
      <div className="ambient-left" />
      <div className="ambient-right" />
      <div className="relative flex flex-col min-h-screen">
        <Navbar />
        <div className="z-content flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 72px)" }}>

          {/* Sidebar */}
          <aside className="hidden md:flex flex-col w-72 border-r border-[rgba(242,208,13,0.1)] bg-[#0e0c07] p-4 gap-3 overflow-y-auto">
            <button onClick={handleNewConsulta} className="btn-primary w-full justify-center">
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "0.9rem" }}>add</span>
              Nova Consulta
            </button>

            {user && (
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: "rgba(242,208,13,0.05)", border: "1px solid rgba(242,208,13,0.1)" }}>
                <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "1rem" }}>bolt</span>
                <span className="text-xs" style={{ color: "#9e9478" }}>
                  <span className="text-gold font-bold">{user.consultations_remaining}</span> consulta(s) disponível(is)
                </span>
              </div>
            )}

            <div className="flex flex-col gap-1">
              {consultas.map((c) => (
                <button
                  key={c.id}
                  onClick={async () => { const full = await getConsulta(c.id); setActive(full); }}
                  className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${active?.id === c.id ? "bg-[rgba(242,208,13,0.1)] text-gold" : "text-soft hover:bg-[rgba(255,255,255,0.04)]"}`}
                  style={{ color: active?.id === c.id ? "#f2d00d" : "#7a7460" }}
                >
                  <span className="material-symbols-outlined align-middle mr-1" style={{ fontSize: "0.85rem" }}>chat_bubble</span>
                  {c.title || "Nova consulta"}
                </button>
              ))}
            </div>
          </aside>

          {/* Main chat */}
          <main className="flex-1 flex flex-col overflow-hidden">
            {!active ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8 text-center">
                <span className="material-symbols-outlined icon-filled text-gold animate-pulseSlow" style={{ fontSize: "4rem" }}>auto_awesome</span>
                <h2 className="cinzel text-2xl font-bold text-white">O Oráculo Aguarda</h2>
                <p style={{ color: "#7a7460" }}>Inicie uma nova consulta para receber orientação sagrada</p>
                <button onClick={handleNewConsulta} className="btn-primary">
                  <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>add</span>
                  Iniciar Consulta
                </button>
              </div>
            ) : (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                  {active.messages.length === 0 && (
                    <div className="text-center py-12 flex flex-col items-center gap-3">
                      <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "2.5rem", opacity: 0.4 }}>chat_bubble</span>
                      <p className="text-sm italic" style={{ color: "#4a4535" }}>Faça sua pergunta ao Oráculo...</p>
                    </div>
                  )}
                  {active.messages.map((m, i) => (
                    <div key={i} className={m.role === "user" ? "bubble-user self-end" : "bubble-oracle self-start"}>
                      {m.role === "assistant" && (
                        <div className="flex items-center gap-2 mb-2">
                          <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "0.9rem" }}>auto_awesome</span>
                          <span className="text-xs font-semibold cinzel" style={{ color: "#f2d00d" }}>Oráculo Divino</span>
                        </div>
                      )}
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                    </div>
                  ))}
                  {sending && (
                    <div className="bubble-oracle self-start">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined icon-filled text-gold animate-pulseSlow" style={{ fontSize: "0.9rem" }}>auto_awesome</span>
                        <span className="text-xs italic" style={{ color: "#4a4535" }}>O Oráculo consulta os textos sagrados...</span>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-[rgba(242,208,13,0.08)]">
                  <div className="flex gap-3 max-w-3xl mx-auto">
                    <input
                      className="input-gold flex-1"
                      placeholder="Faça sua pergunta ao Oráculo..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                      disabled={sending}
                    />
                    <button onClick={handleSend} disabled={sending || !input.trim()} className="btn-primary" style={{ padding: "12px 18px" }}>
                      <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1.1rem" }}>send</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* Modal Doação */}
      {showDoacaoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="card p-8 w-full max-w-md flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h3 className="cinzel text-xl font-bold text-white">Apoie o Oráculo</h3>
              <button onClick={() => { setShowDoacaoModal(false); setDoacaoData(null); }} className="btn-ghost" style={{ padding: "6px 10px" }}>✕</button>
            </div>

            {!doacaoData ? (
              <>
                <p className="text-sm leading-relaxed" style={{ color: "#7a7460" }}>
                  Suas consultas gratuitas foram utilizadas. Faça uma doação via PIX para desbloquear novas consultas e apoiar o projeto.
                </p>
                <div className="flex flex-col gap-3">
                  <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#7a7460" }}>Valor da doação (R$)</label>
                  <div className="flex gap-2 flex-wrap">
                    {[10, 20, 30, 50].map((v) => (
                      <button
                        key={v}
                        onClick={() => setDoacaoAmount(v)}
                        className={doacaoAmount === v ? "btn-primary" : "btn-ghost"}
                        style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                      >
                        R$ {v}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number" min={10} className="input-gold"
                    value={doacaoAmount}
                    onChange={(e) => setDoacaoAmount(Number(e.target.value))}
                    placeholder="Outro valor"
                  />
                </div>
                <button onClick={handleDoacao} className="btn-primary w-full justify-center" style={{ padding: "14px" }}>
                  <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>pix</span>
                  Gerar PIX — R$ {doacaoAmount}
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-4 text-center">
                <p className="text-sm" style={{ color: "#7a7460" }}>Escaneie o QR Code abaixo com seu banco</p>
                {doacaoData.qr_code_base64 ? (
                  <img src={`data:image/png;base64,${doacaoData.qr_code_base64}`} alt="QR Code PIX" className="w-48 h-48 rounded-lg" />
                ) : (
                  <div className="p-4 rounded-lg text-xs break-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(242,208,13,0.1)", color: "#9e9478", maxWidth: "100%" }}>
                    {doacaoData.qr_code}
                  </div>
                )}
                <p className="text-xs" style={{ color: "#4a4535" }}>Após a confirmação do pagamento, suas consultas serão liberadas automaticamente.</p>
                <button onClick={() => { setShowDoacaoModal(false); setDoacaoData(null); refreshUser(); }} className="btn-ghost">Fechar</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
