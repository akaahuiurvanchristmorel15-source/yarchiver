import { Head, router, usePage } from "@inertiajs/react";
import { UserRoundCog } from "lucide-react";
import { useState } from "react";
import { useRole } from "@/hooks/useRole";


// ─── Types ─────────────────────────────────────────────────────────────────────

type Role = "super_admin" | "admin" | "gestionnaire" | "lecteur" | "auditeur";
type Status = "actif" | "inactif" | "suspendu" | "en_attente";

interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: Role;
    department: string;
    status: Status;
    lastLogin: string;
    createdAt: string;
    permissions: string[];
    actionsCount: number;
    twoFA: boolean;
    avatar?: string;
}

interface ActivityLog {
    userId: string;
    action: string;
    document: string;
    date: string;
    ip: string;
}

interface UserStat {
    val: string;
    label: string;
    delta: string;
    icon: string;
    up: boolean;
}

interface PageProps {
    userStats: UserStat[];
    users: User[];
    activityLogs: ActivityLog[];
    roles?: Array<{ name: string; display_name: string; description: string; permissions: string[] }>;
    [key: string]: unknown;
}

const roleConfig: Record<Role, { label: string; color: string; bg: string; border: string; description: string }> = {
    super_admin: { label: "Direction", color: "var(--primary)", bg: "rgba(59,130,246,.1)", border: "rgba(59,130,246,.4)", description: "Accès complet aux archives stratégiques, avec consultation globale, recherche avancée et export de documents" },
    admin: { label: "Admin", color: "var(--accent)", bg: "rgba(139,92,246,.1)", border: "rgba(139,92,246,.4)", description: "Gestion complète sauf paramètres système" },
    gestionnaire: { label: "Gestionnaire", color: "var(--success)", bg: "rgba(34,197,94,.1)", border: "rgba(34,197,94,.4)", description: "Création et modification de documents" },
    lecteur: { label: "Lecteur", color: "var(--textGray)", bg: "rgba(107,114,128,.08)", border: "rgba(107,114,128,.3)", description: "Consultation uniquement" },
    auditeur: { label: "Auditeur", color: "var(--secondary)", bg: "rgba(96,165,250,.1)", border: "rgba(96,165,250,.4)", description: "Lecture + accès aux journaux d'audit" },
};

const statusConfig: Record<Status, { label: string; color: string; bg: string; border: string; dot: string }> = {
    actif: { label: "Actif", color: "var(--success)", bg: "rgba(34,197,94,.07)", border: "rgba(34,197,94,.3)", dot: "●" },
    inactif: { label: "Inactif", color: "var(--muted-foreground)", bg: "rgba(107,114,128,.07)", border: "rgba(107,114,128,.3)", dot: "○" },
    suspendu: { label: "Suspendu", color: "var(--danger)", bg: "rgba(220,38,38,.07)", border: "rgba(220,38,38,.3)", dot: "✕" },
    en_attente: { label: "En attente", color: "var(--primary)", bg: "rgba(59,130,246,.07)", border: "rgba(59,130,246,.3)", dot: "◌" },
};

const permIcons: Record<string, string> = {
    lecture: "👁", écriture: "✏️", export: "↓", audit: "◉", tout: "◈",
};

// ─── Sub-components ────────────────────────────────────────────────────────────

function UserAvatar({ user, size = 32 }: { user: User; size?: number }) {
    const colors: Record<Role, string> = {
        super_admin: "var(--primary)", admin: "var(--accent)", gestionnaire: "var(--success)", lecteur: "var(--textGray)", auditeur: "var(--secondary)",
    };
    const initials = `${user.firstName[0]}${user.lastName[0]}`;
    return (
        <div className="flex items-center justify-center font-bold flex-shrink-0"
            style={{ width: size, height: size, background: `${colors[user.role]}22`, color: colors[user.role], fontSize: size * 0.34, borderRadius: "2px" }}>
            {initials}
        </div>
    );
}

const getStatConfig = (label: string, defaultIcon: string) => {
    const t = label.toLowerCase();
    if (t.includes('utilisateur') || t.includes('user') || t.includes('compte')) return { icon: '👥', color: '#60a5fa' };
    if (t.includes('document') || t.includes('archive')) return { icon: '📄', color: '#4ade80' };
    if (t.includes('taille') || t.includes('size') || t.includes('stockage')) return { icon: '💾', color: '#a78bfa' };
    if (t.includes('dossier') || t.includes('catégorie') || t.includes('folder')) return { icon: '📁', color: '#fbbf24' };
    if (t.includes('vue') || t.includes('consult') || t.includes('téléchargement') || t.includes('accès')) return { icon: '👁️', color: '#22d3ee' };
    if (t.includes('index') || t.includes('recherche')) return { icon: '🔍', color: '#f472b6' };
    if (t.includes('actif') || t.includes('en ligne')) return { icon: '🟢', color: '#4ade80' };
    if (t.includes('suspendu') || t.includes('inactif') || t.includes('bloqué')) return { icon: '🔴', color: '#f87171' };
    return { icon: defaultIcon || '📊', color: '#3b82f6' };
};

function StatCard({ val, label, delta, icon, up }: { val: string; label: string; delta: string; icon: string; up: boolean }) {
    const config = getStatConfig(label, icon);
    return (
        <div
            className="rounded-md shadow-md border border-[var(--border)] hover:border-[var(--card-hover)] p-3 sm:p-5 transition-all duration-300 group relative overflow-hidden"
            style={{
                '--card-hover': config.color,
                background: `linear-gradient(to bottom right, var(--card), ${config.color}15)`
            } as React.CSSProperties}
        >
            <div className="absolute right-2 sm:right-3 bottom-0 sm:bottom-2 text-[45px] sm:text-[60px] opacity-[0.03] group-hover:opacity-[0.08] transition-opacity select-none" style={{ color: config.color }}>{config.icon}</div>
            <div className="flex items-start justify-between mb-3 relative z-10">
                <span className="text-[14px] sm:text-[18px] transition-colors" style={{ color: config.color }}>{config.icon}</span>
                <span className="text-[14px] sm:text-[14px] px-1.5 sm:px-2 py-0.5 border tracking-widest bg-[var(--background)]"
                    style={{ color: up ? "var(--success)" : "var(--error)", borderColor: up ? "rgba(74,222,128,.3)" : "rgba(224,80,80,.3)" }}>
                    {delta}
                </span>
            </div>
            <div className="font-['Inter'] font-bold text-[30px] sm:text-[35px] text-[var(--foreground)] leading-none mb-1 relative z-10">{val}</div>
            <div className="text-[13px] sm:text-[13px] tracking-[0.18em] uppercase relative z-10 font-medium" style={{ color: config.color }}>{label}</div>
        </div>
    );
}
// ─── Modal shell ───────────────────────────────────────────────────────────────

