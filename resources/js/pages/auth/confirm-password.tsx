import { Form, Head } from '@inertiajs/react';
import PasswordInput from '@/components/password-input';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Confirmer le mot de passe" />

            <div className="min-h-screen bg-[var(--input)] font-mono flex items-center justify-center px-4">
                <div className="w-full max-w-sm space-y-6">

                    {/* ── Icône + en-tête ── */}
                    <div className="flex flex-col items-center text-center gap-4">
                        <div className="w-12 h-12 border border-[#C8A97E]/40 flex items-center justify-center text-[#C8A97E] text-[22px]">
                            ◎
                        </div>
                        <div>
                            <p className="text-[10px] tracking-[0.25em] uppercase text-[#C8A97E] mb-1">Sécurité</p>
                            <h1 className="text-[20px] font-bold text-[var(--foreground)] leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Zone <em className="text-[#C8A97E] italic">sécurisée</em>
                            </h1>
                            <p className="text-[11px] text-[var(--muted-foreground)] mt-2 leading-relaxed">
                                Confirmez votre mot de passe avant de continuer.
                            </p>
                        </div>
                    </div>

                    {/* ── Formulaire ── */}
                    <div className="bg-[var(--background)] border border-[var(--border)] p-6">
                        <Form {...store.form()} resetOnSuccess={['password']}>
                            {({ processing, errors }) => (
                                <div className="space-y-5">
                                    <div className="space-y-1.5">
                                        <label htmlFor="password" className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted-foreground)]">
                                            Mot de passe
                                        </label>
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            placeholder="••••••••"
                                            autoComplete="current-password"
                                            autoFocus
                                        />
                                        {errors.password && (
                                            <p className="text-[10px] text-[#e05050] tracking-wide">{errors.password}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full bg-[#C8A97E] text-[var(--foreground)] text-[11px] tracking-[0.18em] uppercase py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50 font-mono"
                                    >
                                        {processing ? "Vérification..." : "Confirmer"}
                                    </button>
                                </div>
                            )}
                        </Form>
                    </div>

                </div>
            </div>

            <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&display=swap');`}</style>
        </>
    );
}

ConfirmPassword.layout = null;
