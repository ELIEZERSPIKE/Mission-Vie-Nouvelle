// Inscriptions + paiement en ligne : fermés tant que le compte agrégateur n'est pas ouvert.
// Ouvrir avec VITE_ONLINE_PAYMENTS_ENABLED=true (pris en compte au build).
export const ONLINE_PAYMENTS_ENABLED = import.meta.env.VITE_ONLINE_PAYMENTS_ENABLED === 'true';

// Lancement : l'admin ne voit que la gestion des églises.
// Passer à false pour réafficher tout le menu.
export const ADMIN_CHURCHES_ONLY = true;