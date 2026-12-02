import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { chapterHref, formatDate, keyHref } from "@dkcn/content";
import { AccountsComingSoon } from "@/components/account/AuthCard";
import { FormMessage } from "@/components/account/Field";
import { ProfileForm } from "@/components/account/ProfileForm";
import { Button } from "@/components/Button";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

type Progress = {
  volume_slug: string;
  volume_number: number | null;
  volume_title: string | null;
  chapter_slug: string;
  chapter_number: number | null;
  chapter_title: string | null;
  updated_at: string;
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ updated?: string }> }) {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in?next=/account");

  const supabase = await createClient();
  const [{ data: profile }, { data: progress }, { data: saved }, { data: reads }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, country").eq("id", user.id).maybeSingle(),
    supabase.from("reading_progress").select("*").order("updated_at", { ascending: false }).limit(6),
    supabase.from("saved_keys").select("key_date, title").order("created_at", { ascending: false }).limit(50),
    supabase.from("chapters_read").select("volume_slug"),
  ]);
  const readCount = new Map<string, number>();
  (reads ?? []).forEach((r: { volume_slug: string }) => readCount.set(r.volume_slug, (readCount.get(r.volume_slug) ?? 0) + 1));
  const firstName = profile?.full_name?.split(" ")[0];
  const updated = (await searchParams).updated === "password";

  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex flex-wrap items-end justify-between gap-6 py-14">
          <div className="flex flex-col gap-3">
            <Eyebrow tone="light">My account</Eyebrow>
            <h1 className="font-display text-4xl font-semibold sm:text-5xl">{firstName ? `Welcome, ${firstName}` : "Welcome"}</h1>
            <p className="text-cream-muted">{user.email}</p>
          </div>
          <form action="/auth/sign-out" method="post">
            <button type="submit" className="min-h-11 rounded-lg border border-ink-line px-5 text-sm font-semibold text-cream hover:bg-white/5">
              Sign out
            </button>
          </form>
        </Container>
      </section>

      <Container className="grid gap-10 py-14 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-12">
          {updated && <FormMessage message="Your new password is saved." />}

          <section aria-labelledby="continue">
            <h2 id="continue" className="mb-4 font-display text-3xl font-semibold">
              Continue reading
            </h2>
            {progress?.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {(progress as Progress[]).map((p) => (
                  <li key={p.volume_slug}>
                    <Link
                      href={chapterHref(p.volume_slug, p.chapter_slug)}
                      className="flex h-full flex-col gap-1.5 rounded-2xl border border-line bg-white p-6 text-text hover:border-gold-soft hover:text-text"
                    >
                      <span className="text-xs text-subtle">
                        Volume {p.volume_number ?? ""} · {readCount.get(p.volume_slug) ?? 0} chapters read
                      </span>
                      <span className="font-display text-xl font-bold">{p.volume_title}</span>
                      <span className="text-[15px] text-muted">
                        Chapter {p.chapter_number}: {p.chapter_title}
                      </span>
                      <span className="mt-1 text-sm font-semibold text-gold-deep">Continue →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
                Start a volume and your place will be kept here.{" "}
                <Link href="/read/volumes" className="font-semibold">
                  Browse the library →
                </Link>
              </div>
            )}
          </section>

          <section aria-labelledby="saved">
            <h2 id="saved" className="mb-4 font-display text-3xl font-semibold">
              Saved keys
            </h2>
            {saved?.length ? (
              <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
                {saved.map((k: { key_date: string; title: string | null }) => (
                  <li key={k.key_date}>
                    <Link href={keyHref(k.key_date)} className="flex flex-col gap-1 p-5 text-text hover:bg-ivory hover:text-text">
                      <span className="text-xs text-subtle">{formatDate(k.key_date, { weekday: true })}</span>
                      <span className="font-display text-xl font-bold">{k.title ?? "Daily key"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
                Tap <strong>Save</strong> on any daily key to keep it here.{" "}
                <Link href="/read/today" className="font-semibold">
                  Today&apos;s key →
                </Link>
              </div>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section aria-labelledby="details" className="rounded-2xl border border-line bg-white p-7">
            <h2 id="details" className="mb-5 font-display text-2xl font-bold">
              Your details
            </h2>
            <ProfileForm profile={profile ?? { full_name: null, phone: null, country: null }} />
            <Link href="/account/reset-password" className="mt-5 inline-block text-sm">
              Change password
            </Link>
          </section>
          <section aria-labelledby="partnership" className="rounded-2xl bg-ink p-7 text-cream">
            <h2 id="partnership" className="font-display text-2xl font-bold">
              Partnership
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-cream-muted">
              Monthly partnership and your giving history will appear here once online giving opens.
            </p>
            <Button href="/partner" variant="outline-light" className="mt-5">
              About partnership
            </Button>
          </section>
        </aside>
      </Container>
    </>
  );
}