function Modal({ title, onClose, children, footer, wide }: {
    title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean;
}) {
    return (
        <div className="fixed inset-0 bg-[rgba(0,0,0,.85)] z-[9999] flex items-center justify-center px-4"
            onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="bg-[var(--card)] border border-[var(--border)] flex flex-col w-full"
                style={{ maxWidth: wide ? "1100px" : "650px", width: "100%", maxHeight: "95vh" }}>
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[var(--border)] gap-3">
                    <span className="text-[13px] sm:text-[14px] text-[var(--foreground)] tracking-wide truncate font-bold uppercase">{title}</span>
                    <button onClick={onClose} className="text-[var(--muted-foreground)] hover:text-[#3b82f6] transition-colors text-lg leading-none flex-shrink-0">✕</button>
                </div>
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">{children}</div>
                {footer && <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 px-4 sm:px-6 py-4 border-t border-[var(--border)]">{footer}</div>}
            </div>
        </div>
    );
}

function Btn({ children, onClick, primary, danger, ghost }: { children: React.ReactNode; onClick?: () => void; primary?: boolean; danger?: boolean; ghost?: boolean }) {

    const base = "text-[10px] sm:text-[11px] px-3 sm:px-5 py-2 tracking-widest font-sans font-bold transition-all cursor-pointer border whitespace-nowrap uppercase";

    if (primary) {
        return <button onClick={onClick} className={base} style={{ background: "#3b82f6", color: "white", borderColor: "#3b82f6" }}>{children}</button>;
    }

    if (ghost) {
        return <button onClick={onClick} className={base} style={{ borderColor: "var(--border)", color: "var(--muted-foreground)", background: "transparent" }}>{children}</button>;
    }

    if (danger) {
        return <button onClick={onClick} className={base} style={{ borderColor: "rgba(239,68,68,.4)", color: "#ef4444", background: "transparent" }}>{children}</button>;
    }

    return <button onClick={onClick} className={base} style={{ borderColor: "var(--border)", color: "var(--muted-foreground)", background: "transparent" }}>{children}</button>;
}

const FormField = ({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) => (
    <div>
        <div className="text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-1.5 font-bold">{label}</div>
        {children}
        {error && <div className="text-[10px] text-[#ef4444] mt-1 font-bold">{error}</div>}
    </div>
);

const inputCls = "w-full bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] text-[12px] font-sans px-3 py-2 outline-none focus:border-[#3b82f6] placeholder:text-[var(--muted-foreground)] placeholder:italic transition-colors";
const selectCls = "w-full bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] text-[12px] font-sans px-3 py-2 outline-none focus:border-[#3b82f6] transition-colors";

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function Utilisateurs() {
    const { isAdmin } = useRole();
    const { userStats, users, activityLogs, roles } = usePage<PageProps>().props;
    const [activeTab, setActiveTab] = useState<"liste" | "roles" | "journal">("liste");
    const [search, _setSearch] = useState("");
    const [filterRole, _setFilterRole] = useState<string>("Tous");
    const [filterStatus, _setFilterStatus] = useState<string>("Tous");
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [modal, setModal] = useState<null | "create" | "edit" | "detail" | "suspend" | "delete" | "permissions">(null);

    // Form state for create/edit
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        password_confirmation: "",
        role: "lecteur",
        department: "",
        status: "en_attente",
    });
    const [changePassword, setChangePassword] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    // Role permissions configuration
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
    const [permissionConfigOpen, setPermissionConfigOpen] = useState(false);

    // Switch account state
    const [showSwitchAccount, setShowSwitchAccount] = useState(false);
    const [switchEmail, setSwitchEmail] = useState("");
    const [switchPassword, setSwitchPassword] = useState("");
    const [switchError, setSwitchError] = useState("");
    const [switchLoading, setSwitchLoading] = useState(false);

    const safeUsers = users ?? [];
    const safeActivityLogs = activityLogs ?? [];

    // Journal pagination
    const LOGS_PER_PAGE = 20;
    const [logPage, setLogPage] = useState(1);
    const totalLogPages = Math.max(1, Math.ceil(safeActivityLogs.length / LOGS_PER_PAGE));
    const paginatedLogs = safeActivityLogs.slice((logPage - 1) * LOGS_PER_PAGE, logPage * LOGS_PER_PAGE);

    // Users list pagination
    const USERS_PER_PAGE = 10;
    const [userPage, setUserPage] = useState(1);

    const filtered = safeUsers.filter(u => {
        const q = search.toLowerCase();
        const matchQ = !q || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(q);
        const matchRole = filterRole === "Tous" || u.role === filterRole;
        const matchStatus = filterStatus === "Tous" || u.status === filterStatus;

        return matchQ && matchRole && matchStatus;
    });

    const totalUserPages = Math.max(1, Math.ceil(filtered.length / USERS_PER_PAGE));
    const paginatedUsers = filtered.slice((userPage - 1) * USERS_PER_PAGE, userPage * USERS_PER_PAGE);

    // Reset to page 1 when filters change
    const setSearch = (v: string) => { _setSearch(v); setUserPage(1); };
    const setFilterRole = (v: string) => { _setFilterRole(v); setUserPage(1); };
    const setFilterStatus = (v: string) => { _setFilterStatus(v); setUserPage(1); };

    const toggleSelect = (id: string) => {
        setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
    };
    const toggleAll = () => {
        setSelected(prev => prev.size === paginatedUsers.length ? new Set() : new Set(paginatedUsers.map(u => u.id)));
    };

    const openModal = (type: typeof modal, user?: User) => {
        if (user) {
            setSelectedUser(user);
            setFormData({
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                password: "",
                password_confirmation: "",
                role: user.role,
                department: user.department,
                status: user.status,
            });
            setChangePassword(false);
        } else {
            setSelectedUser(null);
            setFormData({
                firstName: "",
                lastName: "",
                email: "",
                password: "",
                password_confirmation: "",
                role: "lecteur",
                department: "",
                status: "en_attente",
            });
            setChangePassword(false);
        }
        setFormErrors({});
        setModal(type);
    };

    // Mapping rôles frontend → rôles DB
    const roleToDb: Record<string, string> = {
        super_admin: "direction",
        admin: "administrateur",
        gestionnaire: "gestionnaire",
        lecteur: "employe",
        auditeur: "auditeur",
    };

    const handleSubmitUser = () => {
        const errors: Record<string, string> = {};

        // Validation
        if (!formData.firstName.trim()) errors.firstName = "Le prénom est requis";
        if (!formData.lastName.trim()) errors.lastName = "Le nom est requis";
        if (!formData.email.trim()) errors.email = "L'email est requis";
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = "Email invalide";
        if (modal === "create" && !formData.password) errors.password = "Le mot de passe est requis";
        if (modal === "create" && formData.password && formData.password.length < 8) errors.password = "Minimum 8 caractères";
        if (modal === "create" && formData.password !== formData.password_confirmation) errors.password_confirmation = "Les mots de passe ne correspondent pas";

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        if (modal === "create") {
            const payload = {
                ...formData,
                role: roleToDb[formData.role] || formData.role,
            };
            router.post('/users', payload, {
                onError: (errors) => {
                    setFormErrors(errors as Record<string, string>);
                },
                onSuccess: () => {
                    setModal(null);
                    setFormData({
                        firstName: "",
                        lastName: "",
                        email: "",
                        password: "",
                        password_confirmation: "",
                        role: "lecteur",
                        department: "",
                        status: "en_attente",
                    });
                }
            });
        } else if (modal === "edit" && selectedUser) {
            // Pour l'édition, on envoie seulement les champs non-vides
            const updateData: Record<string, any> = {};
            if (formData.firstName !== selectedUser.firstName) updateData.firstName = formData.firstName;
            if (formData.lastName !== selectedUser.lastName) updateData.lastName = formData.lastName;
            if (formData.email !== selectedUser.email) updateData.email = formData.email;
            if (formData.role !== selectedUser.role) updateData.role = roleToDb[formData.role] || formData.role;
            if (formData.department !== selectedUser.department) updateData.department = formData.department;
            if (formData.status !== selectedUser.status) updateData.status = formData.status;

            router.put(`/users/${selectedUser.id}`, updateData, {
                onError: (errors) => {
                    setFormErrors(errors as Record<string, string>);
                },
                onSuccess: () => {
                    setModal(null);
                    setFormErrors({});
                }
            });
        }
    };

    const handleStatusChange = (userId: string, status: Status) => {
        router.post(`/users/${userId}/set-status`, { status }, {
            preserveScroll: true,
            onSuccess: () => {
                setModal(null);
            },
        });
    };

    const handleSuspend = () => {
        if (selectedUser) {
            handleStatusChange(selectedUser.id, 'suspendu');
        }
    };

    const handleDelete = () => {
        const ids = Array.from(selected);

        if (ids.length > 0) {
            ids.forEach(id => {
                router.delete(`/users/${id}`);
            });
            setModal(null);
            setSelected(new Set());
        }
    };

    // All available permissions
    const allPermissions = ["lecture", "consultation_globale", "recherche_avancee", "écriture", "export", "export_documents", "audit", "administration", "paramètres_système", "archives_strategiques"];

    const openPermissionConfig = (role: Role) => {
        setSelectedRole(role);

        // Get backend role name from role enum
        const roleMap: Record<Role, string> = {
            super_admin: "direction",
            admin: "administrateur",
            gestionnaire: "gestionnaire",
            lecteur: "employe",
            auditeur: "auditeur",
        };

        const backendRoleName = roleMap[role];
        const roleRecord = (roles || []).find(r => r.name === backendRoleName);
        const currentPerms = roleRecord?.permissions || [];

        setRolePermissions({ [role]: currentPerms });
        setPermissionConfigOpen(true);
    };

    const handlePermissionChange = (permission: string) => {
        if (!selectedRole) return;
        const currentPerms = rolePermissions[selectedRole] || [];
        const newPerms = currentPerms.includes(permission)
            ? currentPerms.filter(p => p !== permission)
            : [...currentPerms, permission];
        setRolePermissions({ ...rolePermissions, [selectedRole]: newPerms });
    };

    const savePermissions = () => {
        if (!selectedRole) return;
        const permsToSave = rolePermissions[selectedRole] || [];

        // Map the role display name to the backend role name
        const roleMap: Record<Role, string> = {
            super_admin: "direction",
            admin: "administrateur",
            gestionnaire: "gestionnaire",
            lecteur: "employe",
            auditeur: "auditeur",
        };

        router.put(`/roles/${roleMap[selectedRole]}/permissions`, { permissions: permsToSave }, {
            onSuccess: () => {
                setPermissionConfigOpen(false);
                setSelectedRole(null);
            },
            onError: (errors) => {
                console.error("Erreur lors de la mise à jour des permissions:", errors);
            },
        });
    };

    const handleSwitchAccount = async () => {
        if (!switchEmail.trim() || !switchPassword.trim()) {
            setSwitchError("Veuillez remplir tous les champs.");
            return;
        }

        setSwitchLoading(true);
        setSwitchError("");

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

            // Déconnexion
            await fetch('/logout', {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                    'Accept': 'application/json',
                },
            });

            // Récupérer un nouveau token CSRF après déconnexion
            const pageResp = await fetch('/', { headers: { 'Accept': 'text/html' } });
            const html = await pageResp.text();
            const match = html.match(/csrf-token[^>]*content="([^"]+)"/);
            const newToken = match ? match[1] : csrfToken;

            // Connexion avec le nouveau compte
            const loginResponse = await fetch('/login', {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': newToken,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    email: switchEmail,
                    password: switchPassword,
                }),
            });

            if (loginResponse.ok || loginResponse.status === 302 || loginResponse.redirected) {
                window.location.href = '/dashboard';
            } else {
                const data = await loginResponse.json().catch(() => null);
                setSwitchError(data?.message || data?.errors?.email?.[0] || 'Email ou mot de passe incorrect.');
                setSwitchLoading(false);
            }
        } catch {
            setSwitchError('Erreur de connexion. Veuillez réessayer.');
            setSwitchLoading(false);
        }
    };

    return (
        <>
            <Head title="Utilisateurs — Administration" />

            <div className="w-full max-w-[1300px] mx-auto px-3 sm:px-6 py-6 sm:py-8">

                {/* ── Header ── */}
                {/* RESPONSIVE */}

                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 text-[#3b82f6] text-[14px] tracking-[0.22em] uppercase mb-3">
                            <span className="w-1 h-1 rounded-full bg-[#3b82f6]" />
                            Administration des accès
                        </div>
                        <h1 className="font-['Inter'] text-[30px] sm:text-[32px] lg:text-[36px] font-bold text-[var(--foreground)] leading-tight mb-1">
                            Gestion des <em className="text-[#3b82f6] not-italic">utilisateurs</em>
                        </h1>
                        <div className="text-[14px] text-[var(--muted-foreground)] tracking-wide">{safeUsers.length} comptes · {safeUsers.filter(u => u.status === "actif").length} actifs</div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:gap-3">
                        {/* Actions groupées — admins seulement */}
                        {isAdmin && selected.size > 0 && (
                            <>
                                <span className="text-[14px] text-[#3b82f6] border border-[rgba(59,130,246,.4)] px-3 py-2 text-center font-bold">
                                    {selected.size} sélectionné{selected.size > 1 ? "s" : ""}
                                </span>
                                <Btn onClick={() => openModal("suspend")}>Suspendre</Btn>
                                <Btn danger onClick={() => openModal("delete")}>Supprimer</Btn>
                            </>
                        )}
                        {/* Créer utilisateur — admins seulement */}
                        {isAdmin && (
                            <button onClick={() => openModal("create")}
                                className="flex items-center justify-center gap-2 bg-[#3b82f6] text-white text-[14px] tracking-[0.15em] px-5 py-2 hover:opacity-90 transition-opacity font-sans font-bold whitespace-nowrap">
                                + Nouvel utilisateur
                            </button>
                        )}
                        {/* Switch account — always visible */}
                        <div className="flex flex-row items-center gap-2">
                            <button
                                onClick={() => { setShowSwitchAccount(true); setSwitchEmail(""); setSwitchPassword(""); setSwitchError(""); }}
                                title="Changer de compte"
                                className="w-9 h-9 border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all duration-200"
                            >
                                <UserRoundCog className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── Stats ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
                    {(userStats ?? []).map((s) => (
                        <StatCard key={s.label} val={s.val} label={s.label} delta={s.delta} icon={s.icon} up={s.up} />
                    ))}
                </div>

                {/* ── Tabs ── */}
                <div className="flex gap-0 border-b border-[var(--border)] mb-6 overflow-x-auto">
                    {(["liste", "roles", "journal"] as const).map(t => (
                        <button key={t} onClick={() => setActiveTab(t)}
                            className="px-3 sm:px-5 py-2.5 text-[10px] sm:text-[11px] tracking-[0.14em] uppercase border-b-2 transition-all capitalize whitespace-nowrap"
                            style={{ borderColor: activeTab === t ? "#3b82f6" : "transparent", color: activeTab === t ? "#3b82f6" : "var(--muted-foreground)" }}>
                            {t === "liste" ? "Liste" : t === "roles" ? "Rôles" : "Journal"}
                        </button>
                    ))}
                </div>

                {/* ══════════ TAB: Liste ══════════ */}
                {activeTab === "liste" && (
                    <div className="bg-[var(--card)] border border-[var(--border)]">
                        {/* Toolbar */}
                        <div className="flex items-center gap-2 lg:gap-3 px-3 lg:px-5 py-3 border-b border-[var(--border)] flex-wrap">
                            <div className="flex items-center gap-2 bg-[var(--background)] border border-[var(--border)] px-3 py-1.5 flex-1 min-w-[140px]">
                                <span className="text-[var(--muted-foreground)] text-sm">⌕</span>
                                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Nom, email…"
                                    className="bg-transparent text-[14px] text-[var(--foreground)] font-sans outline-none placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic w-full tracking-wide" />
                            </div>
                            <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
                                className={`${selectCls} w-full sm:w-auto text-[14px]`}>
                                <option>Tous</option>
                                {Object.entries(roleConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                                className={`${selectCls} w-full sm:w-auto text-[11px]`}>
                                <option>Tous</option>
                                {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                            <span className="text-[13px] text-[var(--muted-foreground)] w-full sm:w-auto sm:ml-auto">{filtered.length} utilisateur{filtered.length !== 1 ? "s" : ""}</span>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b border-[var(--border)] hidden lg:table-row" style={{ background: "rgba(255,255,255,.01)" }}>
                                        <th className="w-10 px-4 py-3"><input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleAll} className="accent-[#3b82f6]" /></th>
                                        <th className="text-left px-4 py-3 text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Utilisateur</th>
                                        <th className="text-left px-4 py-3 text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Rôle</th>
                                        <th className="text-left px-4 py-3 text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Département</th>
                                        <th className="text-left px-4 py-3 text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Dernière connexion</th>
                                        <th className="text-left px-4 py-3 text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">2FA</th>
                                        <th className="text-left px-4 py-3 text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Statut</th>
                                        <th className="px-4 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedUsers.map(u => {
                                        const rc = roleConfig[u.role];
                                        const sc = statusConfig[u.status];
                                        const isSel = selected.has(u.id);

                                        return (
                                            <tr key={u.id}
                                                className="border-b border-[rgba(30,30,30,.6)] transition-colors cursor-pointer group lg:hover:bg-[rgba(59,130,246,.025)] block lg:table-row mb-4 lg:mb-0 border-0 lg:border-b bg-[var(--input)] lg:bg-transparent"
                                                style={{ background: isSel ? "rgba(59,130,246,.04)" : undefined }}
                                                onClick={() => openModal("detail", u)}
                                            >
                                                {/* Mobile view */}
                                                <td colSpan={8} className="lg:hidden p-4">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                                            <input
                                                                type="checkbox"
                                                                checked={isSel}
                                                                onChange={() => toggleSelect(u.id)}
                                                                onClick={e => e.stopPropagation()}
                                                                className="accent-[#3b82f6] mt-1 flex-shrink-0"
                                                            />
                                                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                                                <UserAvatar user={u} size={40} />
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="text-[13px] text-[var(--foreground)] font-semibold">{u.firstName} {u.lastName}</div>
                                                                    <div className="text-[11px] text-[var(--muted-foreground)] truncate mb-2">{u.email}</div>
                                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                                        <span className="text-[11px] px-1.5 py-0.5 border" style={{ color: rc.color, background: rc.bg, borderColor: rc.border }}>
                                                                            {rc.label}
                                                                        </span>
                                                                        <span className="text-[11px] px-1.5 py-0.5 border flex items-center gap-1" style={{ color: sc.color, background: sc.bg, borderColor: sc.border }}>
                                                                            {sc.dot} {sc.label}
                                                                        </span>
                                                                        {u.twoFA && <span className="text-[9px] px-1.5 py-0.5 border border-[rgba(74,222,128,.3)] text-[#4ade80]">2FA</span>}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1 flex-shrink-0">
                                                            <button onClick={e => { e.stopPropagation(); openModal("detail", u); }}
                                                                className="text-[12px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">Voir</button>
                                                            {isAdmin && (
                                                                <button onClick={e => { e.stopPropagation(); openModal("edit", u); }}
                                                                    className="text-[12px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">✎</button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Desktop view */}
                                                <td className="hidden lg:table-cell px-4 py-3" onClick={e => { e.stopPropagation(); toggleSelect(u.id); }}>
                                                    <input type="checkbox" checked={isSel} onChange={() => { }} className="accent-[#3b82f6]" />
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <UserAvatar user={u} />
                                                        <div className="min-w-0">
                                                            <div className="text-[13px] text-[var(--foreground)] tracking-wide group-hover:text-[#3b82f6] transition-colors">
                                                                {u.firstName} {u.lastName}
                                                            </div>
                                                            <div className="text-[12px] text-[var(--muted-foreground)] truncate max-w-[180px]">{u.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <span className="text-[12px] px-2 py-0.5 border" style={{ color: rc.color, background: rc.bg, borderColor: rc.border }}>
                                                        {rc.label}
                                                    </span>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3 text-[12px] text-[var(--muted-foreground)]">{u.department}</td>
                                                <td className="hidden lg:table-cell px-4 py-3 text-[12px] text-[var(--muted-foreground)]">{u.lastLogin}</td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <span className="text-[13px]" style={{ color: u.twoFA ? "#4ade80" : "var(--muted-foreground)" }}>
                                                        {u.twoFA ? "● Activé" : "○ Non"}
                                                    </span>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <span className="text-[13px] px-2 py-0.5 border flex items-center gap-1 w-fit"
                                                        style={{ color: sc.color, background: sc.bg, borderColor: sc.border }}>
                                                        {sc.dot} {sc.label}
                                                    </span>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={e => { e.stopPropagation(); openModal("detail", u); }}
                                                            className="text-[12px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">Voir</button>
                                                        {/* Éditer / Suspendre — admins seulement */}
                                                        {isAdmin && (
                                                            <>
                                                                <button onClick={e => { e.stopPropagation(); openModal("edit", u); }}
                                                                    className="text-[12px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">Éditer</button>
                                                                {u.status === "actif" ? (
                                                                    <button onClick={e => { e.stopPropagation(); openModal("suspend", u); }}
                                                                        className="text-[12px] border border-[rgba(224,80,80,.2)] px-2 py-1 text-[#e05050] hover:bg-[rgba(224,80,80,.05)] transition-all">Suspendre</button>
                                                                ) : u.status === "suspendu" ? (
                                                                    <button onClick={e => { e.stopPropagation(); handleStatusChange(u.id, "actif"); }}
                                                                        className="text-[12px] border border-[rgba(16,185,129,.3)] px-2 py-1 text-[#10b981] hover:bg-[rgba(16,185,129,.05)] transition-all">Réactiver</button>
                                                                ) : u.status === "en_attente" || u.status === "inactif" ? (
                                                                    <button onClick={e => { e.stopPropagation(); handleStatusChange(u.id, "actif"); }}
                                                                        className="text-[12px] border border-[rgba(16,185,129,.3)] px-2 py-1 text-[#10b981] hover:bg-[rgba(16,185,129,.05)] transition-all">Activer</button>
                                                                ) : null}
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 lg:px-5 py-3 border-t border-[var(--border)] text-center sm:text-left">
                            <span className="text-[11px] text-[var(--muted-foreground)]">
                                Affichage {filtered.length === 0 ? 0 : (userPage - 1) * USERS_PER_PAGE + 1}–{Math.min(userPage * USERS_PER_PAGE, filtered.length)} sur {filtered.length} utilisateur{filtered.length !== 1 ? "s" : ""}
                            </span>
                            {totalUserPages > 1 && (
                                <div className="flex gap-1 flex-wrap justify-center">
                                    <button
                                        onClick={() => setUserPage(p => Math.max(1, p - 1))}
                                        disabled={userPage === 1}
                                        className="w-7 h-7 border border-[var(--border)] text-[11px] transition-all flex-shrink-0"
                                        style={{ color: userPage === 1 ? "var(--foreground)" : "var(--muted-foreground)", cursor: userPage === 1 ? "not-allowed" : "pointer" }}
                                    >‹</button>
                                    {Array.from({ length: totalUserPages }, (_, i) => i + 1)
                                        .filter(p => p === 1 || p === totalUserPages || Math.abs(p - userPage) <= 1)
                                        .reduce<(number | string)[]>((acc, p, idx, arr) => {
                                            if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("…");
                                            acc.push(p);
                                            return acc;
                                        }, [])
                                        .map((p, i) =>
                                            typeof p === "string" ? (
                                                <span key={`e${i}`} className="w-7 h-7 flex items-center justify-center text-[11px] text-[var(--muted-foreground)]">…</span>
                                            ) : (
                                                <button
                                                    key={p}
                                                    onClick={() => setUserPage(p)}
                                                    className="w-7 h-7 border text-[11px] transition-all flex-shrink-0"
                                                    style={{
                                                        borderColor: p === userPage ? "#3b82f6" : "var(--border)",
                                                        background: p === userPage ? "rgba(59,130,246,.1)" : "transparent",
                                                        color: p === userPage ? "#3b82f6" : "var(--muted-foreground)",
                                                    }}
                                                >{p}</button>
                                            )
                                        )
                                    }
                                    <button
                                        onClick={() => setUserPage(p => Math.min(totalUserPages, p + 1))}
                                        disabled={userPage === totalUserPages}
                                        className="w-7 h-7 border border-[var(--border)] text-[11px] transition-all flex-shrink-0"
                                        style={{ color: userPage === totalUserPages ? "var(--foreground)" : "var(--muted-foreground)", cursor: userPage === totalUserPages ? "not-allowed" : "pointer" }}
                                    >›</button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ══════════ TAB: Roles ══════════ */}
                {activeTab === "roles" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {Object.entries(roleConfig).map(([key, rc]) => {
                            const roleUsers = safeUsers.filter(u => u.role === key as Role);
                            const perms = {
                                super_admin: ["Consultation", "Consultation globale", "Recherche avancée", "Création", "Modification", "Suppression", "Export", "Export documents", "Audit", "Administration", "Paramètres système", "Archives stratégiques"],
                                admin: ["Consultation", "Recherche avancée", "Création", "Modification", "Suppression", "Export", "Export documents", "Audit", "Administration"],
                                gestionnaire: ["Consultation", "Création", "Modification", "Export", "Export documents"],
                                lecteur: ["Consultation"],
                                auditeur: ["Consultation", "Audit"],
                            }[key as Role] || [];

                            return (
                                <div key={key} className="bg-[var(--card)] border border-[var(--border)] p-4 lg:p-6 hover:border-[#3b82f6] transition-all group">
                                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 border flex items-center justify-center text-lg transition-colors group-hover:border-[#3b82f6] flex-shrink-0"
                                                style={{ borderColor: rc.border, background: rc.bg }}>
                                                <span style={{ color: rc.color }}>◈</span>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-[14px] text-[var(--foreground)] tracking-wide mb-1">{rc.label}</div>
                                                <div className="text-[11px] text-[var(--muted-foreground)] tracking-wide">{rc.description}</div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 lg:gap-3 w-full lg:w-auto">
                                            <span className="text-[11px] text-[var(--muted-foreground)]">{roleUsers.length} utilisateur{roleUsers.length !== 1 ? "s" : ""}</span>
                                            <button onClick={() => openPermissionConfig(key as Role)} className="text-[10px] border border-[var(--border)] px-3 py-1.5 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all whitespace-nowrap">
                                                Configurer →
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-6 lg:gap-8">
                                        {/* Permissions */}
                                        <div className="flex-1">
                                            <div className="text-[10px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-3">Permissions</div>
                                            <div className="flex flex-wrap gap-2">
                                                {["Consultation", "Consultation globale", "Recherche avancée", "Création", "Modification", "Suppression", "Export", "Export documents", "Audit", "Administration", "Paramètres système", "Archives stratégiques"].map(p => {
                                                    const has = perms.includes(p);

                                                    return (
                                                        <span key={p} className="text-[9px] sm:text-[10px] px-2 py-1 border tracking-wide flex items-center gap-1.5 whitespace-nowrap"
                                                            style={{ color: has ? rc.color : "var(--foreground)", borderColor: has ? rc.border : "var(--border)", background: has ? rc.bg : "transparent" }}>
                                                            {has ? "✓" : "○"} {p}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Users in role */}
                                        {roleUsers.length > 0 && (
                                            <div>
                                                <div className="text-[10px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-3">Membres</div>
                                                <div className="flex flex-col gap-1.5">
                                                    {roleUsers.slice(0, 3).map(u => (
                                                        <div key={u.id} className="flex items-center gap-2">
                                                            <UserAvatar user={u} size={22} />
                                                            <span className="text-[11px] text-[var(--muted-foreground)] truncate">{u.firstName} {u.lastName}</span>
                                                        </div>
                                                    ))}
                                                    {roleUsers.length > 3 && (
                                                        <span className="text-[10px] text-[var(--muted-foreground)] pl-1">+{roleUsers.length - 3} autres</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* ══════════ TAB: Journal ══════════ */}
                {activeTab === "journal" && (
                    <div className="bg-[var(--card)] border border-[var(--border)]">
                        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-3 px-3 lg:px-5 py-3 border-b border-[var(--border)] flex-wrap">
                            <div className="flex items-center gap-2 bg-[var(--background)] border border-[var(--border)] px-3 py-1.5 flex-1 min-w-[140px]">
                                <span className="text-[var(--muted-foreground)] text-sm">⌕</span>
                                <input placeholder="Filtrer les événements…" className="bg-transparent text-[12px] text-[var(--foreground)] font-mono outline-none placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic w-full tracking-wide" />
                            </div>
                            <select className={`${selectCls} w-full lg:w-auto text-[11px]`}>
                                <option>Toutes les actions</option><option>Connexion</option><option>Consultation</option>
                                <option>Téléchargement</option><option>Création</option><option>Export</option>
                            </select>
                            <select className={`${selectCls} w-full lg:w-auto text-[11px]`}>
                                <option>Tous les utilisateurs</option>
                                {safeUsers.map(u => <option key={u.id}>{u.firstName} {u.lastName}</option>)}
                            </select>
                            <div className="flex gap-1 w-full lg:w-auto">
                                <button
                                    onClick={() => { window.location.href = '/activity-logs/export?format=csv'; }}
                                    className="flex-1 lg:flex-none text-[11px] border border-[var(--border)] px-3 py-1.5 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all tracking-wide whitespace-nowrap font-bold"
                                >
                                    ↓ Excel
                                </button>
                                <button
                                    onClick={() => { window.location.href = '/activity-logs/export?format=word'; }}
                                    className="flex-1 lg:flex-none text-[11px] border border-[var(--border)] px-3 py-1.5 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all tracking-wide whitespace-nowrap font-bold"
                                >
                                    ↓ Word
                                </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b border-[var(--border)] hidden lg:table-row" style={{ background: "rgba(255,255,255,.01)" }}>
                                        <th className="text-left px-5 py-3 text-[10px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Date & Heure</th>
                                        <th className="text-left px-5 py-3 text-[10px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Utilisateur</th>
                                        <th className="text-left px-5 py-3 text-[10px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Action</th>
                                        <th className="text-left px-5 py-3 text-[10px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Document</th>
                                        <th className="text-left px-5 py-3 text-[10px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Adresse IP</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedLogs.map((log, i) => {
                                        const u = safeUsers.find(u => u.id === log.userId);
                                        const actionColors: Record<string, string> = {
                                            "Connexion": "#10b981", "Consultation document": "#3b82f6",
                                            "Téléchargement": "#6366f1", "Création document": "#8b5cf6", "Export PDF": "#ec4899",
                                        };
                                        const color = actionColors[log.action] || "#888";

                                        return (
                                            <tr key={i} className="border-b border-[rgba(30,30,30,.6)] hover:bg-[rgba(59,130,246,.025)] transition-colors block lg:table-row mb-4 lg:mb-0 border-0 lg:border-b bg-[var(--input)] lg:bg-transparent p-4 lg:p-0">
                                                <td className="px-0 lg:px-5 py-2 lg:py-3 text-[11px] text-[var(--muted-foreground)] font-mono block lg:table-cell before:content-['Date:'] before:text-[var(--muted-foreground)] before:mr-2 lg:before:content-none">
                                                    <span className="lg:hidden text-[var(--foreground)]">{log.date}</span>
                                                    <span className="hidden lg:inline">{log.date}</span>
                                                </td>
                                                <td className="px-0 lg:px-5 py-2 lg:py-3 block lg:table-cell mb-2 lg:mb-0 before:content-['User:'] before:text-[var(--muted-foreground)] before:mr-2 lg:before:content-none">
                                                    {u && (
                                                        <div className="flex items-center gap-2">
                                                            <UserAvatar user={u} size={24} />
                                                            <span className="text-[12px] text-[var(--muted-foreground)]">{u.firstName} {u.lastName}</span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-0 lg:px-5 py-2 lg:py-3 block lg:table-cell mb-2 lg:mb-0 before:content-['Action:'] before:text-[var(--muted-foreground)] before:mr-2 lg:before:content-none">
                                                    <span className="text-[11px] border px-2 py-0.5 tracking-wide inline-block"
                                                        style={{ color, borderColor: `${color}44`, background: `${color}08` }}>
                                                        {log.action}
                                                    </span>
                                                </td>
                                                <td className="px-0 lg:px-5 py-2 lg:py-3 text-[12px] text-[var(--muted-foreground)] max-w-[220px] truncate block lg:table-cell mb-2 lg:mb-0 before:content-['Doc:'] before:text-[var(--muted-foreground)] before:mr-2 lg:before:content-none">{log.document}</td>
                                                <td className="px-0 lg:px-5 py-2 lg:py-3 text-[11px] text-[var(--muted-foreground)] font-mono block lg:table-cell before:content-['IP:'] before:text-[var(--muted-foreground)] before:mr-2 lg:before:content-none">{log.ip}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 lg:px-5 py-3 border-t border-[var(--border)] text-center sm:text-left">
                            <span className="text-[11px] text-[var(--muted-foreground)]">
                                {Math.min((logPage - 1) * LOGS_PER_PAGE + 1, safeActivityLogs.length)}–{Math.min(logPage * LOGS_PER_PAGE, safeActivityLogs.length)} sur {safeActivityLogs.length} événements
                            </span>
                            {totalLogPages > 1 && (
                                <div className="flex gap-1 flex-wrap justify-center">
                                    <button
                                        onClick={() => setLogPage(p => Math.max(1, p - 1))}
                                        disabled={logPage === 1}
                                        className="w-7 h-7 border border-[var(--border)] text-[11px] transition-all flex-shrink-0"
                                        style={{ color: logPage === 1 ? "var(--foreground)" : "var(--muted-foreground)", cursor: logPage === 1 ? "not-allowed" : "pointer" }}
                                    >
                                        ‹
                                    </button>
                                    {Array.from({ length: totalLogPages }, (_, i) => i + 1)
                                        .filter(p => p === 1 || p === totalLogPages || Math.abs(p - logPage) <= 2)
                                        .reduce<(number | string)[]>((acc, p, idx, arr) => {
                                            if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                                                acc.push("…");
                                            }
                                            acc.push(p);
                                            return acc;
                                        }, [])
                                        .map((p, i) =>
                                            typeof p === "string" ? (
                                                <span key={`e${i}`} className="w-7 h-7 flex items-center justify-center text-[11px] text-[var(--muted-foreground)]">…</span>
                                            ) : (
                                                <button
                                                    key={p}
                                                    onClick={() => setLogPage(p)}
                                                    className="w-7 h-7 border text-[11px] transition-all flex-shrink-0"
                                                    style={{
                                                        borderColor: p === logPage ? "#3b82f6" : "var(--border)",
                                                        background: p === logPage ? "rgba(59,130,246,.1)" : "transparent",
                                                        color: p === logPage ? "#3b82f6" : "var(--muted-foreground)",
                                                    }}
                                                >
                                                    {p}
                                                </button>
                                            )
                                        )}
                                    <button
                                        onClick={() => setLogPage(p => Math.min(totalLogPages, p + 1))}
                                        disabled={logPage === totalLogPages}
                                        className="w-7 h-7 border border-[var(--border)] text-[11px] transition-all flex-shrink-0"
                                        style={{ color: logPage === totalLogPages ? "var(--foreground)" : "var(--muted-foreground)", cursor: logPage === totalLogPages ? "not-allowed" : "pointer" }}
                                    >
                                        ›
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* ══════════ MODALS ══════════ */}

            {/* Create / Edit */}
            {(modal === "create" || modal === "edit") && (
                <Modal title={modal === "create" ? "Nouvel utilisateur" : `Modifier — ${selectedUser?.firstName} ${selectedUser?.lastName}`}
                    onClose={() => setModal(null)} wide
                    footer={<><Btn onClick={() => setModal(null)}>Annuler</Btn><Btn primary onClick={handleSubmitUser}>{modal === "create" ? "Créer l'utilisateur" : "Enregistrer"}</Btn></>}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="Prénom *" error={formErrors.firstName}><input className={inputCls} placeholder="Prénom" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} /></FormField>
                        <FormField label="Nom *" error={formErrors.lastName}><input className={inputCls} placeholder="Nom de famille" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} /></FormField>
                        <FormField label="Email *" error={formErrors.email}><input className={inputCls} type="email" placeholder="email@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></FormField>
                        <FormField label="Département" error={formErrors.department}><select className={selectCls} value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })}><option value="">Sélectionner...</option><option>Direction Générale</option><option>Finance</option><option>Juridique</option><option>Informatique</option><option>Achats</option><option>RH</option><option>Opérations</option></select></FormField>
                        <FormField label="Rôle *" error={formErrors.role}>
                            <select className={selectCls} value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                                {Object.entries(roleConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                        </FormField>
                        <FormField label="Statut" error={formErrors.status}><select className={selectCls} value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="actif">Actif</option><option value="inactif">Inactif</option><option value="en_attente">En attente</option><option value="suspendu">Suspendu</option></select></FormField>
                        {modal === "create" && (
                            <>
                                <FormField label="Mot de passe temporaire *" error={formErrors.password}><input className={inputCls} type="password" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} /></FormField>
                                <FormField label="Confirmer le mot de passe *" error={formErrors.password_confirmation}><input className={inputCls} type="password" placeholder="••••••••" value={formData.password_confirmation} onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })} /></FormField>
                            </>
                        )}
                    </div>
                </Modal>
            )}

            {/* Detail */}
            {modal === "detail" && selectedUser && (
                <Modal title={`Profil — ${selectedUser.firstName} ${selectedUser.lastName}`} onClose={() => setModal(null)} wide
                    footer={<><Btn onClick={() => setModal(null)}>Fermer</Btn><Btn onClick={() => { setModal("edit"); }}>Éditer</Btn>{selectedUser.status === "actif" ? <Btn danger onClick={() => setModal("suspend")}>Suspendre</Btn> : <Btn onClick={() => handleStatusChange(selectedUser.id, "actif")} primary>Réactiver</Btn>}</>}>
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 mb-6">
                        <UserAvatar user={selectedUser} size={64} />
                        <div className="flex-1 min-w-0">
                            <div className="text-[18px] text-[var(--foreground)] tracking-wide mb-1">{selectedUser.firstName} {selectedUser.lastName}</div>
                            <div className="text-[12px] text-[var(--muted-foreground)] mb-3 break-all">{selectedUser.email}</div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] px-2 py-0.5 border" style={{ color: roleConfig[selectedUser.role].color, background: roleConfig[selectedUser.role].bg, borderColor: roleConfig[selectedUser.role].border }}>
                                    {roleConfig[selectedUser.role].label}
                                </span>
                                <span className="text-[10px] px-2 py-0.5 border" style={{ color: statusConfig[selectedUser.status].color, background: statusConfig[selectedUser.status].bg, borderColor: statusConfig[selectedUser.status].border }}>
                                    {statusConfig[selectedUser.status].dot} {statusConfig[selectedUser.status].label}
                                </span>
                                {selectedUser.twoFA && <span className="text-[10px] px-2 py-0.5 border border-[rgba(74,222,128,.3)] text-[#4ade80] bg-[rgba(74,222,128,.05)]">● 2FA actif</span>}
                            </div>
                        </div>
                        <div className="text-center sm:text-right flex-shrink-0">
                            <div className="font-sans font-bold text-[24px] sm:text-[28px] text-[#3b82f6]">{selectedUser.actionsCount}</div>
                            <div className="text-[10px] text-[var(--muted-foreground)] tracking-widest uppercase">Actions totales</div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
                        {[["Département", selectedUser.department], ["Dernière connexion", selectedUser.lastLogin], ["Membre depuis", selectedUser.createdAt]].map(([k, v]) => (
                            <div key={k} className="bg-[var(--background)] border border-[var(--border)] p-3">
                                <div className="text-[10px] tracking-[0.16em] uppercase text-[var(--muted-foreground)] mb-1">{k}</div>
                                <div className="text-[12px] text-[var(--muted-foreground)]">{v}</div>
                            </div>
                        ))}
                    </div>
                    <div>
                        <div className="text-[10px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-3">Permissions actives</div>
                        <div className="flex flex-wrap gap-2">
                            {selectedUser.permissions.map(p => (
                                <span key={p} className="text-[10px] px-2 py-1 border border-[rgba(59,130,246,.3)] text-[#3b82f6] bg-[rgba(59,130,246,.07)] flex items-center gap-1.5 font-bold">
                                    {permIcons[p] || "●"} {p}
                                </span>
                            ))}
                        </div>
                    </div>
                </Modal>
            )}

            {/* Suspend confirm */}
            {modal === "suspend" && (
                <Modal title="Suspendre l'utilisateur" onClose={() => setModal(null)}
                    footer={<><Btn onClick={() => setModal(null)}>Annuler</Btn><Btn danger onClick={handleSuspend}>Suspendre</Btn></>}>
                    <div className="text-center py-6">
                        <div className="text-4xl mb-4 text-[#e05050]">⚠</div>
                        <p className="text-[13px] text-[var(--muted-foreground)] leading-relaxed tracking-wide mb-1">
                            {selected.size > 1
                                ? `${selected.size} utilisateurs seront suspendus.`
                                : `${selectedUser?.firstName} ${selectedUser?.lastName} sera suspendu(e).`}
                        </p>
                        <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide">L'accès à la plateforme sera immédiatement révoqué.</p>
                    </div>
                </Modal>
            )}

            {/* Delete confirm */}
            {modal === "delete" && (
                <Modal title="Supprimer les utilisateurs" onClose={() => setModal(null)}
                    footer={<><Btn onClick={() => setModal(null)}>Annuler</Btn><Btn danger onClick={handleDelete}>✕ Supprimer définitivement</Btn></>}>
                    <div className="text-center py-6">
                        <div className="text-4xl mb-4">⚠</div>
                        <p className="text-[13px] text-[var(--muted-foreground)] leading-relaxed tracking-wide mb-2">
                            Cette action est <span className="text-[#e05050]">irréversible</span>. {selected.size} utilisateur{selected.size > 1 ? "s" : ""} ser{selected.size > 1 ? "ont" : "a"} supprimé{selected.size > 1 ? "s" : ""} avec tout leur historique.
                        </p>
                        <div className="mt-5">
                            <div className="text-[10px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-2">Tapez SUPPRIMER pour confirmer</div>
                            <input className="w-full bg-[var(--background)] border border-[rgba(224,80,80,.4)] text-[#e05050] text-[12px] font-mono px-3 py-2 outline-none text-center tracking-widest placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic" placeholder="SUPPRIMER" />
                        </div>
                    </div>
                </Modal>
            )}

            {/* Configure Permissions */}
            {permissionConfigOpen && selectedRole && (
                <Modal title={`Configurer permissions — ${roleConfig[selectedRole].label}`}
                    onClose={() => { setPermissionConfigOpen(false); setSelectedRole(null); }}
                    footer={<><Btn onClick={() => { setPermissionConfigOpen(false); setSelectedRole(null); }}>Annuler</Btn><Btn primary onClick={savePermissions}>Enregistrer</Btn></>}>
                    <div className="space-y-4">
                        <div className="text-[12px] text-[var(--muted-foreground)] tracking-wide mb-5">
                            Sélectionnez les permissions disponibles pour le rôle <span className="text-[#C8A97E] font-semibold">{roleConfig[selectedRole].label}</span>.
                        </div>
                        <div className="space-y-3">
                            {allPermissions.map(permission => {
                                const isChecked = (rolePermissions[selectedRole] || []).includes(permission);
                                const permissionLabels: Record<string, string> = {
                                    lecture: "Consultation — Lecture des documents et archives",
                                    consultation_globale: "Consultation globale — Visibilité complète sur le fonds documentaire autorisé",
                                    recherche_avancee: "Recherche avancée — Filtres détaillés et requêtes étendues",
                                    écriture: "Création — Créer et modifier des documents",
                                    export: "Export — Télécharger et exporter des fichiers",
                                    export_documents: "Export documents — Autoriser l'export opérationnel depuis les archives et la recherche",
                                    audit: "Audit — Accès aux journaux d'audit et logs",
                                    administration: "Administration — Gestion des utilisateurs et rôles",
                                    "paramètres_système": "Paramètres système — Configuration avancée du système",
                                    archives_strategiques: "Archives stratégiques — Accès complet aux documents confidentiels et secrets",
                                };

                                return (
                                    <div key={permission} className="flex items-start gap-3 p-3 bg-[var(--input)] border border-[var(--border)] hover:border-[#3b82f6] transition-colors rounded">
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => handlePermissionChange(permission)}
                                            className="mt-1 accent-[#3b82f6]"
                                        />
                                        <div className="flex-1">
                                            <div className="text-[12px] text-[var(--foreground)] font-semibold capitalize">{permission}</div>
                                            <div className="text-[11px] text-[var(--muted-foreground)] mt-1">{permissionLabels[permission] || permission}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mt-6 p-3 bg-[rgba(59,130,246,.05)] border border-[rgba(59,130,246,.2)] rounded">
                            <div className="text-[10px] text-[#3b82f6] tracking-widest uppercase font-bold">Résumé</div>
                            <div className="text-[12px] text-[var(--muted-foreground)] mt-2">
                                {(rolePermissions[selectedRole] || []).length === 0
                                    ? "Aucune permission sélectionnée"
                                    : `${(rolePermissions[selectedRole] || []).length} permission${(rolePermissions[selectedRole] || []).length > 1 ? "s" : ""} active${(rolePermissions[selectedRole] || []).length > 1 ? "s" : ""}`}
                            </div>
                            {(rolePermissions[selectedRole] || []).length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {(rolePermissions[selectedRole] || []).map(p => (
                                        <span key={p} className="text-[10px] px-2 py-1 bg-[rgba(59,130,246,.1)] border border-[#3b82f6] text-[#3b82f6] rounded capitalize font-bold">
                                            {p}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </Modal>
            )}

            {/* Switch account modal */}
            {showSwitchAccount && (
                <Modal
                    title="Se connecter avec un autre compte"
                    onClose={() => { setShowSwitchAccount(false); setSwitchLoading(false); }}
                    footer={
                        <>
                            <Btn onClick={() => { setShowSwitchAccount(false); setSwitchLoading(false); }}>Annuler</Btn>
                            <Btn primary onClick={handleSwitchAccount}>{switchLoading ? "Connexion…" : "Se connecter"}</Btn>
                        </>
                    }
                >
                    <div className="space-y-4 py-2">
                        {switchError && (
                            <div className="text-[12px] text-red-400 bg-red-400/10 border border-red-400/20 rounded px-3 py-2">
                                {switchError}
                            </div>
                        )}
                        <FormField label="Email">
                            <input
                                type="email"
                                className={inputCls}
                                placeholder="email@exemple.com"
                                value={switchEmail}
                                onChange={e => setSwitchEmail(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && handleSwitchAccount()}
                                autoFocus
                            />
                        </FormField>
                        <FormField label="Mot de passe">
                            <input
                                type="password"
                                className={inputCls}
                                placeholder="••••••••"
                                value={switchPassword}
                                onChange={e => setSwitchPassword(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && handleSwitchAccount()}
                            />
                        </FormField>
                    </div>
                </Modal>
            )}

            <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </>
    );
}
