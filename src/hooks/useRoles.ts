export function useRoles() {
    return {
        roles: [],
        hasRole: () => true,
        hasAnyRole: () => true,
    };
}
