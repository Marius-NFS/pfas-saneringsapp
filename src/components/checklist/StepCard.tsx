"use client";

import { useRef, useState } from "react";
import type { ChecklistItem } from "@/lib/checklist";

export type StepPhoto = { id: string; url: string; path: string };

type Props = {
  item: ChecklistItem;
  checked: boolean;
  note: string;
  photos: StepPhoto[];
  onToggle: () => void;
  onNoteChange: (value: string) => void;
  onAddPhotos: (files: FileList) => Promise<void>;
  onRemovePhoto: (photoId: string) => void;
};

export default function StepCard({ item, checked, note, photos, onToggle, onNoteChange, onAddPhotos, onRemovePhoto }: Props) {
  const [localNote, setLocalNote] = useState(note);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      await onAddPhotos(files);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div
      className={`rounded-xl border p-3.5 ${
        checked ? "border-[var(--done-line)] bg-[var(--done-bg)]" : "border-[var(--line)] bg-white"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={onToggle}
          aria-label={`Merk "${item.label}" som fullført`}
          className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border-2 ${
            checked ? "border-[var(--navy)] bg-[var(--navy)]" : "border-[var(--navy)] bg-white"
          }`}
        >
          {checked && (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-white" strokeWidth={3} fill="none">
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
        <div className="min-w-0">
          <p className={`text-sm font-bold text-[var(--navy)] ${checked ? "text-[var(--gray)] line-through" : ""}`}>
            {item.label}
            {item.duration && <span className="ml-1.5 text-xs font-semibold text-[var(--red)]">⏱ {item.duration}</span>}
          </p>
          {item.hint && <p className="mt-0.5 text-xs italic text-[var(--red)]">{item.hint}</p>}
        </div>
      </div>

      <div className="mt-2.5 pl-[32px]">
        <textarea
          value={localNote}
          onChange={(e) => setLocalNote(e.target.value)}
          onBlur={() => {
            if (localNote !== note) onNoteChange(localNote);
          }}
          placeholder="Notat (valgfritt)"
          className="min-h-[44px] w-full resize-y rounded-lg border border-[var(--line)] bg-white px-2.5 py-2 text-sm"
        />

        <div className="mt-2 flex flex-wrap gap-2">
          {photos.map((p) => (
            <div key={p.id} className="relative h-16 w-16 overflow-hidden rounded-lg border border-[var(--line)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Bilde for ${item.label}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemovePhoto(p.id)}
                aria-label="Fjern bilde"
                className="absolute right-0.5 top-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-black/55 text-[11px] leading-none text-white"
              >
                ×
              </button>
            </div>
          ))}
          <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg border-[1.5px] border-dashed border-[var(--line)] text-[11px] text-[var(--gray)] hover:border-[var(--red)] hover:text-[var(--red)]">
            <span>{uploading ? "…" : "+ bilde"}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              multiple
              disabled={uploading}
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
