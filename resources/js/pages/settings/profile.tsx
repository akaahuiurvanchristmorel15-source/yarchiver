import { Transition } from '@headlessui/react';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';

function Field({
    id,
    label,
    children,
    error,
}: {
    id: string;
    label: string;
    children: React.ReactNode;
    error?: string;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label
                htmlFor={id}
                className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] font-mono"
            >
                {label}
            </label>
            {children}
            {error && (
                <p className="text-[10px] text-[#e05050] font-mono tracking-wide">{error}</p>
            )}
        </div>
    );
}

const inputCls =
    'w-full bg-[var(--input)] border border-[var(--border)] focus:border-[#C8A97E] text-[var(--foreground)] placeholder-[#aaa] px-3 py-2.5 text-[12px] font-mono tracking-wide outline-none transition-colors rounded-none';

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Profil — Paramètres" />

            <div className="min-h-screen bg-[var(--background)] font-mono py-8 px-6 max-w-2xl">
                {/* ── En-tête ── */}
                <div className="mb-8">
                    <p className="text-[10px] tracking-[0.25em] uppercase text-[#C8A97E] mb-1">Paramètres</p>
                    <h1 className="text-[22px] text-[var(--foreground)] tracking-wider">Profil</h1>
                    <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide mt-1">Gérez votre nom, prénom et adresse e-mail</p>
                </div>

                {/* ── Informations personnelles ── */}
                <section className="bg-[var(--background)] border border-[var(--border)] p-6 mb-4 hover:border-[#C8A97E]/30 transition-colors">
                    <div className="flex items-center gap-2 mb-5">
                        <UserRound className="w-4 h-4 text-[#C8A97E]" />
                        <h2 className="text-[12px] tracking-[0.2em] uppercase text-[var(--foreground)]">Informations personnelles</h2>
                    </div>

                    <Form
                        {...ProfileController.update.form()}
                        options={{ preserveScroll: true }}
                        className="space-y-4"
                    >
                        {({ processing, recentlySuccessful, errors }) => (
                            <>
                                {/* Prénom + Nom sur deux colonnes */}
                                <div className="grid grid-cols-2 gap-4">
                                    <Field id="name" label="Prénom" error={errors.name}>
                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            className={inputCls}
                                            defaultValue={(auth.user as any).name ?? ''}
                                            required
                                            autoComplete="given-name"
                                            placeholder="Prénom"
                                        />
                                    </Field>

                                    <Field id="last_name" label="Nom de famille" error={errors.last_name}>
                                        <input
                                            id="last_name"
                                            name="last_name"
                                            type="text"
                                            className={inputCls}
                                            defaultValue={(auth.user as any).last_name ?? ''}
                                            required
                                            autoComplete="family-name"
                                            placeholder="Nom de famille"
                                        />
                                    </Field>
                                </div>

                                <Field id="email" label="Adresse e-mail" error={errors.email}>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        className={inputCls}
                                        defaultValue={(auth.user as any).email ?? ''}
                                        required
                                        autoComplete="username"
                                        placeholder="adresse@exemple.com"
                                    />
                                </Field>

                                {mustVerifyEmail && (auth.user as any).email_verified_at === null && (
                                    <div className="border border-[var(--border)] bg-[var(--input)] px-4 py-3">
                                        <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
                                            Votre adresse e-mail n'est pas vérifiée.{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-[#C8A97E] hover:underline underline-offset-2"
                                            >
                                                Renvoyer l'e-mail de vérification.
                                            </Link>
                                        </p>

                                        {status === 'verification-link-sent' && (
                                            <p className="mt-2 text-[11px] text-[#4ade80]">
                                                ✓ Un nouveau lien de vérification a été envoyé.
                                            </p>
                                        )}
                                    </div>
                                )}

                                <div className="flex items-center gap-4 pt-2">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        data-test="update-profile-button"
                                        className="bg-[#C8A97E] text-[var(--foreground)] text-[11px] tracking-[0.18em] uppercase px-6 py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50 font-mono"
                                    >
                                        {processing ? 'Sauvegarde...' : 'Sauvegarder'}
                                    </button>

                                    <Transition
                                        show={recentlySuccessful}
                                        enter="transition ease-in-out"
                                        enterFrom="opacity-0"
                                        leave="transition ease-in-out"
                                        leaveTo="opacity-0"
                                    >
                                        <p className="text-[11px] text-[#4ade80] tracking-wide">✓ Profil mis à jour</p>
                                    </Transition>
                                </div>
                            </>
                        )}
                    </Form>
                </section>

                {/* ── Zone danger ── */}
                <section className="bg-[var(--background)] border border-[var(--border)] p-6 hover:border-[#e05050]/30 transition-colors">
                    <DeleteUser />
                </section>
            </div>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};

