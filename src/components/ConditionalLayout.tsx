'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from "@/layouts/Sidebar";
import PageTransition from "@/components/PageTransition";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  
  // Routes that should not show the sidebar
  const noSidebarRoutes = ['/login', '/admin-login', '/admin'];
  
  const shouldShowSidebar = pathname ? !noSidebarRoutes.some(route => pathname.startsWith(route)) : true;

  if (!shouldShowSidebar) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
