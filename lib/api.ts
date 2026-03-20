import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove("token");
      Cookies.remove("user");
      if (typeof window !== "undefined") window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────

export const register = (data: { name: string; email: string; password: string; cpf?: string }) =>
  api.post("/api/auth/register", data).then((r) => r.data);

export const login = (data: { email: string; password: string }) =>
  api.post("/api/auth/login", data).then((r) => r.data);

export const getMe = () => api.get("/api/auth/me").then((r) => r.data);

// ── Consultas ─────────────────────────────────────────────────────────────────

export const listConsultas = () => api.get("/api/consultas/").then((r) => r.data);
export const createConsulta = (title?: string) => api.post("/api/consultas/", { title }).then((r) => r.data);
export const getConsulta = (id: number) => api.get(`/api/consultas/${id}`).then((r) => r.data);
export const sendMessage = (id: number, content: string) =>
  api.post(`/api/consultas/${id}/mensagem`, { content }).then((r) => r.data);

// ── Pagamentos ────────────────────────────────────────────────────────────────

export interface DoacaoPayload {
  amount: number;
  payment_type?: "pix" | "credit_card" | "boleto";
  card_token?: string;
  installments?: number;
  issuer_id?: string;
  payment_method_id?: string;
  cpf?: string;
}

export const createDoacao = (payload: DoacaoPayload) =>
  api.post("/api/pagamentos/doacao", payload).then((r) => r.data);

export const createCompra = (productId: number) =>
  api.post(`/api/pagamentos/compra/${productId}`).then((r) => r.data);

// ── Biblioteca ────────────────────────────────────────────────────────────────

export const listProdutos = () => api.get("/api/biblioteca/produtos").then((r) => r.data);
export const getProduto = (id: number) => api.get(`/api/biblioteca/produtos/${id}`).then((r) => r.data);
export const getMeusProdutos = () => api.get("/api/biblioteca/meus-produtos").then((r) => r.data);

// ── Admin ─────────────────────────────────────────────────────────────────────

export const adminGetUsers = (skip = 0, limit = 50, search = "") =>
  api.get("/api/admin/usuarios", { params: { skip, limit, search } }).then((r) => r.data);

export const adminUpdateUser = (id: number, data: object) =>
  api.patch(`/api/admin/usuarios/${id}`, data).then((r) => r.data);

export const adminDeleteUser = (id: number) =>
  api.delete(`/api/admin/usuarios/${id}`);

export const adminGetConfig = () => api.get("/api/admin/config").then((r) => r.data);
export const adminUpdateConfig = (data: object) =>
  api.put("/api/admin/config", data).then((r) => r.data);

export const adminGetDoacoes = (skip = 0, limit = 50) =>
  api.get("/api/admin/doacoes", { params: { skip, limit } }).then((r) => r.data);

export const adminGetVendas = (skip = 0, limit = 50) =>
  api.get("/api/admin/vendas", { params: { skip, limit } }).then((r) => r.data);

export const adminGetStats = () => api.get("/api/admin/stats").then((r) => r.data);

export const adminCreateProduct = (data: object) =>
  api.post("/api/admin/produtos", data).then((r) => r.data);

export const adminUpdateProduct = (id: number, data: object) =>
  api.patch(`/api/admin/produtos/${id}`, data).then((r) => r.data);

export const adminDeleteProduct = (id: number) =>
  api.delete(`/api/admin/produtos/${id}`);
