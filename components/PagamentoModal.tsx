"use client";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { createDoacao } from "@/lib/api";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    MercadoPago: new (publicKey: string, options?: object) => any;
  }
}

type Method = "pix" | "credit_card" | "boleto";

interface DoacaoResult {
  payment_type: string;
  status: string;
  qr_code: string;
  qr_code_base64: string;
  boleto_url?: string;
  payment_id: string;
}

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

const MP_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_MP_PUBLIC_KEY ||
  "APP_USR-40e2297c-6a06-41b7-9cc2-bceec1215406";

const AMOUNTS = [10, 20, 30, 50];

export default function PagamentoModal({ onClose, onSuccess }: Props) {
  const [method, setMethod] = useState<Method>("pix");
  const [amount, setAmount] = useState(30);
  const [cpf, setCpf] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DoacaoResult | null>(null);
  const cardFormRef = useRef<any>(null);
  const cardFormMountedRef = useRef(false);

  // ── Monta/desmonta o CardForm quando o método muda ─────────────────────────
  useEffect(() => {
    if (method !== "credit_card") {
      if (cardFormRef.current) {
        try { cardFormRef.current.unmount(); } catch { /* ignore */ }
        cardFormRef.current = null;
        cardFormMountedRef.current = false;
      }
      return;
    }

    if (cardFormMountedRef.current) return;

    const tryMount = () => {
      if (typeof window === "undefined" || !window.MercadoPago) {
        setTimeout(tryMount, 300);
        return;
      }

      try {
        const mp = new window.MercadoPago(MP_PUBLIC_KEY, { locale: "pt-BR" });

        const cf = mp.cardForm({
          amount: String(amount),
          iframe: true,
          form: {
            id: "mp-form-checkout",
            cardNumber: {
              id: "mp-form-checkout__cardNumber",
              placeholder: "Número do cartão",
            },
            expirationDate: {
              id: "mp-form-checkout__expirationDate",
              placeholder: "MM/AA",
            },
            securityCode: {
              id: "mp-form-checkout__securityCode",
              placeholder: "CVV",
            },
            cardholderName: {
              id: "mp-form-checkout__cardholderName",
              placeholder: "Nome como no cartão",
            },
            issuer: { id: "mp-form-checkout__issuer" },
            installments: { id: "mp-form-checkout__installments" },
            identificationType: { id: "mp-form-checkout__identificationType" },
            identificationNumber: {
              id: "mp-form-checkout__identificationNumber",
              placeholder: "Número do documento",
            },
            cardholderEmail: {
              id: "mp-form-checkout__cardholderEmail",
              placeholder: "E-mail",
            },
          },
          callbacks: {
            onFormMounted: (error: unknown) => {
              if (error) {
                console.error("CardForm mount error:", error);
                toast.error("Erro ao carregar formulário de cartão");
              }
            },
            onSubmit: async (event: Event) => {
              event.preventDefault();
              setLoading(true);
              try {
                const formData = cf.getCardFormData();
                const data = await createDoacao({
                  amount,
                  payment_type: "credit_card",
                  card_token: formData.token,
                  installments: Number(formData.installments) || 1,
                  issuer_id: formData.issuerId || "",
                  payment_method_id: formData.paymentMethodId || "",
                });
                setResult(data);
                if (data.status === "approved") {
                  toast.success("Pagamento aprovado! Consultas liberadas.");
                  onSuccess();
                }
              } catch (err: any) {
                const detail = err?.response?.data?.detail;
                toast.error(detail || "Erro ao processar pagamento");
              } finally {
                setLoading(false);
              }
            },
            onFetching: (resource: string) => {
              console.log("Fetching resource:", resource);
            },
            onError: (errors: unknown) => {
              console.error("CardForm errors:", errors);
            },
          },
        });

        cardFormRef.current = cf;
        cardFormMountedRef.current = true;
      } catch (err) {
        console.error("Erro ao inicializar MercadoPago CardForm:", err);
      }
    };

    // Aguarda o DOM renderizar os elementos do formulário
    setTimeout(tryMount, 100);

    return () => {
      if (cardFormRef.current) {
        try { cardFormRef.current.unmount(); } catch { /* ignore */ }
        cardFormRef.current = null;
        cardFormMountedRef.current = false;
      }
    };
  }, [method]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── PIX ────────────────────────────────────────────────────────────────────
  const handlePix = async () => {
    setLoading(true);
    try {
      const data = await createDoacao({ amount, payment_type: "pix" });
      setResult(data);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      toast.error(detail || "Erro ao gerar PIX");
    } finally {
      setLoading(false);
    }
  };

  // ── Boleto ─────────────────────────────────────────────────────────────────
  const handleBoleto = async () => {
    if (!cpf.trim()) {
      toast.error("Informe seu CPF para gerar o boleto");
      return;
    }
    setLoading(true);
    try {
      const data = await createDoacao({ amount, payment_type: "boleto", cpf });
      setResult(data);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      toast.error(detail || "Erro ao gerar boleto");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    onClose();
  };

  // ── Seletor de valor ────────────────────────────────────────────────────────
  const AmountSelector = () => (
    <div className="flex flex-col gap-3">
      <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#7a7460" }}>
        Valor (R$)
      </label>
      <div className="flex gap-2 flex-wrap">
        {AMOUNTS.map((v) => (
          <button
            key={v}
            onClick={() => setAmount(v)}
            className={amount === v ? "btn-primary" : "btn-ghost"}
            style={{ padding: "8px 16px", fontSize: "0.85rem" }}
          >
            R$ {v}
          </button>
        ))}
      </div>
      <input
        type="number"
        min={5}
        className="input-gold"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        placeholder="Outro valor"
      />
    </div>
  );

  // ── Resultado PIX ───────────────────────────────────────────────────────────
  if (result?.payment_type === "pix") {
    return (
      <ModalShell onClose={handleClose}>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "2.5rem" }}>pix</span>
          <h3 className="cinzel text-lg font-bold text-white">Escaneie o QR Code PIX</h3>
          {result.qr_code_base64 ? (
            <img
              src={`data:image/png;base64,${result.qr_code_base64}`}
              alt="QR Code PIX"
              className="w-52 h-52 rounded-xl"
            />
          ) : (
            <div className="p-4 rounded-lg text-xs break-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(242,208,13,0.1)", color: "#9e9478", maxWidth: "100%" }}>
              {result.qr_code}
            </div>
          )}
          {result.qr_code && (
            <button
              onClick={() => { navigator.clipboard.writeText(result.qr_code); toast.success("Código PIX copiado!"); }}
              className="btn-ghost"
              style={{ fontSize: "0.8rem" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "0.9rem" }}>content_copy</span>
              Copiar código PIX
            </button>
          )}
          <p className="text-xs" style={{ color: "#4a4535" }}>
            Após o pagamento, suas consultas serão liberadas automaticamente.
          </p>
          <button onClick={() => { handleClose(); onSuccess(); }} className="btn-ghost">Fechar</button>
        </div>
      </ModalShell>
    );
  }

  // ── Resultado Boleto ────────────────────────────────────────────────────────
  if (result?.payment_type === "boleto") {
    return (
      <ModalShell onClose={handleClose}>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "2.5rem" }}>receipt_long</span>
          <h3 className="cinzel text-lg font-bold text-white">Boleto Gerado</h3>
          <p className="text-sm" style={{ color: "#7a7460" }}>Pague o boleto até o vencimento para liberar suas consultas.</p>
          {result.boleto_url && (
            <a
              href={result.boleto_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>open_in_new</span>
              Abrir Boleto
            </a>
          )}
          <p className="text-xs" style={{ color: "#4a4535" }}>
            O prazo de compensação é de até 3 dias úteis.
          </p>
          <button onClick={handleClose} className="btn-ghost">Fechar</button>
        </div>
      </ModalShell>
    );
  }

  // ── Resultado Cartão ────────────────────────────────────────────────────────
  if (result?.payment_type === "credit_card") {
    const statusMap: Record<string, { label: string; icon: string; color: string }> = {
      approved: { label: "Pagamento aprovado!", icon: "check_circle", color: "#22c55e" },
      rejected: { label: "Pagamento recusado.", icon: "cancel", color: "#ef4444" },
      in_process: { label: "Em análise...", icon: "hourglass_empty", color: "#f2d00d" },
      pending: { label: "Aguardando confirmação", icon: "schedule", color: "#f2d00d" },
    };
    const s = statusMap[result.status] || statusMap.pending;
    return (
      <ModalShell onClose={handleClose}>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="material-symbols-outlined icon-filled" style={{ fontSize: "2.5rem", color: s.color }}>{s.icon}</span>
          <h3 className="cinzel text-lg font-bold text-white">{s.label}</h3>
          {result.status === "approved" && (
            <p className="text-sm" style={{ color: "#7a7460" }}>Suas consultas já foram liberadas.</p>
          )}
          {result.status === "rejected" && (
            <p className="text-sm" style={{ color: "#7a7460" }}>Verifique os dados do cartão e tente novamente.</p>
          )}
          <button onClick={() => { if (result.status === "approved") onSuccess(); handleClose(); }} className="btn-ghost">
            Fechar
          </button>
        </div>
      </ModalShell>
    );
  }

  // ── Formulário principal ────────────────────────────────────────────────────
  return (
    <ModalShell onClose={handleClose} title="Apoie o Oráculo">
      {/* Tabs de método de pagamento */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(242,208,13,0.08)" }}>
        {(["pix", "credit_card", "boleto"] as Method[]).map((m) => {
          const labels: Record<Method, string> = { pix: "PIX", credit_card: "Cartão", boleto: "Boleto" };
          const icons: Record<Method, string> = { pix: "pix", credit_card: "credit_card", boleto: "receipt_long" };
          return (
            <button
              key={m}
              onClick={() => { setResult(null); setMethod(m); }}
              className={method === m ? "btn-primary" : "btn-ghost"}
              style={{ flex: 1, padding: "8px 4px", fontSize: "0.8rem", gap: "4px" }}
            >
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "0.95rem" }}>{icons[m]}</span>
              {labels[m]}
            </button>
          );
        })}
      </div>

      {/* ── PIX ── */}
      {method === "pix" && (
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed" style={{ color: "#7a7460" }}>
            Escaneie o QR Code gerado com o app do seu banco. Aprovação imediata.
          </p>
          <AmountSelector />
          <button
            onClick={handlePix}
            disabled={loading}
            className="btn-primary w-full justify-center"
            style={{ padding: "14px" }}
          >
            {loading ? (
              <span className="material-symbols-outlined animate-spin icon-filled" style={{ fontSize: "1rem" }}>progress_activity</span>
            ) : (
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>pix</span>
            )}
            {loading ? "Gerando..." : `Gerar QR Code PIX — R$ ${amount}`}
          </button>
        </div>
      )}

      {/* ── Cartão de Crédito ── */}
      {method === "credit_card" && (
        <form id="mp-form-checkout" className="flex flex-col gap-3">
          <AmountSelector />
          <div className="flex flex-col gap-2">
            {/* Campos com iframe do MP */}
            <div
              id="mp-form-checkout__cardNumber"
              className="input-gold"
              style={{ height: 42, padding: 0 }}
            />
            <div className="flex gap-2">
              <div
                id="mp-form-checkout__expirationDate"
                className="input-gold flex-1"
                style={{ height: 42, padding: 0 }}
              />
              <div
                id="mp-form-checkout__securityCode"
                className="input-gold flex-1"
                style={{ height: 42, padding: 0 }}
              />
            </div>
            {/* Campos de texto normais */}
            <input
              type="text"
              id="mp-form-checkout__cardholderName"
              placeholder="Nome como no cartão"
              className="input-gold"
            />
            <select id="mp-form-checkout__issuer" className="input-gold" defaultValue="">
              <option value="" disabled>Banco emissor</option>
            </select>
            <select id="mp-form-checkout__installments" className="input-gold" defaultValue="">
              <option value="" disabled>Parcelas</option>
            </select>
            <div className="flex gap-2">
              <select id="mp-form-checkout__identificationType" className="input-gold" defaultValue="" style={{ width: 90, flexShrink: 0 }}>
                <option value="" disabled>Tipo</option>
              </select>
              <input
                type="text"
                id="mp-form-checkout__identificationNumber"
                placeholder="Número do documento"
                className="input-gold flex-1"
              />
            </div>
            <input
              type="email"
              id="mp-form-checkout__cardholderEmail"
              placeholder="E-mail"
              className="input-gold"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center"
            style={{ padding: "14px" }}
          >
            {loading ? (
              <span className="material-symbols-outlined animate-spin icon-filled" style={{ fontSize: "1rem" }}>progress_activity</span>
            ) : (
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>credit_card</span>
            )}
            {loading ? "Processando..." : `Pagar R$ ${amount} com Cartão`}
          </button>
          <p className="text-xs text-center" style={{ color: "#4a4535" }}>
            Pagamento seguro via Mercado Pago · Dados criptografados
          </p>
        </form>
      )}

      {/* ── Boleto ── */}
      {method === "boleto" && (
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed" style={{ color: "#7a7460" }}>
            O boleto será gerado e você terá até o vencimento para pagar. Compensação em até 3 dias úteis.
          </p>
          <AmountSelector />
          <input
            type="text"
            className="input-gold"
            placeholder="CPF (obrigatório para boleto)"
            value={cpf}
            onChange={(e) => setCpf(e.target.value)}
            maxLength={14}
          />
          <button
            onClick={handleBoleto}
            disabled={loading}
            className="btn-primary w-full justify-center"
            style={{ padding: "14px" }}
          >
            {loading ? (
              <span className="material-symbols-outlined animate-spin icon-filled" style={{ fontSize: "1rem" }}>progress_activity</span>
            ) : (
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>receipt_long</span>
            )}
            {loading ? "Gerando..." : `Gerar Boleto — R$ ${amount}`}
          </button>
        </div>
      )}
    </ModalShell>
  );
}

// ── Shell do modal ──────────────────────────────────────────────────────────────
function ModalShell({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title?: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="card p-7 w-full max-w-md flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          {title ? (
            <h3 className="cinzel text-xl font-bold text-white">{title}</h3>
          ) : (
            <div />
          )}
          <button
            onClick={onClose}
            className="btn-ghost"
            style={{ padding: "6px 10px" }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
