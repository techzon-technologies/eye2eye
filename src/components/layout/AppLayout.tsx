import { ReactNode } from 'react';
import { AppNavbar } from './AppNavbar';
import { MobileNav } from './MobileNav';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <AppNavbar />
      <main className="flex-1 container mx-auto p-4 md:p-6 pb-20 md:pb-6 overflow-auto">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}

