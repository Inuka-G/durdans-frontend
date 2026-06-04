"use client";

import { ReactNode } from "react";

export default function AuthProvider({ children }: { children: ReactNode }) {
    // Auth bypassed — render children immediately without Keycloak login
    return <>{children}</>;
}