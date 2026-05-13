import { Head, Link, useForm } from "@inertiajs/react";
import { LogIn, FolderLock, Mail, Phone, ArrowRight, ChevronDown, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

// ─── Helpers ───────────────────────────────────────────────────────────────────

function strength(pass: string): number {
    let s = 0;
    if (pass.length >= 8) s++;
    if (/[A-Z]/.test(pass)) s++;
    if (/[0-9]/.test(pass)) s++;
    if (/[^A-Za-z0-9]/.test(pass)) s++;
    return s;
}

const BAR_COLORS = ["", "#ef4444", "#f59e0b", "#3b82f6", "#22c55e"];

function Field({
    label, error, children, className = "",
}: { label: string; error?: string; children: React.ReactNode; className?: string }) {
    return (
        <div className={className}>
            <label className="block text-[11px] font-medium text-[#374151] mb-1.5">{label}</label>
            {children}
            {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
        </div>
    );
}

const inputCls = (hasErr = false) =>
    `w-full bg-[#f3f4f6] border-0 rounded-lg px-3 py-2.5 text-[12px] text-[#374151] font-[Inter,sans-serif] outline-none placeholder:text-[#c4c9d4] transition ${hasErr ? "ring-2 ring-red-400" : "focus:ring-2 focus:ring-[#3b82f6]/30"
    }`;

// ─── Types ─────────────────────────────────────────────────────────────────────

type RegisterForm = {
    name: string; last_name: string; email: string;
    password: string; password_confirmation: string; role: string;
};

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function Register() {
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: "", last_name: "", email: "",
        password: "", password_confirmation: "", role: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post("/register", {
            preserveScroll: true,
            onSuccess: () => reset("password", "password_confirmation"),
        });
    };

    const roles = [
        { id: "administrateur", label: "Administrateur" },
        { id: "employe", label: "Employé" },
        { id: "direction", label: "Direction" },
    ];

    const passStrength = strength(data.password);

    return (
        <>
            <Head title="ARCHIVAL-X — Inscription" />

            <div className="min-h-screen flex flex-col" style={{ background: "#edeef0", fontFamily: "'Inter', sans-serif" }}>

                {/* ── Nav ── */}
                <nav className="flex justify-between items-center px-8 py-5">
                    <Link href="/" className="flex items-center gap-2 no-underline">
                        <FolderLock size={20} className="text-[#3b82f6]" />
                        <span className="text-[15px] font-semibold text-[#111827] tracking-tight">ARCHIVAL-X</span>
                    </Link>
                    <div className="flex items-center gap-1.5 text-[12px] text-[#6b7280]">
                        <span className="hidden md:inline">Déjà un compte ?</span>
                        <Link href="/login" className="text-[#3b82f6] font-medium hover:underline flex items-center gap-1">
                            Connexion <LogIn size={13} />
                        </Link>
                    </div>
                </nav>

                {/* ── Card ── */}
                <main className="flex-1 flex items-center justify-center px-4 py-8">
                    <div
                        className="w-full max-w-[840px] bg-white rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
                        style={{ boxShadow: "0 4px 32px rgba(0,0,0,0.07)" }}
                    >

                        {/* ── LEFT ── */}
                        <div className="flex flex-col justify-between p-10 border-b md:border-b-0 md:border-r border-[#f3f4f6]">
                            <div>
                                <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-[#9ca3af] mb-3">
                                    Créez votre compte
                                </p>
                                <h1 className="text-[40px] leading-[1.2] text-[#111827] mb-3" style={{ fontWeight: 300 }}>
                                    <span className="font-bold">Commencez</span> à<br />
                                    archiver<br />
                                    avec nous
                                </h1>
                                <p className="text-[15px] text-[#9ca3af] leading-[1.65] mb-8 max-w-[210px]">
                                    Créez votre espace sécurisé et gérez vos archives en toute simplicité dès aujourd'hui.
                                </p>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { icon: <Mail size={15} />, label: "E-mail", val: "contact@archival-x.com" },
                                    { icon: <Phone size={15} />, label: "Téléphone", val: "+33 1 23 45 67 89" },
                                ].map(({ icon, label, val }) => (
                                    <div key={label} className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-[#eff6ff] text-[#3b82f6] flex items-center justify-center flex-shrink-0">
                                            {icon}
                                        </div>
                                        <div>
                                            <p className="text-[15px] uppercase tracking-[0.1em] text-[#9ca3af] mb-0.5">{label}</p>
                                            <p className="text-[15px] font-medium text-[#374151]">{val}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ── RIGHT ── */}
                        <div className="p-8">
                            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">

                                {/* Rôle */}
                                <Field label="Rôle" error={errors.role}>
                                    <div className="relative">
                                        <select
                                            value={data.role}
                                            onChange={e => setData("role", e.target.value)}
                                            className={`${inputCls(!!errors.role)} appearance-none cursor-pointer text-[#9ca3af] text-[15px]`}
                                        >
                                            <option value="" disabled>Sélectionnez votre rôle</option>
                                            {roles.map(r => (
                                                <option key={r.id} value={r.id}>{r.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] pointer-events-none" />
                                    </div>
                                </Field>

                                {/* Nom / Prénom */}
                                <div className="grid grid-cols-2 gap-3">
                                    <Field label="Nom" error={errors.name}>
                                        <input
                                            type="text" placeholder="Aka"
                                            value={data.name} onChange={e => setData("name", e.target.value)}
                                            autoComplete="given-name" className={inputCls(!!errors.name) + " text-[15px]"}
                                        />
                                    </Field>
                                    <Field label="Prénom" error={errors.last_name}>
                                        <input
                                            type="text" placeholder="Christ"
                                            value={data.last_name} onChange={e => setData("last_name", e.target.value)}
                                            autoComplete="family-name" className={inputCls(!!errors.last_name) + " text-[15px]"}
                                        />
                                    </Field>
                                </div>

                                {/* Email */}
                                <Field label="Adresse e-mail" error={errors.email}>
                                    <input
                                        type="email" placeholder="votre@email.com"
                                        value={data.email} onChange={e => setData("email", e.target.value)}
                                        autoComplete="email" className={inputCls(!!errors.email) + " text-[15px]"}
                                    />
                                </Field>

                                {/* Password */}
                                <Field label="Mot de passe" error={errors.password}>
                                    <div className="relative">
                                        <input
                                            type={showPass ? "text" : "password"}
                                            placeholder="8 caractères minimum"
                                            value={data.password} onChange={e => setData("password", e.target.value)}
                                            autoComplete="new-password" className={inputCls(!!errors.password) + " text-[15px]"}
                                        />
                                        <button type="button" onClick={() => setShowPass(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#3b82f6] transition-colors">
                                            {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                                        </button>
                                    </div>
                                    {data.password && (
                                        <div className="flex gap-1 mt-1.5">
                                            {[1, 2, 3, 4].map(i => (
                                                <div key={i} className="h-[3px] flex-1 rounded-full transition-all duration-300"
                                                    style={{ background: passStrength >= i ? BAR_COLORS[passStrength] : "#e5e7eb" }} />
                                            ))}
                                        </div>
                                    )}
                                </Field>

                                {/* Confirm password */}
                                <Field label="Confirmer le mot de passe" error={errors.password_confirmation}>
                                    <div className="relative">
                                        <input
                                            type={showConfirm ? "text" : "password"}
                                            placeholder="Répétez le mot de passe"
                                            value={data.password_confirmation}
                                            onChange={e => setData("password_confirmation", e.target.value)}
                                            autoComplete="new-password" className={inputCls(!!errors.password_confirmation) + " text-[15px]"}
                                        />
                                        <button type="button" onClick={() => setShowConfirm(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#3b82f6] transition-colors">
                                            {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                                        </button>
                                    </div>
                                </Field>

                                {/* Submit */}
                                <div className="flex items-center gap-3 pt-1">
                                    <div className="w-9 h-9 rounded-full bg-[#3b82f6] flex items-center justify-center text-white flex-shrink-0">
                                        <ArrowRight size={16} />
                                    </div>
                                    <button
                                        type="submit" disabled={processing}
                                        className="flex-1 rounded-lg py-2.5 text-[15px] font-semibold text-white bg-[#3b82f6] hover:bg-[#2563eb] transition-all duration-200 disabled:opacity-60"
                                    >
                                        {processing ? "Création en cours…" : "Créer mon compte"}
                                    </button>
                                </div>
                            </form>

                            <p className="text-center text-[10px] text-[#d1d5db] mt-5">
                                © 2026 Archival-x — Gratuit
                            </p>
                        </div>
                    </div>
                </main>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
            `}</style>
        </>
    );
}