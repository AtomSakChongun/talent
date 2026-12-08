import type { DocumentFolder } from "../types";

type Folder = Pick<DocumentFolder, "id" | "name" | "parentId">;

/** The folder and every folder inside it, at any depth. */
export function folderAndDescendants(folders: Folder[], id: number) {
  const ids = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const folder of folders) {
      if (
        folder.parentId !== null &&
        ids.has(folder.parentId) &&
        !ids.has(folder.id)
      ) {
        ids.add(folder.id);
        grew = true;
      }
    }
  }
  return ids;
}

/** Folders from the top level down to `id`, for breadcrumbs. */
export function folderPath<T extends Folder>(folders: T[], id: number | null) {
  const path: T[] = [];
  const seen = new Set<number>();
  for (let current = id; current !== null && !seen.has(current);) {
    seen.add(current);
    const folder = folders.find((item) => item.id === current);
    if (!folder) break;
    path.unshift(folder);
    current = folder.parentId;
  }
  return path;
}

/** A sibling already uses this name (case and outer spaces ignored). */
export function nameTaken(
  folders: Folder[],
  parentId: number | null,
  name: string,
  exceptId?: number,
) {
  const wanted = name.trim().toLowerCase();
  return folders.some(
    (folder) =>
      folder.parentId === parentId &&
      folder.id !== exceptId &&
      folder.name.trim().toLowerCase() === wanted,
  );
}
