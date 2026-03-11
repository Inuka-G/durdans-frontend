"use client";

import { ReactNode, useEffect, useState, useRef } from"react";
import keycloak from"@/lib/keycloak";

export default function AuthProvider({ children }: { children: ReactNode }) {
 const [initialized, setInitialized] = useState(false);
 const isRun = useRef(false);

 useEffect(() => {
 if (isRun.current || !keycloak) return;
 isRun.current = true;

 keycloak
 .init({
 onLoad:"login-required",
 pkceMethod:"S256",
 checkLoginIframe: false,
 })
 .then((auth) => {
 if (!auth) {
 window.location.reload();
 } else {
 // Auto refresh token before expiry
 setInterval(() => {
 keycloak.updateToken(30).catch(() => {
 keycloak.logout();
 });
 }, 10000);

 setInitialized(true);
 }
 })
 .catch(() => {
 console.error("Keycloak initialization failed");
 });
 }, []);

 if (!initialized) {
 return (
 <div className="flex h-screen items-center justify-center bg-slate-50">
 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
 </div>
 );
 }

 return <>{children}</>;
}
