import { Head, Link, useForm } from "@inertiajs/react";
import { FolderLock, Mail, Phone, ArrowRight, Lock, KeyRound } from "lucide-react";
import { useState } from "react";

type Props = {
    token: string;
    email: string;
};

export default function ResetPassword({ token, email }: Props) {
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [shake, setShake] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: "",
        password_confirmation: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.password || !data.password_confirmation) {
            setShake(true);
            setTimeout(() => setShake(false), 500);
            return;
        }

        post("/reset-password", {
            onFinish: () => reset("password", "password_confirmation"),
            onError: () => {
                setShake(true);
                setTimeout(() => setShake(false), 500);
            },
        });
    };

    const inputCls = (hasErr?: boolean) =>
        `w-full bg-[#f3f4f6] border-0 rounded-lg px-3 py-2.5 text-[15px] text-[#374151] font-[Inter,sans-serif] outline-none placeholder:text-[#c4c9d4] transition ${hasErr ? "ring-2 ring-red-400" : "focus:ring-2 focus:ring-[#3b82f6]/30"}`;

    return (
        <>
            <Head title="ARCHIVAL-X — Réinitialisation du mot de passe" />

            <div className="min-h-screen flex flex-col" style={{ background: "#edeef0", fontFamily: "'Inter', sans-serif" }}>

                {/* Nav */}
                <nav className="flex justify-between items-center px-8 py-5">
                    <Link href="/" className="flex items-center gap-2 no-underline">
                        <FolderLock size={20} className="text-[#3b82f6]" />
                        <span className="text-[15px] font-semibold text-[#111827] tracking-tight">ARCHIVAL-X</span>
                    </Link>
                    <div className="flex items-center gap-1.5 text-[12px] text-[#6b7280]">
                        Retour à la
                        <Link href="/login" className="text-[#3b82f6] font-medium hover:underline">Connexion</Link>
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
                                    Sécurisation de compte
                                </p>
                                <h1 className="text-[40px] leading-[1.2] text-[#111827] mb-3" style={{ fontWeight: 300 }}>
                                    <span className="font-bold">Nouveau</span><br />
                                    mot de<br />
                                    passe
                                </h1>
                                <p className="text-[13px] text-[#9ca3af] leading-[1.65] mb-8 max-w-[220px]">
                                    Choisissez un mot de passe robuste pour garantir l'intégrité de vos archives.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {[
                                    { icon: <Mail size={15} />, label: "Support", val: "support@archival-x.com" },
                                    { icon: <Lock size={15} />, label: "Sécurité", val: "Chiffrement AES-256" },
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
                        <div className="p-8 flex flex-col justify-center">

                            <div className="flex items-center gap-2 border border-blue-100 bg-blue-50 px-3 py-2.5 mb-8 rounded-lg">
                                <KeyRound className="w-3 h-3 text-[#3b82f6] flex-shrink-0" />
                                <p className="text-[12px] text-[#3b82f6] leading-relaxed">
                                    Réinitialisation pour : <span className="font-semibold">{email}</span>
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} noValidate className="space-y-4">

                                {/* Password */}
                                <div>
                                    <label className="block text-[15px] font-medium text-[#374151] mb-1.5">Nouveau mot de passe</label>
                                    <div className="relative">
                                        <input
                                            type={showPass ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={data.password}
                                            onChange={(e) => setData("password", e.target.value)}
                                            autoFocus
                                            autoComplete="new-password"
                                            className={inputCls(!!errors.password) + " pr-10"}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass((v) => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#3b82f6] transition-colors"
                                        >
                                            {showPass ? "◎" : "○"}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-[11px] text-red-500 mt-1">{errors.password}</p>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="block text-[15px] font-medium text-[#374151] mb-1.5">Confirmer le mot de passe</label>
                                    <div className="relative">
                                        <input
                                            type={showConfirm ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={data.password_confirmation}
                                            onChange={(e) => setData("password_confirmation", e.target.value)}
                                            autoComplete="new-password"
                                            className={inputCls(!!errors.password_confirmation) + " pr-10"}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirm((v) => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#3b82f6] transition-colors"
                                        >
                                            {showConfirm ? "◎" : "○"}
                                        </button>
                                    </div>
                                    {errors.password_confirmation && (
                                        <p className="text-[11px] text-red-500 mt-1">{errors.password_confirmation}</p>
                                    )}
                                </div>

                                {/* Submit */}
                                <div className="flex items-center gap-3 pt-2">
                                    <div className="w-9 h-9 rounded-full bg-[#3b82f6] flex items-center justify-center text-white flex-shrink-0">
                                        <ArrowRight size={16} />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="cursor-pointer flex-1 rounded-lg py-2.5 text-[15px] font-semibold text-white bg-[#3b82f6] hover:bg-[#2563eb] transition-all duration-200"
                                    >
                                        {processing ? "Mise à jour…" : "RÉINITIALISER"}
                                    </button>
                                </div>
                            </form>

                            <p className="text-center text-[10px] text-[#d1d5db] mt-8">
                                Archival-X — {new Date().getFullYear()} — Système de protection
                            </p>
                        </div>
                    </div>
                </main>

                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                    @keyframes shake {
                        0%,100%{transform:translateX(0)}
                        15%{transform:translateX(-6px)}30%{transform:translateX(6px)}
                        45%{transform:translateX(-4px)}60%{transform:translateX(4px)}
                        75%{transform:translateX(-2px)}90%{transform:translateX(2px)}
                    }
                `}</style>
            </div>
        </>
    );
}
