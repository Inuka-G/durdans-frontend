export function useAuth() {
    return {
        token: null,
        user: { name: "Demo User", preferred_username: "demo" },
        roles: [],
        logout: () => {
            // No-op: auth is disabled
        },
    };
}