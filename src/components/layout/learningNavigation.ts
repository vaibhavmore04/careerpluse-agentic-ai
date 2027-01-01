import { BookOpen, BrainCircuit, Compass, Cpu, LayoutDashboard } from 'lucide-react';

export function learningNavigation(workspaceHref: string) {
  return [
    { to: '/', label: 'Home', icon: BrainCircuit, match: '/' },
    { to: '/roadmap', label: 'Mission Map', icon: Compass, match: '/roadmap' },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, match: '/dashboard' },
    { to: workspaceHref, label: 'Learning Studio', icon: BookOpen, match: '/learn' },
    { to: '/workbench', label: 'AI Lab', icon: Cpu, match: '/workbench' },
  ];
}

export function isActivePage(pathname: string, route: string) {
  return pathname === route || (route !== '/' && pathname.startsWith(`${route}/`));
}
