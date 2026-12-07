import axiosClient from "../axiosClient";

// Source unique des catégories d'effectifs (clés = colonnes backend)
export const COUNT_FIELDS = [
  { key: "men_count", label: "Hommes" },
  { key: "women_count", label: "Femmes" },
  { key: "girls_count", label: "Jeunes filles" },
  { key: "boys_count", label: "Jeunes garçons" },
  { key: "children_count", label: "Enfants" },
  { key: "newcomers_count", label: "Nouveaux venus" },
  { key: "baptism_class_count", label: "Classe de baptême" },
] as const;

export type CountKey = (typeof COUNT_FIELDS)[number]["key"];
export type Counts = Record<CountKey, number>;

export interface ChurchReport extends Counts {
  id: string;
  report_date: string; // Y-m-d
  pastor_name: string;
  total_members: number; // $appends côté modèle Laravel
}

export interface ChurchReportPayload extends Counts {
  report_date: string;
  pastor_name: string;
}

export interface Church {
  id: string;
  name: string;
  city: string | null;
  phone: string | null;
  latest_report: ChurchReport | null;
}

export type ChurchOption = Pick<Church, "id" | "name" | "city">;

export interface ChurchStats {
  churches_count: number;
  reporting_churches: number;
  total_members: number;
  by_category: Counts;
  by_city: { city: string; churches_count: number; total_members: number }[];
}

export interface CreateChurchPayload {
  name: string;
  city: string | null;
  phone: string | null;
}

export interface CreateChurchResponse {
  data: Church;
  password: string; // en clair, renvoyé une seule fois
}

export interface ChurchesListResponse {
  data: Church[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export const churchesApi = {
  index: async (page = 1, search?: string): Promise<ChurchesListResponse> => {
    const { data } = await axiosClient.get("/admin/churches", {
      params: { page, ...(search ? { search } : {}) },
    });
    return data;
  },

  stats: async (): Promise<ChurchStats> => {
    const { data } = await axiosClient.get("/admin/churches/stats");
    return data;
  },

  /** Crée l'église et renvoie son mot de passe généré (affiché une seule fois). */
  store: async (payload: CreateChurchPayload): Promise<CreateChurchResponse> => {
    const { data } = await axiosClient.post("/admin/churches", payload);
    return data;
  },

  /** Régénère le mot de passe : l'ancien accès est coupé. */
  resetPassword: async (id: string): Promise<string> => {
    const { data } = await axiosClient.post(`/admin/churches/${id}/reset-password`);
    return data.password;
  },

  /** Archivage (soft delete) : les rapports sont conservés. */
  archive: async (id: string): Promise<void> => {
    await axiosClient.delete(`/admin/churches/${id}`);
  },
};