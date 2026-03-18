"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { login } from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form);
      saveAuth(data.access_token, data.user);
      toast.success("Bem-vindo de volta!");
      router.push("/consulta");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "E-mail ou senha incorretos";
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
              <h1 className="cinzel text-2xl font-bold text-white">Entrar</h1>
              <p className="text-sm" style={{ color: "#7a7460" }}>Acesse o Oráculo Divino</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                  type="password" required
                  className="input-gold" placeholder="Sua senha"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center mt-2" style={{ padding: "14px" }}>
                {loading ? (
                  <span className="material-symbols-outlined animate-spin" style={{ fontSize: "1rem" }}>progress_activity</span>
                ) : (
                  <span className="material-symbols-outlined icon-filled" style={{ fontSize: "1rem" }}>login</span>
                )}
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </form>

            <p className="text-center text-sm" style={{ color: "#7a7460" }}>
              Não tem conta?{" "}
              <Link href="/cadastro" className="text-gold hover:underline">Criar conta gratuita</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
