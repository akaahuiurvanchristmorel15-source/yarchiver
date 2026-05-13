import { Head, Link, useForm } from "@inertiajs/react";
import { FolderLock, Mail, Phone, ArrowRight, KeyRound, Info } from "lucide-react";
import { useState } from "react";

export default function ForgotPassword({ status }: { status?: string }) {
    const [shake, setShake] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.email) {
            setShake(true);
            setTimeout(() => setShake(false), 500);
            return;
        }

        post("/forgot-password", {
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
            <Head title="ARCHIVAL-X — Mot de passe oublié" />

            <div className="min-h-screen flex flex-col" style={{ background: "#edeef0", fontFamily: "'Inter', sans-serif" }}>

                {/* Nav */}
                <nav className="flex justify-between items-center px-8 py-5">
                    <Link href="/" className="flex items-center gap-2 no-underline">
                        <FolderLock size={20} className="text-[#3b82f6]" />
                        <span className="text-[15px] font-semibold text-[#111827] tracking-tight">ARCHIVAL-X</span>
                    </Link>
                    <div className="flex items-center gap-1.5 text-[12px] text-[#6b7280]">
                        Soudainement rappelé ?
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
                                    Récupération d'accès
                                </p>
                                <h1 className="text-[40px] leading-[1.2] text-[#111827] mb-3" style={{ fontWeight: 300 }}>
                                    <span className="font-bold">Accès</span><br />
                                    perdu ?<br />
                                    Pas de souci
                                </h1>
                                <p className="text-[13px] text-[#9ca3af] leading-[1.65] mb-8 max-w-[220px]">
                                    Entrez votre email et nous vous enverrons un lien de réinitialisation sécurisé.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {[
                                    { icon: <Mail size={15} />, label: "Support", val: "contact@archival-x.com" },
                                    { icon: <Phone size={15} />, label: "Assistance", val: "+225 01 52 22 63 12" },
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

                            {status ? (
                                <div className="flex items-center gap-3 border border-green-100 bg-green-50 px-4 py-3 mb-8 rounded-lg animate-in fade-in slide-in-from-top-4 duration-500">
                                    <Info className="w-4 h-4 text-green-600 flex-shrink-0" />
                                    <p className="text-[13px] text-green-700 leading-relaxed font-medium">
                                        {status}
                                    </p>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 border border-blue-100 bg-blue-50 px-3 py-2.5 mb-8 rounded-lg">
                                    <KeyRound className="w-3 h-3 text-[#3b82f6] flex-shrink-0" />
                                    <p className="text-[12px] text-[#3b82f6] leading-relaxed">
                                        Veuillez renseigner votre adresse e-mail professionnelle.
                                    </p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} noValidate className="space-y-5">

                                {/* Email */}
                                <div>
                                    <label className="block text-[15px] font-medium text-[#374151] mb-1.5">Adresse e-mail</label>
                                    <input
                                        type="email"
                                        placeholder="votre@email.com"
                                        value={data.email}
                                        onChange={(e) => setData("email", e.target.value)}
                                        autoFocus
                                        autoComplete="email"
                                        className={inputCls(!!errors.email)}
                                    />
                                    {errors.email && (
                                        <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>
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
                                        {processing ? "Envoi en cours…" : "ENVOYER LE LIEN"}
                                    </button>
                                </div>
                            </form>

                            <p className="text-center text-[10px] text-[#d1d5db] mt-8">
                                Archival-X — Récupération de compte sécurisée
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
