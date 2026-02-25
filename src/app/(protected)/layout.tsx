"use client";

import AuthProvider from "@/providers/AuthProvider";
import RoleGuard from "@/providers/RoleGuard";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import OrdersBillingSidebar from "@/components/layout/OrdersBillingSidebar";
import PhlebotomySidebar from "@/components/layout/PhlebotomySidebar";
import ReceptionSidebar from "@/components/layout/ReceptionSidebar";
import MLTSidebar from "@/components/layout/MLTSidebar";
import SeniorMLTSidebar from "@/components/layout/SeniorMLTSidebar";
import DoctorSidebar from "@/components/layout/DoctorSidebar";
import DispatchSidebar from "@/components/layout/DispatchSidebar";
import TopNav from "@/components/layout/TopNav";

function SidebarForRoute({ pathname }: { pathname: string }) {
    if (pathname.startsWith("/orders-billing")) return <OrdersBillingSidebar />;
    if (pathname.startsWith("/phlebotomy")) return <PhlebotomySidebar />;
    if (pathname.startsWith("/reception")) return <ReceptionSidebar />;
    if (pathname.startsWith("/mlt")) return <MLTSidebar />;
    if (pathname.startsWith("/verification")) return <SeniorMLTSidebar />;
    if (pathname.startsWith("/clinical")) return <DoctorSidebar />;
    if (pathname.startsWith("/dispatch")) return <DispatchSidebar />;
    return <Sidebar />;
}

export default function ProtectedLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    return (
        <AuthProvider>
            <RoleGuard>
                <div className="bg-background-light font-display text-slate-800 min-h-screen">
                    <TopNav />

                    <div className="flex pt-16 min-h-screen">
                        <SidebarForRoute pathname={pathname} />

                        <main className="flex-1 lg:ml-64 p-8">
                            {children}
                        </main>
                    </div>
                </div>
            </RoleGuard>
        </AuthProvider>
    );
}

