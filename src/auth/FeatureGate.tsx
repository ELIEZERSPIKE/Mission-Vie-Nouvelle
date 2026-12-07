import { Outlet } from 'react-router-dom';
import MaintenancePage from '@/pages/Maintenancepage';

// Affiche la page maintenance tant que la fonctionnalité est désactivée
export function FeatureGate({ enabled }: { enabled: boolean }) {
  return enabled ? <Outlet /> : <MaintenancePage />;
}