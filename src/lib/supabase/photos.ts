import { createClient } from "@/lib/supabase/client";

const BUCKET = "photos";

export function photoStoragePath(projectId: string, itemId: string, fileExt: string) {
  const uuid = crypto.randomUUID();
  return `${projectId}/${itemId}/${uuid}.${fileExt}`;
}

export async function uploadPhoto(file: File, projectId: string, itemId: string) {
  const supabase = createClient();
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = photoStoragePath(projectId, itemId, ext);

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });
  if (uploadError) throw uploadError;

  return path;
}

export async function getSignedPhotoUrl(storagePath: string) {
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, 60 * 60); // 1 time
  if (error) throw error;
  return data.signedUrl;
}

export async function deletePhoto(storagePath: string) {
  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET).remove([storagePath]);
  if (error) throw error;
}
