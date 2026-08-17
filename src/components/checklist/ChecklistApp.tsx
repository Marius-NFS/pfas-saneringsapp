"use client";

import { useMemo, useState } from "react";
import { CHECKLIST, allItems, sectionItemCount, totalItemCount } from "@/lib/checklist";
import { createClient } from "@/lib/supabase/client";
import { uploadPhoto, getSignedPhotoUrl, deletePhoto } from "@/lib/supabase/photos";
import { compressImage } from "@/lib/image";
import StepCard, { type StepPhoto } from "./StepCard";

type ItemState = { checked: boolean; note: string };

type Props = {
  projectId: string;
  userId: string | null;
  initialStates: Record<string, ItemState>;
  initialPhotos: Record<string, StepPhoto[]>;
};

export default function ChecklistApp({ projectId, userId, initialStates, initialPhotos }: Props) {
  const [activeSectionId, setActiveSectionId] = useState(CHECKLIST[0].id);
  const [states, setStates] = useState<Record<string, ItemState>>(initialStates);
  const [photos, setPhotos] = useState<Record<string, StepPhoto[]>>(initialPhotos);
  const [saveError, setSaveError] = useState<string | null>(null);

  const activeSection = CHECKLIST.find((s) => s.id === activeSectionId)!;

  const overallProgress = useMemo(() => {
    const total = totalItemCount();
    const done = allItems().filter(({ item }) => states[item.id]?.checked).length;
    return Math.round((done / total) * 100);
  }, [states]);

  function sectionProgress(sectionId: string) {
    const section = CHECKLIST.find((s) => s.id === sectionId)!;
    const total = sectionItemCount(section);
    const done = section.groups.flatMap((g) => g.items).filter((item) => states[item.id]?.checked).length;
    return total === 0 ? 0 : Math.round((done / total) * 100);
  }

  async function persist(itemId: string, patch: Partial<ItemState>) {
    const current = states[itemId] ?? { checked: false, note: "" };
    const next = { ...current, ...patch };
    setStates((prev) => ({ ...prev, [itemId]: next }));
    setSaveError(null);

    const supabase = createClient();
    const { error } = await supabase.from("checklist_state").upsert(
      {
        project_id: projectId,
        item_id: itemId,
        checked: next.checked,
        note: next.note,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "project_id,item_id" }
    );
    if (error) setSaveError("Kunne ikke lagre siste endring. Sjekk tilkoblingen og prøv igjen.");
  }

  async function handleAddPhotos(itemId: string, files: FileList) {
    const supabase = createClient();
    for (const file of Array.from(files)) {
      try {
        const compressed = await compressImage(file);
        const path = await uploadPhoto(compressed, projectId, itemId);
        const { data: row, error: insertError } = await supabase
          .from("photos")
          .insert({ project_id: projectId, item_id: itemId, storage_path: path, uploaded_by: userId })
          .select("id")
          .single();
        if (insertError || !row) throw insertError ?? new Error("Ukjent feil ved lagring av bilde");
        const url = await getSignedPhotoUrl(path);
        setPhotos((prev) => ({
          ...prev,
          [itemId]: [...(prev[itemId] ?? []), { id: row.id, url, path }],
        }));
      } catch {
        setSaveError("Kunne ikke laste opp ett eller flere bilder. Prøv igjen.");
      }
    }
  }

  async function handleRemovePhoto(itemId: string, photoId: string) {
    const target = photos[itemId]?.find((p) => p.id === photoId);
    if (!target) return;
    setPhotos((prev) => ({ ...prev, [itemId]: prev[itemId].filter((p) => p.id !== photoId) }));

    const supabase = createClient();
    try {
      await deletePhoto(target.path);
      await supabase.from("photos").delete().eq("id", photoId);
    } catch {
      setSaveError("Kunne ikke fjerne bildet. Prøv igjen.");
    }
  }

  return (
    <div>
      <div className="mb-1 h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
        <div className="h-full rounded-full bg-[var(--red)] transition-all" style={{ width: `${overallProgress}%` }} />
      </div>
      <p className="mb-4 text-right text-xs text-[var(--gray)]">{overallProgress}% fullført totalt</p>

      <div className="mb-4 flex gap-1 overflow-x-auto border-b border-[var(--line)]">
        {CHECKLIST.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSectionId(section.id)}
            className={`shrink-0 border-b-2 px-3 py-2 text-sm font-semibold whitespace-nowrap ${
              section.id === activeSectionId
                ? "border-[var(--red)] text-[var(--red)]"
                : "border-transparent text-[var(--gray)]"
            }`}
          >
            {section.tabLabel}
            <span className="ml-1.5 text-[10px] font-normal text-[var(--gray)]">{sectionProgress(section.id)}%</span>
          </button>
        ))}
      </div>

      {saveError && (
        <p className="mb-3 rounded-lg bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--red)]">{saveError}</p>
      )}

      <h2 className="mb-1 text-base font-bold text-[var(--navy)]">{activeSection.title}</h2>
      {activeSection.intro && <p className="mb-3 text-xs text-[var(--gray)]">{activeSection.intro}</p>}

      <div className="space-y-5">
        {activeSection.groups.map((group) => (
          <div key={group.id}>
            <h3 className="mb-2 text-xs font-bold tracking-wide text-[var(--navy)] uppercase">{group.title}</h3>
            <div className="space-y-2">
              {group.items.map((item) => (
                <StepCard
                  key={item.id}
                  item={item}
                  checked={states[item.id]?.checked ?? false}
                  note={states[item.id]?.note ?? ""}
                  photos={photos[item.id] ?? []}
                  onToggle={() => persist(item.id, { checked: !(states[item.id]?.checked ?? false) })}
                  onNoteChange={(value) => persist(item.id, { note: value })}
                  onAddPhotos={(files) => handleAddPhotos(item.id, files)}
                  onRemovePhoto={(photoId) => handleRemovePhoto(item.id, photoId)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {activeSection.outro && <p className="mt-4 text-xs text-[var(--gray)]">{activeSection.outro}</p>}
    </div>
  );
}
