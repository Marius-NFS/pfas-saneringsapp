"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const ALLOWED_SIGNUP_DOMAIN = "nordicfs.no";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        setError(error.message === "Invalid login credentials" ? "Feil e-post eller passord." : error.message);
        return;
      }
      router.replace("/");
      router.refresh();
    } else {
      if (!email.trim().toLowerCase().endsWith("@" + ALLOWED_SIGNUP_DOMAIN)) {
        setBusy(false);
        setError(`Kun e-postadresser fra @${ALLOWED_SIGNUP_DOMAIN} kan opprette konto.`);
        return;
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      setBusy(false);
      if (error) {
        setError(
          error.message.includes("Database error")
            ? `Kun e-postadresser fra @${ALLOWED_SIGNUP_DOMAIN} kan opprette konto.`
            : error.message
        );
        return;
      }
      setInfo("Konto opprettet. Sjekk e-posten din for bekreftelse, eller logg inn direkte hvis bekreftelse ikke er påkrevd.");
      setMode("signin");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--card)] px-4">
      <div className="w-full max-w-sm">
        <p className="mb-1 text-[11px] font-bold tracking-[1.5px] text-[var(--red)]">PFAS SANERINGSLOGG</p>
        <h1 className="mb-1 text-2xl font-bold text-[var(--navy)]">
          {mode === "signin" ? "Logg inn" : "Opprett konto"}
        </h1>
        <p className="mb-6 text-sm text-[var(--gray)]">Nordic Fire &amp; Safety AS — feltverktøy for teknikere</p>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[var(--line)] bg-white p-5">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">Navn</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
                placeholder="Fornavn Etternavn"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">E-post</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
              placeholder={`navn@${ALLOWED_SIGNUP_DOMAIN}`}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">Passord</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-xs text-[var(--red)]">{error}</p>}
          {info && <p className="text-xs text-[var(--gray)]">{info}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-[var(--red)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--red-dark)] disabled:opacity-60"
          >
            {busy ? "Vennligst vent …" : mode === "signin" ? "Logg inn" : "Opprett konto"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setInfo(null);
            setMode(mode === "signin" ? "signup" : "signin");
          }}
          className="mt-4 w-full text-center text-xs text-[var(--gray)] hover:text-[var(--red)]"
        >
          {mode === "signin" ? "Ny tekniker? Opprett konto" : "Har du allerede konto? Logg inn"}
        </button>
      </div>
    </div>
  );
}
