import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import ChecklistApp from "@/components/checklist/ChecklistApp";
import type { StepPhoto } from "@/components/checklist/StepCard";
import type { Project } from "@/lib/types";

const BUCKET = "photos";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: project } = await supabase.from("projects").select("*").eq("id", id).single();
  if (!project) notFound();
  const typedProject = project as Project;

  const { data: stateRows } = await supabase
    .from("checklist_state")
    .select("item_id, checked, note")
    .eq("project_id", id);

  const initialStates: Record<string, { checked: boolean; note: string }> = {};
  for (const row of stateRows ?? []) {
    initialStates[row.item_id] = { checked: row.checked, note: row.note ?? "" };
  }

  const { data: photoRows } = await supabase
    .from("photos")
    .select("id, item_id, storage_path")
    .eq("project_id", id)
    .order("uploaded_at", { ascending: true });

  const initialPhotos: Record<string, StepPhoto[]> = {};
  for (const row of photoRows ?? []) {
    const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrl(row.storage_path, 60 * 60);
    if (!signed) continue;
    (initialPhotos[row.item_id] ??= []).push({ id: row.id, url: signed.signedUrl, path: row.storage_path });
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <Link href="/" className="text-xs text-[var(--gray)] hover:text-[var(--red)]">
            ← Alle prosjekter
          </Link>
          <h1 className="mt-1 text-xl font-bold text-[var(--navy)]">{typedProject.name}</h1>
          <p className="text-xs text-[var(--gray)]">
            {[typedProject.vessel, typedProject.project_code, typedProject.technicians, typedProject.project_date]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <LogoutButton />
      </div>

      <ChecklistApp
        projectId={id}
        userId={user?.id ?? null}
        initialStates={initialStates}
        initialPhotos={initialPhotos}
      />
    </div>
  );
}
