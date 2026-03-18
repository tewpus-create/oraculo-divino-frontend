"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";
import { listProdutos, getMeusProdutos, createCompra } from "@/lib/api";
import { getUser } from "@/lib/auth";

interface Product {
  id: number; title: string; description: string | null; price: string;
  type: "ebook" | "article" | "audio"; thumbnail_url: string | null;
  preview_text: string | null; is_active: boolean;
}

const typeLabel: Record<string, string> = { ebook: "E-book", article: "Artigo", audio: "Áudio" };
const typeIcon: Record<string, string> = { ebook: "menu_book", article: "article", audio: "headphones" };

export default function BibliotecaPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [owned, setOwned] = useState<number[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [paymentModal, setPaymentModal] = useState<{ qr_code: string; qr_code_base64: string } | null>(null);
  const user = getUser();

  useEffect(() => {
    listProdutos().then(setProducts).catch(() => {});
    if (user) getMeusProdutos().then((list: Product[]) => setOwned(list.map((p) => p.id))).catch(() => {});
  }, []);

  const handleBuy = async (product: Product) => {
    if (!user) { toast.error("Faça login para comprar"); return; }
    try {
      const data = await createCompra(product.id);
      setPaymentModal(data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Erro ao iniciar compra";
      toast.error(msg);
    }
  };

  const filtered = filter === "all" ? products : products.filter((p) => p.type === filter);

  return (
    <>
      <div className="ambient-top" />
      <div className="ambient-left" />
      <div className="ambient-right" />
      <div className="relative flex flex-col min-h-screen">
        <Navbar />
        <main className="z-content flex-1 py-16 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12 flex flex-col items-center gap-4">
              <p className="section-label">Loja Digital</p>
              <h1 className="cinzel text-3xl md:text-4xl font-bold text-white">Biblioteca Sagrada</h1>
              <p style={{ color: "#7a7460" }}>E-books, artigos e meditações para aprofundar sua jornada espiritual</p>
            </div>

            {/* Filtros */}
            <div className="flex gap-3 justify-center mb-10 flex-wrap">
              {[["all", "Todos"], ["ebook", "E-books"], ["article", "Artigos"], ["audio", "Áudios"]].map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setFilter(val)}
                  className={filter === val ? "btn-primary" : "btn-ghost"}
                  style={{ padding: "8px 18px", fontSize: "0.85rem" }}
                >
                  {label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-20" style={{ color: "#4a4535" }}>
                <span className="material-symbols-outlined icon-filled" style={{ fontSize: "3rem", opacity: 0.3 }}>menu_book</span>
                <p className="mt-4">Nenhum produto disponível no momento</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map((p) => (
                  <div key={p.id} className="card overflow-hidden flex flex-col">
                    <div className="book-cover p-8">
                      <div className="book-cover-glow" />
                      {p.thumbnail_url ? (
                        <img src={p.thumbnail_url} alt={p.title} className="w-full h-full object-cover absolute inset-0 opacity-50" />
                      ) : (
                        <span className={`material-symbols-outlined icon-filled book-icon`}>{typeIcon[p.type] || "auto_stories"}</span>
                      )}
                      <span className="badge mt-4 relative z-10" style={{ fontSize: "0.65rem" }}>{typeLabel[p.type]}</span>
                    </div>
                    <div className="p-5 flex flex-col gap-3 flex-1">
                      <h3 className="cinzel text-sm font-semibold leading-snug" style={{ color: "#c8be9a" }}>{p.title}</h3>
                      {p.preview_text && <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "#7a7460" }}>{p.preview_text}</p>}
                      <div className="flex items-center justify-between mt-auto pt-3">
                        <span className="gold-gradient font-bold text-lg">R$ {parseFloat(p.price).toFixed(2).replace(".", ",")}</span>
                        {owned.includes(p.id) ? (
                          <span className="badge" style={{ fontSize: "0.65rem", color: "#22c55e", borderColor: "rgba(34,197,94,0.3)", background: "rgba(34,197,94,0.08)" }}>
                            <span className="material-symbols-outlined icon-filled" style={{ fontSize: "0.7rem" }}>check_circle</span> Adquirido
                          </span>
                        ) : (
                          <button onClick={() => handleBuy(p)} className="btn-primary" style={{ padding: "8px 14px", fontSize: "0.8rem" }}>
                            <span className="material-symbols-outlined" style={{ fontSize: "0.9rem" }}>shopping_bag</span>
                            Comprar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Payment modal */}
      {paymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="card p-8 w-full max-w-sm flex flex-col items-center gap-5 text-center">
            <h3 className="cinzel text-xl font-bold text-white">Pagar com PIX</h3>
            <p className="text-sm" style={{ color: "#7a7460" }}>Escaneie o QR Code abaixo para confirmar o pagamento</p>
            {paymentModal.qr_code_base64 ? (
              <img src={`data:image/png;base64,${paymentModal.qr_code_base64}`} alt="QR Code PIX" className="w-48 h-48 rounded-lg" />
            ) : (
              <div className="p-4 rounded-lg text-xs break-all w-full" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(242,208,13,0.1)", color: "#9e9478" }}>
                {paymentModal.qr_code}
              </div>
            )}
            <p className="text-xs" style={{ color: "#4a4535" }}>Após a confirmação, seu produto estará disponível na área &ldquo;Meus Produtos&rdquo;.</p>
            <button onClick={() => setPaymentModal(null)} className="btn-ghost">Fechar</button>
          </div>
        </div>
      )}
    </>
  );
}
