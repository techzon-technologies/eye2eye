import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { MobileHeader } from './MobileHeader';
import { ThemeToggle } from '../ThemeToggle';
import { AppNavbar } from './AppNavbar';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen w-full bg-background selection:bg-primary/20">
      <Sidebar />
      <MobileHeader />
      <main className="flex-1 md:pl-64 flex flex-col min-h-screen relative overflow-hidden">
        {/* AppNavbar removed */}
        {/* Background Gradients */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-[100px]" />
        </div>

        <div className="relative z-10 flex-1 flex flex-col p-4 md:p-8 pt-20 md:pt-8 pb-24 md:pb-8 overflow-hidden">
          {children}
        </div>
      </main>
      <MobileNav />
      <ThemeToggle />
    </div>
  );
}

