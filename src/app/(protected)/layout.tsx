import AuthProvider from"@/providers/AuthProvider";
import { ReactNode } from"react";
import Sidebar from"@/components/layout/Sidebar";
import TopNav from"@/components/layout/TopNav";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
 return (
 <AuthProvider>
 <div className="bg-background-light font-display text-slate-800 min-h-screen">
 <TopNav />

 <div className="flex pt-16 min-h-screen">
 <Sidebar />

 <main className="flex-1 lg:ml-64 p-8">
 {children}
 </main>
 </div>
 </div>
 </AuthProvider>
 );
}