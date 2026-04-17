import { usePage } from "@inertiajs/react";

// ─── Types ──────────────────────────────────────────────────────────────────────

interface AuthUser {
    name: string;
    last_name?: string;
    email: string;
    role?: string;
}

interface AuthCapabilities {
    can_access_strategic_archives?: boolean;
    can_use_advanced_search?: boolean;
    can_export_documents?: boolean;
}

interface PageProps {
    auth: {
        user: AuthUser;
        permissions?: string[];
        capabilities?: AuthCapabilities;
    };
    [key: string]: unknown;
}

// ─── Role hierarchy ──────────────────────────────────────────────────────────────
// Roles that have full administrative access
const ADMIN_ROLES = new Set([
    "super_admin",
    "admin",
    "administrateur",   // Laravel / DB variant
    "direction",        // Legacy variant
]);

// Roles that can create/modify documents (but not manage users or system config)
const GESTIONNAIRE_ROLES = new Set([
    "gestionnaire",
    "employé",         // Renamed from 'utilisateur' in register form
]);

// ─── Hook ────────────────────────────────────────────────────────────────────────

export function useRole() {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user ?? { name: "", email: "" };
    const role = (user.role ?? "").toLowerCase();
    const permissions = auth?.permissions ?? [];
    const capabilities = auth?.capabilities ?? {};

    /** Full admin: can do everything */
    const isAdmin = ADMIN_ROLES.has(role);

    /** Gestionnaire: can create/upload documents but not manage users */
    const isGestionnaire = GESTIONNAIRE_ROLES.has(role) || isAdmin;

    /** Lecteur / Auditeur: read-only access */
    const isReadOnly = !isAdmin && !GESTIONNAIRE_ROLES.has(role);

    const canAccessStrategicArchives = capabilities.can_access_strategic_archives ?? permissions.includes("archives_strategiques");
    const canUseAdvancedSearch = capabilities.can_use_advanced_search ?? (isAdmin || permissions.includes("recherche_avancee"));
    const canExportDocuments = capabilities.can_export_documents ?? (isAdmin || permissions.includes("export") || permissions.includes("export_documents"));

    return {
        user,
        role,
        permissions,
        isAdmin,
        isGestionnaire,
        isReadOnly,
        canAccessStrategicArchives,
        canUseAdvancedSearch,
        canExportDocuments,
        /** Convenient guard: returns value only if admin, otherwise null/fallback */
        ifAdmin: <T>(val: T, fallback: T | null = null) => (isAdmin ? val : fallback),
    };
}
