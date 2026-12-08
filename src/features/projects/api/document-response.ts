import type {
  DocumentCategory,
  DocumentChange,
  DocumentFolder,
  ProjectDocument,
} from "../types";

// The one place document and folder fields are translated to and from the
// backend.

export type DocumentResponse = {
  id: number;
  project_id: number;
  folder_id: number | null;
  name: string;
  file_name: string;
  size: number;
  mime_type: string;
  category: DocumentCategory;
  uploaded_by: number;
  uploaded_by_name: string;
  uploaded_at: string;
  updated_at: string;
};

export type FolderResponse = {
  id: number;
  project_id: number;
  parent_id: number | null;
  name: string;
  created_by: number;
  created_by_name: string;
  created_at: string;
  updated_at: string;
};

export function toDocument(row: DocumentResponse): ProjectDocument {
  return {
    id: row.id,
    projectId: row.project_id,
    folderId: row.folder_id,
    name: row.name,
    fileName: row.file_name,
    size: row.size,
    mimeType: row.mime_type ?? "",
    category: row.category,
    uploadedBy: row.uploaded_by,
    uploadedByName: row.uploaded_by_name,
    uploadedAt: row.uploaded_at,
    updatedAt: row.updated_at,
  };
}

export function toFolder(row: FolderResponse): DocumentFolder {
  return {
    id: row.id,
    projectId: row.project_id,
    parentId: row.parent_id,
    name: row.name,
    createdBy: row.created_by,
    createdByName: row.created_by_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * PATCH body with only the keys that change. `folder_id: null` moves to the
 * top level, so it is sent only when the change names a folder.
 */
export function toDocumentPatch(change: DocumentChange) {
  const body: {
    name?: string;
    category?: DocumentCategory;
    folder_id?: number | null;
  } = {};
  if (change.name !== undefined) body.name = change.name;
  if (change.category !== undefined) body.category = change.category;
  if ("folderId" in change && change.folderId !== undefined)
    body.folder_id = change.folderId;
  return body;
}
