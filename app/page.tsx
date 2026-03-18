import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function LandingPage() {
  return (
    <>
      <div className="ambient-top" />
      <div className="ambient-left" />
      <div className="ambient-right" />

      <div className="relative flex min-h-screen w-full flex-col">
        <Navbar />

        {/* ── HERO ── */}
        <section className="z-content relative min-h-[92vh] flex flex-col items-center justify-center px-6 text-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <div
              className="w-full h-full bg-cover bg-center"
              style={{
                backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuBULQ1ZIMzcfGgebm6QfN9ef4BCzFxI8hLwn5NGCEfHMauZR320e1ZsBUlLrjWW0dJPDrPReSdQR0gR1uCTHgvUENEo4_iH-MlPdTJ8ooEoqXAXQPIS8an8V49tr_Vhyed300vkhbODuWZgAJMufiBNqUUt_WU0v7C5DTMl3yRiBKIN1SniLIjpdrFDrkcVs6MnZ7yrxHklAZkahQkVv75LDgYzZelt1ClItPZguqVEbA22OOlJf3FHE41rb6sMbDlMsMS3xFs7hQAS")`,
                opacity: 0.45,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c07] via-[#0e0c07]/55 to-[#0e0c07]/15" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0e0c07]/55 via-transparent to-transparent" />
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(242,208,13,0.04) 0%, transparent 70%)" }} />
          </div>

          {/* Floating stars */}
          <div className="star" style={{ top: "15%", left: "12%", animationDelay: "0s" }} />
          <div className="star" style={{ top: "22%", left: "78%", animationDelay: "0.8s" }} />
          <div className="star" style={{ top: "60%", left: "5%", animationDelay: "1.4s", width: 3, height: 3 }} />
          <div className="star" style={{ top: "40%", left: "90%", animationDelay: "2s" }} />
          <div className="star" style={{ top: "75%", left: "82%", animationDelay: "0.4s" }} />

          <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-7">
            <div className="badge animate-float">
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "0.8rem" }}>bolt</span>
              IA de Nova Geração
            </div>

            <h1 className="cinzel text-4xl md:text-[3.6rem] lg:text-[4.4rem] font-bold leading-[1.1] tracking-tight">
              <span className="text-white">A Sabedoria Divina na </span><br />
              <span className="text-shimmer">Inteligência</span>
              <span className="text-white"> do Futuro</span>
            </h1>

            <div className="divider-gold" />

            <p className="text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed" style={{ color: "#a09680" }}>
              Uma inteligência com a sabedoria milenar dos textos sagrados de todas as grandes religiões — oferecendo orientações claras e respostas profundas para iluminar o seu caminho.
            </p>

            <div className="flex items-center mt-2">
              <Link href="/cadastro" className="btn-primary" style={{ padding: "14px 36px", fontSize: "1rem" }}>
                <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1.1rem" }}>explore</span>
                Consultar Oráculo
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-2 opacity-60">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-7 h-7 rounded-full bg-[#1c1910] border border-[#3a3420] flex items-center justify-center">
                      <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "0.8rem" }}>person</span>
                    </div>
                  ))}
                </div>
                <span className="text-sm font-medium" style={{ color: "#7a7460" }}>2.400+ consultas</span>
              </div>
              <div className="flex items-center gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "0.85rem" }}>star</span>
                ))}
                <span className="text-sm font-medium ml-1" style={{ color: "#7a7460" }}>4.9 / 5</span>
              </div>
            </div>
          </div>
        </section>

        <hr className="hr-section z-content" />

        {/* ── COMO FUNCIONA ── */}
        <section id="como-funciona" className="z-content py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16 flex flex-col items-center gap-4">
              <p className="section-label">Processo</p>
              <h2 className="cinzel text-3xl md:text-4xl font-bold text-white">Como Funciona</h2>
              <p className="max-w-xl" style={{ color: "#7a7460" }}>Três passos simples para receber orientação da sabedoria milenar</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { num: "I", icon: "person_add", title: "Crie Sua Conta", desc: "Registre-se gratuitamente e receba sua primeira consulta como presente de boas-vindas do Oráculo." },
                { num: "II", icon: "chat_bubble", title: "Faça Sua Pergunta", desc: "Apresente sua dúvida ou dilema ao Oráculo Divino. Ele buscará sabedoria nos textos sagrados para iluminar seu caminho." },
                { num: "III", icon: "volunteer_activism", title: "Apoie o Projeto", desc: "Para continuar sua jornada espiritual, faça uma doação. Cada contribuição desbloqueia novas consultas." },
              ].map((step) => (
                <div key={step.num} className="card p-8 flex flex-col gap-5">
                  <div className="flex items-center gap-4">
                    <div className="step-num">{step.num}</div>
                    <span className="material-symbols-outlined text-gold" style={{ fontSize: "1.4rem" }}>{step.icon}</span>
                  </div>
                  <h3 className="cinzel text-lg font-semibold text-white">{step.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "#7a7460" }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <hr className="hr-section z-content" />

        {/* ── DEPOIMENTOS ── */}
        <section className="z-content py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16 flex flex-col items-center gap-4">
              <p className="section-label">Depoimentos</p>
              <h2 className="cinzel text-3xl md:text-4xl font-bold text-white">O Que Dizem os Consulentes</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { name: "Maria Fernanda S.", city: "São Paulo, SP", text: "A resposta do Oráculo foi tão precisa e profunda que me deixou sem palavras. Uma experiência transformadora." },
                { name: "Carlos A. M.", city: "Belo Horizonte, MG", text: "Nunca imaginei encontrar tanta sabedoria reunida. O Oráculo conectou ensinamentos de tradições que eu mal conhecia." },
                { name: "Ana Paula R.", city: "Florianópolis, SC", text: "Em um momento de grande dúvida, o Oráculo me trouxe clareza com palavras que pareciam escritas para mim." },
              ].map((t) => (
                <div key={t.name} className="card p-7 flex flex-col gap-4">
                  <div className="quote-mark">&ldquo;</div>
                  <p className="text-sm leading-relaxed italic" style={{ color: "#9e9478" }}>{t.text}</p>
                  <div className="mt-auto pt-4 border-t border-[rgba(242,208,13,0.08)] flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm" style={{ color: "#c8be9a" }}>{t.name}</p>
                      <p className="text-xs" style={{ color: "#4a4535" }}>{t.city}</p>
                    </div>
                    <div className="flex gap-0.5">
                      {[0,1,2,3,4].map((i) => (
                        <span key={i} className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "0.8rem" }}>star</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <hr className="hr-section z-content" />

        {/* ── BIBLIOTECA ── */}
        <section id="biblioteca" className="z-content py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
              <div className="flex flex-col gap-3">
                <p className="section-label">Loja Digital</p>
                <h2 className="cinzel text-3xl md:text-4xl font-bold text-white">Biblioteca Sagrada</h2>
              </div>
              <Link href="/biblioteca" className="btn-ghost">
                Ver toda a biblioteca
                <span className="material-symbols-outlined" style={{ fontSize: "1rem" }}>arrow_forward</span>
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "Os Sete Pilares da Sabedoria Antiga", type: "E-book", price: "R$ 49,90", icon: "menu_book" },
                { title: "Meditações dos Mestres Tibetanos", type: "Áudio", price: "R$ 37,00", icon: "headphones" },
                { title: "Gnose: O Caminho Interior", type: "Artigo", price: "R$ 87,00", icon: "article" },
              ].map((p) => (
                <div key={p.title} className="card overflow-hidden">
                  <div className="book-cover p-8">
                    <div className="book-cover-glow" />
                    <span className="material-symbols-outlined icon-filled book-icon">{p.icon}</span>
                    <span className="badge mt-4 relative z-10" style={{ fontSize: "0.65rem" }}>{p.type}</span>
                  </div>
                  <div className="p-5 flex flex-col gap-3">
                    <h3 className="cinzel text-sm font-semibold leading-snug" style={{ color: "#c8be9a" }}>{p.title}</h3>
                    <div className="flex items-center justify-between mt-2">
                      <span className="gold-gradient font-bold text-lg">{p.price}</span>
                      <Link href="/biblioteca" className="btn-primary" style={{ padding: "8px 14px", fontSize: "0.8rem" }}>
                        <span className="material-symbols-outlined" style={{ fontSize: "0.9rem" }}>shopping_bag</span>
                        Comprar
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <hr className="hr-section z-content" />

        {/* ── CTA ── */}
        <section className="z-content py-20 px-6">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
            <p className="section-label">Comece Agora</p>
            <h2 className="cinzel text-3xl md:text-4xl font-bold text-white">
              Sua Primeira Consulta é <span className="text-shimmer">Gratuita</span>
            </h2>
            <p style={{ color: "#7a7460" }}>Cadastre-se agora e receba orientação espiritual imediata, sem custo.</p>
            <Link href="/cadastro" className="btn-primary" style={{ padding: "14px 40px", fontSize: "1rem" }}>
              <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1.1rem" }}>auto_awesome</span>
              Consultar Gratuitamente
            </Link>
          </div>
        </section>

        <hr className="hr-section z-content" />

        {/* ── DOAÇÃO ── */}
        <section id="doe" className="z-content py-24 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="donation-highlight rounded-2xl p-10 flex flex-col md:flex-row gap-10 items-center">
              <div className="flex-1 flex flex-col gap-5">
                <p className="section-label">Apoio</p>
                <h2 className="cinzel text-2xl md:text-3xl font-bold text-white">Apoie o Projeto</h2>
                <p className="leading-relaxed" style={{ color: "#7a7460" }}>
                  O Oráculo Divino é mantido pela generosidade de sua comunidade. Cada doação via PIX desbloqueia novas consultas e ajuda a manter este serviço espiritual disponível para todos.
                </p>
                <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: "rgba(242,208,13,0.04)", border: "1px solid rgba(242,208,13,0.12)" }}>
                  <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "1.8rem" }}>pix</span>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: "#c8be9a" }}>Pagamento via PIX</p>
                    <p className="text-xs" style={{ color: "#4a4535" }}>Seguro, instantâneo e sem taxas</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center gap-4">
                <div className="step-num" style={{ width: 80, height: 80, fontSize: "2rem" }}>
                  <span className="material-symbols-outlined icon-filled text-gold" style={{ fontSize: "2.5rem" }}>volunteer_activism</span>
                </div>
                <Link href="/consulta?doacao=1" className="btn-primary">
                  <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>favorite</span>
                  Fazer uma Doação
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="z-content py-12 px-6 border-t border-[rgba(242,208,13,0.08)]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined icon-filled text-gold animate-pulseSlow" style={{ fontSize: "1.4rem" }}>auto_awesome</span>
              <span className="cinzel text-sm font-semibold" style={{ color: "#e8d98a" }}>Oráculo Divino</span>
            </div>
            <div className="flex gap-8">
              <Link className="nav-link" href="/#como-funciona">Como Funciona</Link>
              <Link className="nav-link" href="/biblioteca">Biblioteca</Link>
              <Link className="nav-link" href="/#doe">Doação</Link>
            </div>
            <p className="text-xs" style={{ color: "#4a4535" }}>© 2025 Oráculo Divino · Versão Beta</p>
          </div>
        </footer>
      </div>
    </>
  );
}
