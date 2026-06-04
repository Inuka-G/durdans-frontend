"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthorizedReportsRoot() {
    const router = useRouter();
    useEffect(() => {
        router.replace("/dispatch/authorized-reports/REP-2023-9901");
    }, [router]);

    return (
        <div className="flex items-center justify-center h-full text-[13px] text-slate-400">
            Loading report...
        </div>
    );
}
