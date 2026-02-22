"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { getMetadata, NavItem } from "@/lib/api";
import { usePathname } from "next/navigation";

export default function TopNav() {
    const { logout, user } = useAuth();
    const pathname = usePathname();
    const [navItems, setNavItems] = useState<NavItem[]>([]);

    // Use fallback values if token parsing fails
    const userName = user?.name || user?.preferred_username || "User";

    useEffect(() => {
        async function loadMetadata() {
            try {
                const metadata = await getMetadata();
                setNavItems(metadata.navItems);
            } catch (error) {
                console.error("Failed to load metadata", error);
                // Fallback
                setNavItems([{ displayText: "Patient Management", linkUrl: "/dashboard" }]);
            }
        }
        loadMetadata();
    }, []);

    return (
        <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-50">
            <div className="flex items-center justify-between h-full px-6">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                            <span className="material-icons text-white text-xl">local_hospital</span>
                        </div>
                        <span className="text-xl font-bold tracking-tight text-slate-900">
                            DURDANS <span className="text-primary">ERP</span>
                        </span>
                    </div>
                    <nav className="hidden md:flex items-center gap-1">
                        {navItems.map((item, index) => {
                            const isActive = pathname === item.linkUrl;
                            return (
                                <Link
                                    key={index}
                                    className={`px-4 py-5 text-sm font-semibold transition-colors ${isActive
                                        ? "text-primary border-b-2 border-primary"
                                        : "text-slate-500 hover:text-primary"
                                        }`}
                                    href={item.linkUrl}
                                >
                                    {item.displayText}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={logout} className="text-sm text-slate-500 hover:text-primary transition-colors">Logout</button>
                    <div className="flex items-center gap-3 ml-2 pl-4 border-l border-slate-200">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold leading-none">{userName}</p>
                            <p className="text-xs text-slate-500">Active User</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold ring-2 ring-primary/10">
                            {userName.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
