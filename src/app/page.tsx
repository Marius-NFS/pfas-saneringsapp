import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { totalItemCount } from "@/lib/checklist";
import LogoutButton from "@/components/LogoutButton";
import NewProjectForm from "@/components/NewProjectForm";
import type { Project } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  const projectList = (projects ?? []) as Project[];
  const ids = projectList.map((p) => p.id);

  const progressByProject = new Map<string, number>();
  if (ids.length > 0) {
    const { data: states } = await supabase
      .from("checklist_state")
      .select("project_id, checked")
      .in("project_id", ids);

    const total = totalItemCount();
    const counts = new Map<string, number>();
    for (const row of states ?? []) {
      if (row.checked) counts.set(row.project_id, (counts.get(row.project_id) ?? 0) + 1);
    }
    for (const id of ids) {
      progressByProject.set(id, Math.round(((counts.get(id) ?? 0) / total) * 100));
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-bold tracking-[1.5px] text-[var(--red)]">PFAS SANERINGSLOGG</p>
          <h1 className="text-2xl font-bold text-[var(--navy)]">Prosjekter</h1>
          <p className="text-sm text-[var(--gray)]">Nordic Fire &amp; Safety AS — Nordic PFAS Response</p>
        </div>
        <LogoutButton />
      </div>

      <div className="mb-6">
        <NewProjectForm />
      </div>

      {projectList.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--line)] p-10 text-center text-sm text-[var(--gray)]">
          Ingen prosjekter ennå. Opprett et nytt saneringsoppdrag for å starte.
        </div>
      ) : (
        <ul className="space-y-2">
          {projectList.map((p) => {
            const progress = progressByProject.get(p.id) ?? 0;
            return (
              <li key={p.id}>
                <Link
                  href={`/prosjekt/${p.id}`}
                  className="block rounded-xl border border-[var(--line)] bg-white p-4 hover:border-[var(--navy)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[var(--navy)]">{p.name}</p>
                      <p className="text-xs text-[var(--gray)]">
                        {[p.vessel, p.project_code].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-[var(--navy)]">{progress}%</p>
                      <p className="text-[11px] text-[var(--gray)]">{p.project_date ?? ""}</p>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
                    <div className="h-full rounded-full bg-[var(--red)]" style={{ width: `${progress}%` }} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
