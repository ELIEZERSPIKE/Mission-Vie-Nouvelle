import axios from "axios";
import axiosClient from "../axiosClient";
import type { ChurchOption, ChurchReport, ChurchReportPayload } from "./churches";

const TOKEN_KEY = "church_token";
const NAME_KEY = "church_name";

export const CHURCH_LOGIN_PATH = "/eglise/connexion";

export const churchSession = {
  token: () => localStorage.getItem(TOKEN_KEY),
  name: () => localStorage.getItem(NAME_KEY) ?? "",
  set: (token: string, name: string) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(NAME_KEY, name);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(NAME_KEY);
  },
};

// Instance dédiée : token opaque d'église, indépendante du JWT (pas de refresh queue).
// On reprend seulement le baseURL d'axiosClient.
const churchHttp = axios.create({ baseURL: axiosClient.defaults.baseURL });

churchHttp.interceptors.request.use((config) => {
  const token = churchSession.token();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

churchHttp.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes("/church/login");
    if (error.response?.status === 401 && !isLogin) {
      churchSession.clear();
      window.location.assign(CHURCH_LOGIN_PATH);
    }
    return Promise.reject(error);
  },
);

export interface ChurchLoginResponse {
  token: string;
  church: ChurchOption;
}

export const churchSpaceApi = {
  /** Liste publique pour choisir son église (évite les fautes de frappe). */
  options: async (): Promise<ChurchOption[]> => {
    const { data } = await churchHttp.get("/churches/options");
    return data.data;
  },

  login: async (name: string, password: string): Promise<ChurchLoginResponse> => {
    const { data } = await churchHttp.post("/church/login", { name, password });
    return data;
  },

  logout: async (): Promise<void> => {
    await churchHttp.post("/church/logout");
  },

  /** Historique de l'église connectée (première page, 20 rapports). */
  reports: async (): Promise<ChurchReport[]> => {
    const { data } = await churchHttp.get("/church/reports");
    return data.data;
  },

  /** Crée un rapport, ou corrige un rapport existant si `id` est fourni. */
  saveReport: async (payload: ChurchReportPayload, id?: string): Promise<ChurchReport> => {
    const { data } = id
      ? await churchHttp.put(`/church/reports/${id}`, payload)
      : await churchHttp.post("/church/reports", payload);
    return data.data;
  },
};