import keycloak from"@/lib/keycloak";

export function useAuth() {
 return {
 token: keycloak.token,
 user: keycloak.tokenParsed,
 roles: keycloak.tokenParsed?.realm_access?.roles || [],
 logout: () => keycloak.logout(),
 };
}
