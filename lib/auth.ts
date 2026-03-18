import Cookies from "js-cookie";

export interface UserData {
  id: number;
  name: string;
  email: string;
  cpf?: string;
  consultations_remaining: number;
  is_admin: boolean;
  created_at: string;
}

export function saveAuth(token: string, user: UserData) {
  Cookies.set("token", token, { expires: 7 });
  Cookies.set("user", JSON.stringify(user), { expires: 7 });
}

export function getUser(): UserData | null {
  const raw = Cookies.get("user");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function getToken(): string | null {
  return Cookies.get("token") || null;
}

export function logout() {
  Cookies.remove("token");
  Cookies.remove("user");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}
