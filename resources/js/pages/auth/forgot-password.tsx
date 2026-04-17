import { Form, Head, Link } from '@inertiajs/react';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <div className="min-h-screen bg-[var(--input)] font-mono flex items-center justify-center px-4">
            <Head title="Mot de passe oublié" />

            <div className="w-full max-w-sm space-y-6">
                {/* Icon */}
                <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 border border-[#C8A97E]/40 flex items-center justify-center text-[#C8A97E] text-2xl">
                        ✉
                    </div>
                    <h1 className="text-2xl text-[var(--foreground)]" style={{ fontFamily: "'Playfair Display', serif" }}>
                        Mot de passe{' '}
                        <em className="text-[#C8A97E] not-italic">oublié</em>
                    </h1>
                    <p className="text-xs text-[var(--muted-foreground)] text-center leading-relaxed">
                        Renseignez votre adresse e-mail pour recevoir un lien de réinitialisation.
                    </p>
                </div>

                {/* Status message */}
                {status && (
                    <div className="text-xs text-[#C8A97E] border border-[#C8A97E]/30 bg-[#C8A97E]/5 px-4 py-3 text-center">
                        {status}
                    </div>
                )}

                {/* Card */}
                <div className="bg-[var(--background)] border border-[var(--border)] p-6 space-y-5">
                    <Form {...email.form()}>
                        {({ processing, errors }) => (
                            <>
                                <div className="space-y-1">
                                    <label htmlFor="email" className="block text-[10px] uppercase tracking-widest text-[var(--muted-foreground)]">
                                        Adresse e-mail
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        autoComplete="off"
                                        autoFocus
                                        placeholder="exemple@domaine.com"
                                        className="w-full bg-[var(--input)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic text-sm px-3 py-2 rounded-none outline-none focus:border-[#C8A97E] transition-colors"
                                    />
                                    {errors.email && (
                                        <p className="text-[10px] text-[#e05050]">{errors.email}</p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#C8A97E] text-[var(--foreground)] text-xs uppercase tracking-widest py-2.5 hover:bg-[#b8996e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    data-test="email-password-reset-link-button"
                                >
                                    {processing ? 'Envoi en cours…' : 'Envoyer le lien'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>

                {/* Back to login */}
                <p className="text-center text-[10px] text-[var(--muted-foreground)]">
                    Retour à la{' '}
                    <Link href={login()} className="text-[#C8A97E] hover:underline">
                        connexion
                    </Link>
                </p>
            </div>
        </div>
    );
}

ForgotPassword.layout = null;
