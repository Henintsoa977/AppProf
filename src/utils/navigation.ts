import {
  BookOpen,
  ChartColumn,
  ClipboardList,
  LayoutDashboard,
  ListTree,
  School,
  Settings,
  Users,
} from 'lucide-react';
import type { NavigationItem } from '../types/navigation';

export const navigation: NavigationItem[] = [
  { path: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { path: '/eleves', label: 'Mes élèves', icon: Users },
  { path: '/classes', label: 'Mes classes', icon: School },
  { path: '/matieres', label: 'Mes matières', icon: BookOpen },
  { path: '/chapitres', label: 'Mes chapitres', icon: ListTree },
  { path: '/notes', label: 'Gestion des notes', icon: ClipboardList },
  { path: '/resultats', label: 'Résultats et moyennes', icon: ChartColumn },
  { path: '/parametres', label: 'Paramètres', icon: Settings },
];
