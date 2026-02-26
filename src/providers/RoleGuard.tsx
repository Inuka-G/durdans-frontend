"use client";

import { ReactNode } from "react";

export default function RoleGuard({ children }: { children: ReactNode }) {
    // Role guard bypassed — always render children
    return <>{children}</>;
}
