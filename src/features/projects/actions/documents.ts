"use server";

import type { ActionResult } from "@/types/action-result";
import { runAction } from "@/utils/run-action";
import { completeDocumentUpload } from "../api/complete-document-upload";
import { createFolder } from "../api/create-folder";
import { deleteDocument } from "../api/delete-document";
import { deleteFolder } from "../api/delete-folder";
import { getDocumentUrl } from "../api/get-document-url";
import { getProjectDocuments } from "../api/get-project-documents";
import { renameFolder } from "../api/rename-folder";
import {
  startDocumentUpload,
  type StartUploadInput,
} from "../api/start-document-upload";
import { updateDocument } from "../api/update-document";
import type {
  DocumentChange,
  DocumentFolder,
  ProjectDocument,
  ProjectDocuments,
  UploadTicket,
} from "../types";

// Only metadata passes through here. File bytes go from the browser straight
// to storage, since a server action can't carry a large body.
// The backend checks who may do what from the token.

export async function loadDocumentsAction(
  projectId: number,
): Promise<ActionResult<ProjectDocuments>> {
  return runAction(
    () => getProjectDocuments(projectId),
    "action.loadDocuments",
  );
}

export async function startUploadAction(
  projectId: number,
  input: StartUploadInput,
): Promise<ActionResult<UploadTicket>> {
  return runAction(
    () => startDocumentUpload(projectId, input),
    "action.uploadDocument",
  );
}

export async function completeUploadAction(
  id: number,
): Promise<ActionResult<ProjectDocument>> {
  return runAction(() => completeDocumentUpload(id), "action.uploadDocument");
}

export async function updateDocumentAction(
  id: number,
  change: DocumentChange,
): Promise<ActionResult<ProjectDocument>> {
  return runAction(() => updateDocument(id, change), "action.saveDocument");
}

export async function deleteDocumentAction(id: number): Promise<ActionResult> {
  return runAction(() => deleteDocument(id), "action.deleteDocument");
}

export async function documentUrlAction(
  id: number,
  download: boolean,
): Promise<ActionResult<string>> {
  return runAction(() => getDocumentUrl(id, download), "action.openDocument");
}

export async function createFolderAction(
  projectId: number,
  parentId: number | null,
  name: string,
): Promise<ActionResult<DocumentFolder>> {
  return runAction(
    () => createFolder(projectId, parentId, name),
    "action.createFolder",
  );
}

export async function renameFolderAction(
  id: number,
  name: string,
): Promise<ActionResult<DocumentFolder>> {
  return runAction(() => renameFolder(id, name), "action.renameFolder");
}

export async function deleteFolderAction(
  id: number,
): Promise<ActionResult<{ deletedFolders: number; deletedDocuments: number }>> {
  return runAction(() => deleteFolder(id), "action.deleteFolder");
}
