import { useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { TopNav } from './TopNav';

interface AppShellProps {
  children: React.ReactNode;
  activeTab?: 'dashboard' | 'events' | 'roster' | 'announcements';
}

export function AppShell({ children, activeTab }: AppShellProps) {
  const location = useLocation();

  const inferredActiveTab = (() => {
    if (activeTab) return activeTab;
    if (location.pathname.startsWith('/events')) return 'events';
    if (location.pathname.startsWith('/roster')) return 'roster';
    if (location.pathname.startsWith('/announcements')) return 'announcements';
    return 'dashboard';
  })();

  return (
    <>
      <TopNav />
      <div className="flex-1 pb-20">{children}</div>
      <BottomNav activeTab={inferredActiveTab} />
    </>
  );
}
