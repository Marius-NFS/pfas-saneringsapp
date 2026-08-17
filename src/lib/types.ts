export type Project = {
  id: string;
  name: string;
  vessel: string | null;
  project_code: string | null;
  technicians: string | null;
  project_date: string | null;
  created_by: string | null;
  created_at: string;
};

export type ChecklistStateRow = {
  project_id: string;
  item_id: string;
  checked: boolean;
  note: string;
  updated_by: string | null;
  updated_at: string;
};

export type PhotoRow = {
  id: string;
  project_id: string;
  item_id: string;
  storage_path: string;
  caption: string | null;
  uploaded_by: string | null;
  uploaded_at: string;
};
