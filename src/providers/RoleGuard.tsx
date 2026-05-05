"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getMetadata, NavItem } from "@/lib/api";

const URL_MAP: Record<string, string> = {
    "/phlebotomy": "/phlebotomy/worklist",
    "/lab-reception": "/reception/accessioning",
    "/lab-testing": "/mlt/worklist",
    "/lab-supervision": "/verification/pending",
    "/pathology": "/clinical/worklist",
    "/report-dispatch": "/dispatch/dashboard",
    "/orders-billing": "/orders-billing/create-order",
};


// Maps backend linkUrl to the frontend route prefix it grants access to
const PREFIX_MAP: Record<string, string[]> = {
    "/phlebotomy": ["/phlebotomy"],
    "/lab-reception": ["/reception"],
    "/lab-testing": ["/mlt"],
    "/lab-supervision": ["/verification"],
    "/pathology": ["/clinical"],
    "/report-dispatch": ["/dispatch"],
    "/orders-billing": ["/orders-billing"],
    "/dashboard": ["/dashboard", "/patients", "/audit"], // Patient management uses dashboard, patients, and audit
    "/admin": ["/admin"],
    "/branch-admin": ["/branch-admin"],
};

export default function RoleGuard({ children }: { children: ReactNode }) {
    const [authorized, setAuthorized] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        let isMounted = true;

        async function checkAccess() {
            try {
                const metadata = await getMetadata();
                const navItems = metadata.navItems || [];

                if (!isMounted) return;

                if (navItems.length === 0) {
                    // No roles? Redirect to login or show unauthorized
                    setAuthorized(true); // Fallback to let the page handle it if no navItems
                    return;
                }

                // Collect all allowed prefixes for this user
                const allowedPrefixes: string[] = [];
                navItems.forEach((item) => {
                    const prefixes = PREFIX_MAP[item.linkUrl];
                    if (prefixes) {
                        allowedPrefixes.push(...prefixes);
                    } else {
                        allowedPrefixes.push(item.linkUrl); // fallback
                    }
                });

                // Check if the current pathname starts with any allowed prefix
                // Special case for root `/` if it somehow arrives here
                const hasAccess = allowedPrefixes.some((prefix) =>
                    pathname === prefix || pathname.startsWith(prefix + "/")
                );

                if (!hasAccess) {
                    // Redirect to the first available module
                    const firstUrl = navItems[0].linkUrl;
                    const resolvedUrl = URL_MAP[firstUrl] || firstUrl;
                    router.replace(resolvedUrl);
                } else {
                    setAuthorized(true);
                }
            } catch (error) {
                console.error("Failed to fetch metadata for role checking", error);
                // On failure, we might fallback to true to not block the app completely on network errors,
                // or redirect to a safe page. 
                if (isMounted) setAuthorized(true);
            }
        }

        checkAccess();

        return () => {
            isMounted = false;
        };
    }, [pathname, router]);

    if (!authorized) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return <>{children}</>;
}
