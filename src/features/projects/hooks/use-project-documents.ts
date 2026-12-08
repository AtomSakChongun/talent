"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/stores/locale-store";
import type { ActionFailure, ActionResult } from "@/types/action-result";
import {
  completeUploadAction,
  createFolderAction,
  deleteDocumentAction,
  deleteFolderAction,
  documentUrlAction,
  renameFolderAction,
  startUploadAction,
  updateDocumentAction,
} from "../actions/documents";
import type {
  DocumentChange,
  DocumentFolder,
  ProjectDocument,
  ProjectDocuments,
} from "../types";
import { folderAndDescendants } from "../utils/folder-tree";
import { putFile } from "../utils/put-file";

// Matches the backend and the storage bucket (52428800 bytes).
export const MAX_FILE_SIZE = 50 * 1024 * 1024;

export type Upload = {
  key: number;
  file: File;
  folderId: number | null;
  /** 0–100 while sending. */
  progress: number;
  failed: string | null;
};

export type Notice = { message: string; tone: "success" | "error" };

let nextKey = 1;

const offline = (message: string): ActionFailure => ({
  ok: false,
  status: null,
  message,
});

// A project's folders and documents as the backend last sent them, plus the
// uploads still on their way. Changes apply once the backend has answered.
export function useProjectDocuments(
  projectId: number,
  initial: ProjectDocuments,
) {
  const { t } = useLocale();
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const clearNotice = useCallback(() => setNotice(null), []);
  // A refresh brings the server's latest copy.
  const [fromServer, setFromServer] = useState(initial);
  if (initial !== fromServer) {
    setFromServer(initial);
    setData(initial);
  }

  const replaceDoc = (doc: ProjectDocument) =>
    setData((current) => ({
      ...current,
      documents: current.documents.some((item) => item.id === doc.id)
        ? current.documents.map((item) => (item.id === doc.id ? doc : item))
        : [doc, ...current.documents],
    }));

  const replaceFolder = (folder: DocumentFolder) =>
    setData((current) => ({
      ...current,
      folders: current.folders.some((item) => item.id === folder.id)
        ? current.folders.map((item) => (item.id === folder.id ? folder : item))
        : [...current.folders, folder],
    }));

  /**
   * Show a failure the form doesn't handle itself. 404 and 409 mean the data
   * moved on (deleted, or the project ended), so fetch the latest.
   */
  function report(failure: ActionFailure) {
    if (failure.status !== null && failure.status >= 500) {
      setNotice({ message: t("docs.serverError"), tone: "error" });
      return;
    }
    if (failure.status === 409) {
      setNotice({ message: t("docs.projectEnded"), tone: "error" });
      router.refresh();
      return;
    }
    if (failure.status === 404) router.refresh();
    setNotice({ message: failure.message, tone: "error" });
  }

  async function call<T>(
    action: () => Promise<ActionResult<T>>,
  ): Promise<ActionResult<T>> {
    try {
      return await action();
    } catch {
      return offline(t("err.offline"));
    }
  }

  // A server crash's own text ("Something went wrong") helps nobody.
  const messageOf = (failure: ActionFailure) =>
    failure.status !== null && failure.status >= 500
      ? t("docs.serverError")
      : failure.message;

  // Leaving the page cancels uploads still sending; ask first.
  const sending = uploads.some((item) => !item.failed);
  useEffect(() => {
    if (!sending) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [sending]);

  const patchUpload = (key: number, change: Partial<Upload>) =>
    setUploads((current) =>
      current.map((item) => (item.key === key ? { ...item, ...change } : item)),
    );

  // 1. ask for a signed URL, 2. send the bytes to storage, 3. confirm.
  // The file is listed only after step 3, so a broken upload never shows.
  async function send(upload: Upload) {
    const { key, file, folderId } = upload;
    patchUpload(key, { progress: 0, failed: null });

    const ticket = await call(() =>
      startUploadAction(projectId, {
        fileName: file.name,
        size: file.size,
        mimeType: file.type || "application/octet-stream",
        folderId,
        name: file.name.replace(/\.[^.]+$/, "").slice(0, 120) || file.name,
        category: "other",
      }),
    );
    if (!ticket.ok) {
      if (ticket.status === 409) report(ticket);
      return patchUpload(key, {
        failed:
          ticket.status === 409
            ? t("docs.projectEnded")
            : // 422 says which field: size if our check and the backend's disagree.
              (ticket.fields?.size ?? ticket.fields?.name ?? messageOf(ticket)),
      });
    }

    try {
      await putFile(ticket.value.uploadUrl, file, (progress) =>
        patchUpload(key, { progress }),
      );
    } catch {
      // The backend clears the pending row itself.
      return patchUpload(key, { failed: t("docs.uploadFailed") });
    }

    const done = await call(() =>
      completeUploadAction(ticket.value.document.id),
    );
    if (!done.ok)
      return patchUpload(key, {
        failed: done.status === 409 ? t("docs.uploadFailed") : messageOf(done),
      });
    replaceDoc(done.value);
    setUploads((current) => current.filter((item) => item.key !== key));
    setNotice({
      message: t("docs.uploaded", { name: done.value.name }),
      tone: "success",
    });
  }

  /** Check sizes here first; files outside 1 byte–50 MB never reach the API. */
  function upload(files: File[], folderId: number | null) {
    const names = (list: File[]) => list.map((file) => file.name).join(", ");
    const tooBig = files.filter((file) => file.size > MAX_FILE_SIZE);
    const empty = files.filter((file) => file.size === 0);
    const problems = [
      tooBig.length && t("docs.tooBig", { names: names(tooBig) }),
      empty.length && t("docs.emptyFile", { names: names(empty) }),
    ].filter(Boolean);
    if (problems.length)
      setNotice({ message: problems.join(" "), tone: "error" });
    const added = files
      .filter((file) => file.size > 0 && file.size <= MAX_FILE_SIZE)
      .map((file) => ({
        key: nextKey++,
        file,
        folderId,
        progress: 0,
        failed: null,
      }));
    setUploads((current) => [...current, ...added]);
    added.forEach(send);
  }

  function retry(key: number) {
    const item = uploads.find((upload) => upload.key === key);
    if (item) send(item);
  }

  const dismissUpload = (key: number) =>
    setUploads((current) => current.filter((item) => item.key !== key));

  /** Null when saved; otherwise the failure, whose fields the form shows. */
  async function updateDocument(id: number, change: DocumentChange) {
    const result = await call(() => updateDocumentAction(id, change));
    if (result.ok) {
      replaceDoc(result.value);
      return null;
    }
    if (result.status !== 422) report(result);
    return result;
  }

  async function deleteDocument(id: number) {
    const result = await call(() => deleteDocumentAction(id));
    if (!result.ok) return report(result);
    setData((current) => ({
      ...current,
      documents: current.documents.filter((doc) => doc.id !== id),
    }));
  }

  async function createFolder(parentId: number | null, name: string) {
    const result = await call(() =>
      createFolderAction(projectId, parentId, name),
    );
    if (result.ok) {
      replaceFolder(result.value);
      return null;
    }
    if (result.status !== 422) report(result);
    return result;
  }

  async function renameFolder(id: number, name: string) {
    const result = await call(() => renameFolderAction(id, name));
    if (result.ok) {
      replaceFolder(result.value);
      return null;
    }
    if (result.status !== 422) report(result);
    return result;
  }

  async function deleteFolder(id: number) {
    const result = await call(() => deleteFolderAction(id));
    if (!result.ok) return report(result);
    setData((current) => {
      const gone = folderAndDescendants(current.folders, id);
      return {
        folders: current.folders.filter((folder) => !gone.has(folder.id)),
        documents: current.documents.filter(
          (doc) => doc.folderId === null || !gone.has(doc.folderId),
        ),
      };
    });
    setNotice({
      message: t("docs.folderDeleted", {
        count: result.value.deletedDocuments,
      }),
      tone: "success",
    });
  }

  /** A fresh signed URL (they expire in minutes), or null after reporting why. */
  async function urlOf(id: number, download: boolean) {
    const result = await call(() => documentUrlAction(id, download));
    if (result.ok) return result.value;
    report(result);
    return null;
  }

  async function download(doc: ProjectDocument) {
    const url = await urlOf(doc.id, true);
    // The URL answers with Content-Disposition: attachment, so the page stays.
    if (url) window.location.href = url;
  }

  return {
    folders: data.folders,
    documents: data.documents,
    uploads,
    upload,
    retry,
    dismissUpload,
    updateDocument,
    deleteDocument,
    createFolder,
    renameFolder,
    deleteFolder,
    urlOf,
    download,
    notice,
    clearNotice,
  };
}
