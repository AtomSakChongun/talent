export const DOCUMENT_CATEGORIES = [
  "contract",
  "requirement",
  "design",
  "report",
  "other",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

// A file attached to a project. The file itself is in storage; open it with
// a short-lived signed URL.
export type ProjectDocument = {
  id: number;
  projectId: number;
  /** null = top level. */
  folderId: number | null;
  name: string;
  /** The uploaded file's own name, used for its type and when downloading. */
  fileName: string;
  size: number;
  mimeType: string;
  category: DocumentCategory;
  uploadedBy: number;
  uploadedByName: string;
  uploadedAt: string;
  updatedAt: string;
};

export type DocumentFolder = {
  id: number;
  projectId: number;
  /** null = top level. */
  parentId: number | null;
  name: string;
  createdBy: number;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};

export type ProjectDocuments = {
  folders: DocumentFolder[];
  documents: ProjectDocument[];
};

/** What can change on a document; a missing key stays as it is. */
export type DocumentChange = {
  name?: string;
  category?: DocumentCategory;
  folderId?: number | null;
};

/** Step 1 of an upload: the document row and where to send the file. */
export type UploadTicket = {
  document: ProjectDocument;
  uploadUrl: string;
};
