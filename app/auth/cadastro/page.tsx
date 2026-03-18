"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { register } from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function CadastroPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("As senhas não coincidem");
      return;
    }
    setLoading(true);
    try {
      const data = await register({ name: form.name, email: form.email, password: form.password });
      saveAuth(data.access_token, data.user);
      toast.success("Bem-vindo ao Oráculo Divino! Você ganhou 1 consulta gratuita.");
      router.push("/consulta");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Erro ao criar conta";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="ambient-top" />
      <div className="ambient-left" />
      <div className="ambient-right" />
      <div className="z-content min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="card p-8 flex flex-col gap-6">
            <div className="text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined icon-filled text-gold animate-pulseSlow" style={{ fontSize: "2.5rem" }}>auto_awesome</span>
              <h1 className="cinzel text-2xl font-bold text-white">Criar Conta</h1>
              <p className="text-sm" style={{ color: "#7a7460" }}>Sua primeira consulta é gratuita</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ color: "#7a7460" }}>Nome completo</label>
                <input
                  type="text" required
                  className="input-gold" placeholder="Seu nome"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ color: "#7a7460" }}>E-mail</label>
                <input
                  type="email" required
                  className="input-gold" placeholder="seu@email.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ color: "#7a7460" }}>Senha</label>
                <input
                  type="password" required minLength={6}
                  className="input-gold" placeholder="Mínimo 6 caracteres"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-widest" style={{ color: "#7a7460" }}>Confirmar senha</label>
                <input
                  type="password" required
                  className="input-gold" placeholder="Repita a senha"
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center mt-2" style={{ padding: "14px" }}>
                {loading ? (
                  <span className="material-symbols-outlined animate-spin" style={{ fontSize: "1rem" }}>progress_activity</span>
                ) : (
                  <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>auto_awesome</span>
                )}
                {loading ? "Criando conta..." : "Criar Conta Gratuita"}
              </button>
            </form>

            <p className="text-center text-sm" style={{ color: "#7a7460" }}>
              Já tem conta?{" "}
              <Link href="/login" className="text-gold hover:underline">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
