"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NewProjectForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [vessel, setVessel] = useState("");
  const [projectCode, setProjectCode] = useState("");
  const [technicians, setTechnicians] = useState("");
  const [projectDate, setProjectDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Skriv inn et prosjektnavn først.");
      return;
    }
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("projects")
      .insert({
        name: name.trim(),
        vessel: vessel.trim() || null,
        project_code: projectCode.trim() || null,
        technicians: technicians.trim() || null,
        project_date: projectDate || null,
        created_by: user?.id ?? null,
      })
      .select("id")
      .single();

    setBusy(false);
    if (error) {
      setError("Kunne ikke opprette prosjekt: " + error.message);
      return;
    }
    router.push(`/prosjekt/${data.id}`);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--navy)] hover:bg-[var(--card)]"
      >
        + Nytt prosjekt
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">Prosjektnavn</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm"
            placeholder="F.eks. MS Nordlys – hovedtank"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">Kunde / fartøy</label>
          <input
            type="text"
            value={vessel}
            onChange={(e) => setVessel(e.target.value)}
            className="w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm"
            placeholder="F.eks. Fjord1 – MS Nordlys"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">Prosjekt-ID</label>
          <input
            type="text"
            value={projectCode}
            onChange={(e) => setProjectCode(e.target.value)}
            className="w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">Tekniker(e)</label>
          <input
            type="text"
            value={technicians}
            onChange={(e) => setTechnicians(e.target.value)}
            className="w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm"
            placeholder="Navn 1, Navn 2"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--navy)]">Dato</label>
          <input
            type="date"
            value={projectDate}
            onChange={(e) => setProjectDate(e.target.value)}
            className="w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-[var(--red)]">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-[var(--red)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--red-dark)] disabled:opacity-60"
        >
          {busy ? "Oppretter …" : "Opprett prosjekt"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--navy)] hover:bg-[var(--card)]"
        >
          Avbryt
        </button>
      </div>
    </form>
  );
}
