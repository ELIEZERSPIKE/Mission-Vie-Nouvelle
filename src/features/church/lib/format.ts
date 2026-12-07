export const formatNumber = (n: number) => n.toLocaleString("fr-FR");

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });