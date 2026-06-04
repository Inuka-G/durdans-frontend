"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PatientPortalLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();

    let pageTitle = "My Profile";
    if (pathname.includes("/reports")) pageTitle = "My Reports";
    if (pathname.includes("/history")) pageTitle = "My History";
    if (pathname.includes("/edit")) pageTitle = "Edit Profile";

    return (
        <div className="max-w-6xl mx-auto w-full">
            <nav className="flex text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-4 md:mb-6 gap-2 items-center flex-wrap">
                <Link className="hover:text-primary transition-colors" href="/patient">Patient Portal</Link>
                <span className="material-icons text-[10px]">chevron_right</span>
                <span className="text-slate-600">{pageTitle}</span>
            </nav>
            {children}
        </div>
    );
}
