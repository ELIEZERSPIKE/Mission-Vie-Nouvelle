import axiosClient from '../axiosClient';

export interface AcademicYear {
  id: string;
  program_id: string;
  order_index: number;
  label: string;
  starts_at: string;
  ends_at: string;
  /** Dernier jour pour s'inscrire. null : jusqu'à la fin de l'année. */
  enrollment_deadline?: string | null;
  status: 'DRAFT' | 'ACTIVE' | 'CLOSED';
  program?: { id: string; code: string; name: string };
  trimesters?: Array<{ id: string; label: string; order_index: number; status: string; starts_at: string; ends_at: string }>;
  price?: number | null;
  currency?: string;
}

export const academicYearsApi = {
  listAdmin: async (programId?: string): Promise<AcademicYear[]> => {
    const { data } = await axiosClient.get('/academic-years/admin', {
      params: programId ? { program_id: programId } : undefined,
    });
    return data;
  },

  getOne: async (id: string): Promise<AcademicYear> => {
    const { data } = await axiosClient.get(`/academic-years/${id}`);
    return data;
  },

  /**
   * Crée un niveau (Année 1, 2, 3…) d'un programme.
   * - order_index absent : niveau suivant du cycle le plus récent.
   * - Un niveau absent du cycle le plus récent le rejoint (même rentrée, mêmes dates).
   * - Un niveau déjà présent ouvre un nouveau cycle : starts_at doit être postérieur
   *   à la dernière rentrée du programme.
   */
  create: async (payload: {
    program_id: string;
    order_index?: number;
    starts_at: string;
    ends_at?: string;
    enrollment_deadline?: string;
    price?: number;
    currency?: string;
    label?: string;
    auto_generate_periods?: boolean;
    period_mode?: 'TRIMESTRE' | 'SEMESTRE';
  }): Promise<AcademicYear> => {
    const { data } = await axiosClient.post('/academic-years', payload);
    return data;
  },

  addPeriod: async (
    academicYearId: string,
    payload: { label: string; starts_at: string; ends_at: string }
  ) => {
    const { data } = await axiosClient.post(`/academic-years/${academicYearId}/trimesters`, payload);
    return data;
  },

  update: async (
    id: string,
    payload: Partial<Pick<AcademicYear, 'label' | 'starts_at' | 'ends_at' | 'status' | 'price' | 'currency'>> & {
      /** null : retire la date limite. */
      enrollment_deadline?: string | null;
    }
  ): Promise<AcademicYear> => {
    const { data } = await axiosClient.patch(`/academic-years/${id}`, payload);
    return data;
  },

  /**
   * Archive (soft delete) une année académique. Le backend répond 422 avec un
   * message et la liste des inscriptions actives si des étudiants y sont encore
   * rattachés — dans ce cas, attendre la fin de leur parcours.
   */
  remove: async (id: string): Promise<void> => {
    await axiosClient.delete(`/academic-years/${id}`);
  },
};