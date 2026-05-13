import { Head, Link, useForm } from "@inertiajs/react";
import { UserPlus, FolderLock, AlertTriangle, ShieldAlert, Mail, Phone, User, ArrowRight, ChevronDown, EyeOff, Eye } from "lucide-react";
import { useState, useEffect } from "react";

export default function Login() {
    const [showPass, setShowPass] = useState(false);
    const [shake, setShake] = useState(false);
    const [blockedModal, setBlockedModal] = useState<{
        isOpen: boolean; type: "en_attente" | "inactif"; message: string;
    }>({ isOpen: false, type: "en_attente", message: "" });

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        email: "", password: "", remember: false,
    });

    useEffect(() => {
        if (errors.email) {
            const isPending = errors.email.includes("en attente");
            const isInactive = errors.email.includes("désactivé");
            if (isPending || isInactive) {
                setBlockedModal({ isOpen: true, type: isPending ? "en_attente" : "inactif", message: errors.email });
                clearErrors("email");
            }
        }
    }, [errors.email]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setBlockedModal(p => ({ ...p, isOpen: false }));
        if (!data.email || !data.password) {
            setShake(true); setTimeout(() => setShake(false), 500); return;
        }
        post("/login", {
            onError: err => {
                if (!err.email || (!err.email.includes("en attente") && !err.email.includes("désactivé"))) {
                    setShake(true); setTimeout(() => setShake(false), 500);
                }
            },
        });
    };

    const inputCls = (hasErr?: boolean) =>
        `w-full bg-[#f3f4f6] border-0 rounded-lg px-3 py-2.5 text-[12px] text-[#374151] font-[Inter,sans-serif] outline-none placeholder:text-[#c4c9d4] transition ${hasErr ? "ring-2 ring-red-400" : "focus:ring-2 focus:ring-[#3b82f6]/30"}`;

    return (
        <>
            <Head title="ARCHIVAL-X — Connexion" />

            <div className="min-h-screen flex flex-col" style={{ background: "#edeef0", fontFamily: "'Inter', sans-serif" }}>

                {/* Nav */}
                <nav className="flex justify-between items-center px-8 py-5">
                    <Link href="/" className="flex items-center gap-2 no-underline">
                        <FolderLock size={20} className="text-[#3b82f6]" />
                        <span className="text-[15px] font-semibold text-[#111827] tracking-tight">ARCHIVAL-X</span>
                    </Link>
                    <div className="flex items-center gap-1.5 text-[12px] text-[#6b7280]">
                        Pas encore de compte ?
                        <Link href="/register" className="text-[#3b82f6] font-medium hover:underline">S'inscrire</Link>
                    </div>
                </nav>

                {/* Card */}
                <main className="flex-1 flex items-center justify-center px-4 py-8">
                    <div
                        className="w-full max-w-[820px] bg-white rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
                        style={{ boxShadow: "0 4px 32px rgba(0,0,0,0.07)", animation: shake ? "shake 0.45s ease" : "none" }}
                    >

                        {/* ── LEFT ── */}
                        <div className="flex flex-col justify-between p-10 border-b md:border-b-0 md:border-r border-[#f3f4f6]">
                            <div>
                                <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-[#9ca3af] mb-3">
                                    We're here to help you
                                </p>
                                <h1 className="text-[40px] leading-[1.2] text-[#111827] mb-3" style={{ fontWeight: 300 }}>
                                    <span className="font-bold">Bon retour</span> parmi<br />
                                    vous sur<br />
                                    Archival-X
                                </h1>
                                <p className="text-[13px] text-[#9ca3af] leading-[1.65] mb-8 max-w-[220px]">
                                    Retrouvez vos archives et accès sécurisés en toute simplicité.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {[
                                    { icon: <Mail size={15} />, label: "E-mail", val: "contact@archival-x.com" },
                                    { icon: <Phone size={15} />, label: "Phone number", val: "+225 01 52 22 63 12" },
                                ].map(({ icon, label, val }) => (
                                    <div key={label} className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-[#eff6ff] text-[#3b82f6] flex items-center justify-center flex-shrink-0">
                                            {icon}
                                        </div>
                                        <div>
                                            <p className="text-[15px] uppercase tracking-[0.1em] text-[#9ca3af] mb-0.5">{label}</p>
                                            <p className="text-[13px] font-medium text-[#374151]">{val}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ── RIGHT ── */}
                        <div className="p-8">

                            {/* Super Admin */}
                            <Link
                                href="/super-admin/login"
                                className="no-underline w-full flex items-center justify-center gap-2 mb-5 rounded-lg py-2.5 text-[15px] font-semibold text-white transition-all duration-200 hover:bg-[#2563eb]"
                                style={{ background: "#3b82f6" }}
                            >
                                <User size={15} /> Connexion Super Admin
                            </Link>

                            {/* Divider */}
                            <div className="flex items-center gap-3 mb-5">
                                <div className="flex-1 h-px bg-[#f3f4f6]" />
                                <span className="text-[10px] text-[#9ca3af] uppercase tracking-[0.12em]">ou</span>
                                <div className="flex-1 h-px bg-[#f3f4f6]" />
                            </div>

                            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">

                                {/* Email */}
                                <div>
                                    <label className="block text-[15px] font-medium text-[#374151] mb-1.5">Email</label>
                                    <input
                                        type="email" placeholder="jane@name.com"
                                        value={data.email} onChange={e => setData("email", e.target.value)}
                                        autoComplete="email" className={inputCls(!!errors.email) + " pr-10 w-full h-full text-[15px]"}
                                    />
                                    {errors.email && <p className="text-[15px] text-red-500 mt-1">{errors.email}</p>}
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                        <label className="text-[15px] font-medium text-[#374151]">Password</label>
                                        <Link href="/forgot-password" className="text-[15px] text-[#3b82f6] hover:underline">Oublié ?</Link>
                                    </div>
                                    <div className="relative">
                                        <input
                                            type={showPass ? "text" : "password"} placeholder="••••••••"
                                            value={data.password} onChange={e => setData("password", e.target.value)}
                                            autoComplete="current-password" className={inputCls(!!errors.password) + " pr-10 w-full h-full text-[15px]"}
                                        />
                                        <button
                                            type="button" onClick={() => setShowPass(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] text-[13px] hover:text-[#3b82f6] transition-colors"
                                        >{showPass ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                                    </div>
                                    {errors.password && <p className="text-[11px] text-red-500 mt-1">{errors.password}</p>}
                                </div>

                                {/* Remember */}
                                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                                    <div
                                        className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-all"
                                        style={{ background: data.remember ? "#3b82f6" : "#f3f4f6", border: data.remember ? "none" : "1px solid #d1d5db" }}
                                        onClick={() => setData("remember", !data.remember)}
                                    >
                                        {data.remember && <span className="text-white text-[9px] leading-none">✓</span>}
                                    </div>
                                    <span className="text-[13px] text-[#6b7280]">Se souvenir de moi</span>
                                </label>

                                {/* Submit */}
                                <div className="flex items-center gap-3 pt-1">
                                    <div className="w-9 h-9 rounded-full bg-[#3b82f6] flex items-center justify-center text-white flex-shrink-0">
                                        <ArrowRight size={16} />
                                    </div>
                                    <button
                                        type="submit" disabled={processing}
                                        className="cursor-pointer flex-1 rounded-lg py-2.5 text-[15px] font-semibold text-white bg-[#3b82f6] hover:bg-[#2563eb] transition-all duration-200"
                                    >
                                        {processing ? "Connexion…" : "Se connecter"}
                                    </button>
                                </div>
                            </form>

                            <p className="text-center text-[10px] text-[#d1d5db] mt-5">
                                © 2026 Archival-x — Vos données sont protégées
                            </p>
                        </div>
                    </div>
                </main>
            </div>

            {/* ── Blocked Modal ── */}
            {blockedModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setBlockedModal(p => ({ ...p, isOpen: false }))} />
                    <div className="relative w-full max-w-sm bg-white rounded-2xl p-8" style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.12)", fontFamily: "'Inter',sans-serif" }}>
                        <div className="flex flex-col items-center text-center">
                            <div className="w-14 h-14 rounded-full bg-[#eff6ff] text-[#3b82f6] flex items-center justify-center mb-5">
                                {blockedModal.type === "en_attente" ? <AlertTriangle size={24} /> : <ShieldAlert size={24} />}
                            </div>
                            <h3 className="text-[17px] font-bold text-[#111827] mb-2">Accès restreint</h3>
                            <p className="text-[12px] text-[#6b7280] leading-relaxed mb-6">{blockedModal.message}</p>
                            <button
                                onClick={() => setBlockedModal(p => ({ ...p, isOpen: false }))}
                                className="px-6 py-2.5 rounded-lg text-[12px] font-semibold text-white bg-[#3b82f6] hover:bg-[#2563eb] transition-all"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                @keyframes shake {
                    0%,100%{transform:translateX(0)}
                    15%{transform:translateX(-6px)}30%{transform:translateX(6px)}
                    45%{transform:translateX(-4px)}60%{transform:translateX(4px)}
                    75%{transform:translateX(-2px)}90%{transform:translateX(2px)}
                }
            `}</style>
        </>
    );
}