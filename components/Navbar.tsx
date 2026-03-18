"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getUser, logout, UserData } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<UserData | null>(null);
  const router = useRouter();

  useEffect(() => { setUser(getUser()); }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full nav-glass px-6 lg:px-20 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            <span className="material-symbols-outlined icon-filled text-gold animate-pulseSlow" style={{ fontSize: "1.6rem" }}>
              auto_awesome
            </span>
            <div className="absolute inset-0 blur-md bg-gold/20 rounded-full group-hover:bg-gold/35 transition-colors" />
          </div>
          <span className="cinzel text-base font-semibold tracking-wide" style={{ color: "#e8d98a" }}>
            Oráculo Divino
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          <Link className="nav-link" href="/#como-funciona">Como Funciona</Link>
          <Link className="nav-link" href="/#doe">Doação</Link>
          <Link className="nav-link" href="/biblioteca">Biblioteca</Link>
          {user?.is_admin && <Link className="nav-link" href="/admin">Admin</Link>}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/consulta" className="btn-ghost hidden sm:inline-flex">
                <span className="material-symbols-outlined" style={{ fontSize: "0.9rem" }}>person</span>
                {user.name.split(" ")[0]}
              </Link>
              <button onClick={handleLogout} className="btn-ghost">Sair</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost hidden sm:inline-flex">Entrar</Link>
              <Link href="/cadastro" className="btn-primary">
                <span className="material-symbols-outlined" style={{ fontSize: "1rem" }}>explore</span>
                Consultar Agora
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
