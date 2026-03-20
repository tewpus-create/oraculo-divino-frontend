"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import PagamentoModal from "@/components/PagamentoModal";
import { getUser, UserData } from "@/lib/auth";
import { listConsultas, createConsulta, getConsulta, sendMessage, getMe } from "@/lib/api";
import { saveAuth } from "@/lib/auth";
import Cookies from "js-cookie";

const ANGEL_BG = "https://lh3.googleusercontent.com/aida-public/AB6AXuBULQ1ZIMzcfGgebm6QfN9ef4BCzFxI8hLwn5NGCEfHMauZR320e1ZsBUlLrjWW0dJPDrPReSdQR0gR1uCTHgvUENEo4_iH-MlPdTJ8ooEoqXAXQPIS8an8V49tr_Vhyed300vkhbODuWZgAJMufiBNqUUt_WU0v7C5DTMl3yRiBKIN1SniLIjpdrFDrkcVs6MnZ7yrxHklAZkahQkVv75LDgYzZelt1ClItPZguqVEbA22OOlJf3FHE41rb6sMbDlMsMS3xFs7hQAS";

interface Message { role: "user" | "assistant"; content: string; timestamp: string; }
interface Consulta { id: number; title: string | null; messages: Message[]; created_at: string; }

// ── Componente reutilizável do campo de entrada ────────────────────────────────
interface InputBoxProps {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  input: string;
  setInput: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  sending: boolean;
  centered?: boolean;
}

function InputBox({ textareaRef, input, setInput, onKeyDown, onSend, sending, centered }: InputBoxProps) {
  return (
    <div
      className="flex gap-3 items-end w-full"
      style={{
        background: "rgba(10, 9, 4, 0.88)",
        border: "1px solid rgba(242, 208, 13, 0.45)",
        borderRadius: "16px",
        padding: "10px 10px 10px 18px",
        boxShadow: "0 0 40px rgba(242,208,13,0.12), 0 8px 32px rgba(0,0,0,0.7)",
      }}
    >
      <textarea
        ref={textareaRef}
        className="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed"
        style={{
          minHeight: centered ? "140px" : "110px",
          maxHeight: "240px",
          color: "#e8e4d4",
          caretColor: "#f2d00d",
          fontFamily: "inherit",
          paddingTop: "6px",
        }}
        placeholder="Faça sua pergunta ao Oráculo..."
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 240) + "px";
          }
        }}
        onKeyDown={onKeyDown}
        disabled={sending}
        rows={1}
      />
      <button
        onClick={onSend}
        disabled={sending || !input.trim()}
        className="btn-primary flex-shrink-0 self-end"
        style={{ padding: "12px 16px", borderRadius: "10px" }}
      >
        <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1.2rem" }}>send</span>
      </button>
    </div>
  );
}

export default function ConsultaPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [active, setActive] = useState<Consulta | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showDoacaoModal, setShowDoacaoModal] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
    if (!input.trim() || !active || sending || consultaComplete) return;
    setSending(true);
    const msg = input.trim();
    setInput("");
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Consulta está encerrada quando já houve 2 mensagens do usuário e a última é do assistente
  const userMsgCount = active?.messages.filter(m => m.role === "user").length ?? 0;
  const lastIsAssistant = active ? active.messages[active.messages.length - 1]?.role === "assistant" : false;
  const consultaComplete = userMsgCount >= 2 && lastIsAssistant;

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
          <main className="flex-1 flex flex-col overflow-hidden relative">

            {/* Background angel */}
            <div className="absolute inset-0 z-0 pointer-events-none">
              <div className="w-full h-full bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url("${ANGEL_BG}")`, opacity: 0.07 }} />
              <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 70% 80% at 50% 50%, transparent 30%, #0e0c07 100%)" }} />
            </div>

            {!active ? (
              /* Sem consulta ativa */
              <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 p-8 text-center">
                <span className="material-symbols-outlined icon-filled text-gold animate-pulseSlow" style={{ fontSize: "4rem" }}>auto_awesome</span>
                <h2 className="cinzel text-2xl font-bold text-white">O Oráculo Aguarda</h2>
                <p style={{ color: "#7a7460" }}>Inicie uma nova consulta para receber orientação sagrada</p>
                <button onClick={handleNewConsulta} className="btn-primary">
                  <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>add</span>
                  Iniciar Consulta
                </button>
              </div>

            ) : active.messages.length === 0 && !sending ? (
              /* Consulta vazia — textarea centralizado na cintura do anjo */
              <div className="relative z-10 flex-1 flex flex-col items-center px-8" style={{ paddingTop: "38%" }}>
                <p className="cinzel text-sm mb-4 tracking-widest uppercase" style={{ color: "rgba(242,208,13,0.45)", letterSpacing: "0.2em" }}>
                  Faça sua pergunta ao Oráculo
                </p>
                <div className="w-full" style={{ maxWidth: "680px" }}>
                  <InputBox
                    textareaRef={textareaRef}
                    input={input}
                    setInput={setInput}
                    onKeyDown={handleKeyDown}
                    onSend={handleSend}
                    sending={sending}
                    centered
                  />
                </div>
              </div>

            ) : (
              /* Consulta com mensagens */
              <>
                <div className="relative z-10 flex-1 overflow-y-auto p-6 flex flex-col gap-4">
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

                <div className="relative z-10 p-5 border-t border-[rgba(242,208,13,0.08)]">
                  {consultaComplete ? (
                    <div className="max-w-2xl mx-auto text-center py-4 px-6 rounded-xl"
                      style={{ background: "rgba(242,208,13,0.05)", border: "1px solid rgba(242,208,13,0.15)" }}>
                      <span className="material-symbols-outlined icon-filled text-gold block mb-2" style={{ fontSize: "1.4rem" }}>lock</span>
                      <p className="text-sm cinzel" style={{ color: "#9e9478" }}>Consulta encerrada</p>
                      <p className="text-xs mt-1" style={{ color: "#4a4535" }}>Inicie uma nova consulta para receber mais orientações</p>
                      <button onClick={handleNewConsulta} className="btn-primary mt-4 mx-auto" style={{ fontSize: "0.85rem", padding: "8px 20px" }}>
                        <span className="material-symbols-outlined icon-filled" style={{ fontSize: "0.9rem" }}>add</span>
                        Nova Consulta
                      </button>
                    </div>
                  ) : (
                    <div style={{ maxWidth: "680px", margin: "0 auto" }}>
                      <InputBox
                        textareaRef={textareaRef}
                        input={input}
                        setInput={setInput}
                        onKeyDown={handleKeyDown}
                        onSend={handleSend}
                        sending={sending}
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {/* Modal de Pagamento */}
      {showDoacaoModal && (
        <PagamentoModal
          onClose={() => setShowDoacaoModal(false)}
          onSuccess={async () => {
            setShowDoacaoModal(false);
            await refreshUser();
            toast.success("Consultas liberadas!");
          }}
        />
      )}
    </>
  );
}
