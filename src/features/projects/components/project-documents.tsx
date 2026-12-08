"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent,
} from "react";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Toast } from "@/components/ui/toast";
import { usePagination } from "@/hooks/use-pagination";
import { useLocale } from "@/stores/locale-store";
import { useProjects } from "@/stores/projects-store";
import { useRole } from "@/stores/role-store";
import type { Project } from "@/types/models";
import { formatDate } from "@/utils/format-date";
import { canChangeProject } from "@/utils/project-access";
import { useProjectDocuments } from "../hooks/use-project-documents";
import {
  DOCUMENT_CATEGORIES,
  type DocumentCategory,
  type DocumentFolder,
  type ProjectDocument,
  type ProjectDocuments as Documents,
} from "../types";
import {
  folderAndDescendants,
  folderPath,
  nameTaken,
} from "../utils/folder-tree";
import { formatSize } from "../utils/format-size";
import { DocumentEditForm, TOP_LEVEL } from "./document-edit-form";
import { DocumentViewer } from "./document-viewer";
import { FileBadge } from "./file-badge";
import { FolderNameForm } from "./folder-name-form";
import { UploadList } from "./upload-list";

const ALL = "All";

type Row =
  | { kind: "folder"; item: DocumentFolder }
  | { kind: "doc"; item: ProjectDocument };

export function ProjectDocuments({
  loaded,
  initial,
}: {
  loaded: Project;
  initial: Documents;
}) {
  const { t, locale } = useLocale();
  const { role } = useRole();
  const { projects } = useProjects();
  const docs = useProjectDocuments(loaded.id, initial);
  const fileRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const [folderId, setFolderId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DocumentCategory | typeof ALL>(ALL);
  const [editing, setEditing] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [viewing, setViewing] = useState<ProjectDocument | null>(null);

  // Next hides pages instead of unmounting them, so state outlives leaving
  // the page. The viewer, forms and confirmations are one-off moments: close
  // them as the page hides. Folder and filters stay, so returning lands where
  // you were. (node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md)
  useLayoutEffect(
    () => () => {
      setViewing(null);
      setEditing(null);
      setCreating(false);
      setRenaming(null);
      setDeleting(null);
      setDragging(false);
    },
    [],
  );

  // The store's copy follows refreshes, so an ended project locks at once.
  const project = projects.find((item) => item.id === loaded.id) ?? loaded;
  const canManage = canChangeProject(role, project);
  const { folders, documents: allDocs } = docs;
  // The folder being viewed may have been deleted meanwhile.
  const here = folders.some((f) => f.id === folderId) ? folderId : null;
  const crumbs = folderPath(folders, here);
  const searching = query.trim() !== "" || category !== ALL;
  const matches = (text: string) =>
    text.toLowerCase().includes(query.trim().toLowerCase());

  // Searching looks through every folder; browsing shows the current one.
  const rows: Row[] = searching
    ? [
        ...(category === ALL ? folders.filter((f) => matches(f.name)) : []).map(
          (item) => ({ kind: "folder" as const, item }),
        ),
        ...allDocs
          .filter(
            (doc) =>
              (category === ALL || doc.category === category) &&
              matches(`${doc.name} ${doc.fileName}`),
          )
          .map((item) => ({ kind: "doc" as const, item })),
      ]
    : [
        ...folders
          .filter((f) => f.parentId === here)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((item) => ({ kind: "folder" as const, item })),
        ...allDocs
          .filter((doc) => doc.folderId === here)
          .map((item) => ({ kind: "doc" as const, item })),
      ];
  const pager = usePagination(rows);

  const categories = DOCUMENT_CATEGORIES.map((value) => ({
    value,
    label: t(`docs.category.${value}`),
  }));
  const pathLabel = (folder: number | null) =>
    folderPath(folders, folder)
      .map((f) => f.name)
      .join(" / ");
  const folderOptions = [
    { value: TOP_LEVEL, label: t("docs.topLevel") },
    ...folders
      .map((f) => ({ value: f.id, label: pathLabel(f.id) }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  ];
  const itemsIn = (folder: number) =>
    folders.filter((f) => f.parentId === folder).length +
    allDocs.filter((doc) => doc.folderId === folder).length;
  const filesUnder = (folder: number) => {
    const ids = folderAndDescendants(folders, folder);
    return allDocs.filter(
      (doc) => doc.folderId !== null && ids.has(doc.folderId),
    ).length;
  };

  function closeForms() {
    setEditing(null);
    setCreating(false);
    setRenaming(null);
    setDeleting(null);
  }

  function clearFilters() {
    setQuery("");
    setCategory(ALL);
    pager.setPage(1);
  }

  function open(folder: number | null) {
    closeForms();
    clearFilters();
    setFolderId(folder);
  }

  function upload(files: File[]) {
    if (fileRef.current) fileRef.current.value = "";
    if (!files.length) return;
    docs.upload(files, here);
    clearFilters();
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    if (canManage) upload([...event.dataTransfer.files]);
  }

  async function confirmDelete() {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    if (deleting.kind === "doc") await docs.deleteDocument(deleting.item.id);
    else await docs.deleteFolder(deleting.item.id);
    setDeleteBusy(false);
    setDeleting(null);
  }

  const pickFiles = () => fileRef.current?.click();
  // Rows open on click; their own buttons shouldn't also open them.
  const keepButtonsToThemselves = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest("button"))
      event.stopPropagation();
  };
  const startFolder = () => {
    closeForms();
    clearFilters();
    setCreating(true);
  };
  const hasAnything = allDocs.length > 0 || folders.length > 0;
  const showTable = rows.length > 0 || creating;

  // Action buttons for a row, sized and labelled the same everywhere.
  const rowButton = (
    label: string,
    icon: "eye" | "download" | "pencil" | "trash",
    onClick: () => void,
    danger = false,
  ) => (
    <button
      className={`icon-button${danger ? " danger" : ""}`}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <Icon name={icon} size={16} />
    </button>
  );

  return (
    <>
      <PageHeader
        title={t("docs.title")}
        description={`${project.name} · ${project.client}`}
        action={
          canManage && (
            <div className="documents-header-side">
              <div className="documents-header-actions">
                <button className="button secondary" onClick={startFolder}>
                  <Icon name="folder" size={16} />
                  {t("docs.newFolder")}
                </button>
                <button
                  className="button primary"
                  onClick={pickFiles}
                  aria-describedby={`${id}-limit`}
                >
                  <Icon name="plus" />
                  {t("docs.upload")}
                </button>
              </div>
              <p className="field-hint" id={`${id}-limit`}>
                {t("docs.limit")}
              </p>
            </div>
          )
        }
      />
      {canManage && (
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          onChange={(event) => upload([...(event.target.files ?? [])])}
        />
      )}

      {hasAnything && (
        <div className="toolbar card">
          <label className="search-box">
            <Icon name="search" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("docs.search")}
            />
          </label>
          <Select<DocumentCategory | typeof ALL>
            label={t("docs.category")}
            value={category}
            onChange={setCategory}
            options={[{ value: ALL, label: t("docs.allTypes") }, ...categories]}
          />
          <span className="toolbar-count">
            {t("docs.count", { count: rows.length })}
          </span>
        </div>
      )}

      <UploadList
        uploads={docs.uploads}
        onRetry={docs.retry}
        onDismiss={docs.dismissUpload}
      />

      <section
        className={`card documents-card${dragging ? " dragging" : ""}`}
        aria-label={t("docs.title")}
        onDragOver={(event) => {
          if (!canManage) return;
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node))
            setDragging(false);
        }}
        onDrop={drop}
      >
        {hasAnything && (
          <nav className="documents-crumbs" aria-label={t("docs.location")}>
            {searching ? (
              <span>{t("docs.searchingAll")}</span>
            ) : (
              <ol>
                <li>
                  {crumbs.length ? (
                    <button onClick={() => open(null)}>
                      {t("docs.allDocuments")}
                    </button>
                  ) : (
                    <span aria-current="page">{t("docs.allDocuments")}</span>
                  )}
                </li>
                {crumbs.map((folder, index) => (
                  <li key={folder.id}>
                    <Icon name="chevron" size={14} />
                    {index === crumbs.length - 1 ? (
                      <span aria-current="page">{folder.name}</span>
                    ) : (
                      <button onClick={() => open(folder.id)}>
                        {folder.name}
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </nav>
        )}

        {canManage && deleting && (
          <div
            className="end-confirm documents-confirm"
            role="alertdialog"
            aria-labelledby={`${id}-del`}
          >
            <div>
              <strong id={`${id}-del`}>
                {deleting.kind === "doc"
                  ? t("docs.deleteAsk", { name: deleting.item.name })
                  : t("docs.deleteFolderAsk", { name: deleting.item.name })}
              </strong>
              {deleting.kind === "folder" && (
                <p>
                  {t("docs.deleteFolderBody", {
                    count: filesUnder(deleting.item.id),
                  })}
                </p>
              )}
            </div>
            <div className="end-confirm-actions">
              <button
                className="button secondary"
                onClick={() => setDeleting(null)}
                disabled={deleteBusy}
                autoFocus
              >
                {t("docs.keep")}
              </button>
              <button
                className="button danger-solid"
                onClick={confirmDelete}
                disabled={deleteBusy}
                aria-busy={deleteBusy}
              >
                {deleteBusy
                  ? t("brief.deleting")
                  : deleting.kind === "doc"
                    ? t("docs.deleteConfirm")
                    : t("docs.deleteFolder")}
              </button>
            </div>
          </div>
        )}

        {!hasAnything && !creating ? (
          <div className="empty-state documents-empty">
            <div className="empty-icon">
              <Icon name="file" size={22} />
            </div>
            <h2>{t("docs.emptyTitle")}</h2>
            <p>{canManage ? t("docs.emptyManage") : t("docs.empty")}</p>
            {canManage && (
              <button className="button secondary" onClick={pickFiles}>
                {t("docs.choose")}
              </button>
            )}
          </div>
        ) : !showTable ? (
          <p className="documents-none">
            {searching
              ? t("docs.noMatch")
              : canManage
                ? t("docs.folderEmptyManage")
                : t("docs.folderEmpty")}
          </p>
        ) : (
          <div className="documents-scroll">
            <table className="documents-table">
              <thead>
                <tr>
                  <th scope="col">{t("docs.name")}</th>
                  <th scope="col">{t("docs.category")}</th>
                  <th scope="col">{t("docs.uploadedBy")}</th>
                  <th scope="col">{t("docs.uploadedAt")}</th>
                  <th scope="col">
                    <span className="sr-only">{t("docs.actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {creating && canManage && (
                  <tr className="editing">
                    <td colSpan={5}>
                      <FolderNameForm
                        submitLabel={t("docs.createFolder")}
                        isTaken={(name) => nameTaken(folders, here, name)}
                        onSubmit={async (name) => {
                          const failure = await docs.createFolder(here, name);
                          if (!failure) setCreating(false);
                          return failure;
                        }}
                        onCancel={() => setCreating(false)}
                      />
                    </td>
                  </tr>
                )}
                {pager.pageItems.map((row) => {
                  if (row.kind === "folder") {
                    const folder = row.item;
                    if (canManage && renaming === folder.id)
                      return (
                        <tr key={`f${folder.id}`} className="editing">
                          <td colSpan={5}>
                            <FolderNameForm
                              initial={folder.name}
                              submitLabel={t("docs.save")}
                              isTaken={(name) =>
                                nameTaken(
                                  folders,
                                  folder.parentId,
                                  name,
                                  folder.id,
                                )
                              }
                              onSubmit={async (name) => {
                                const failure = await docs.renameFolder(
                                  folder.id,
                                  name,
                                );
                                if (!failure) setRenaming(null);
                                return failure;
                              }}
                              onCancel={() => setRenaming(null)}
                            />
                          </td>
                        </tr>
                      );
                    const count = itemsIn(folder.id);
                    return (
                      <tr
                        key={`f${folder.id}`}
                        className="folder-row"
                        // The name button is the keyboard route; the row is a bigger target.
                        onClick={() => open(folder.id)}
                      >
                        <td>
                          <div className="document-cell">
                            <span className="document-icon folder">
                              <Icon name="folder" size={16} />
                            </span>
                            <div>
                              <button
                                className="folder-open"
                                onClick={() => open(folder.id)}
                              >
                                {folder.name}
                              </button>
                              <span className="cell-sub">
                                {searching && folder.parentId !== null
                                  ? `${pathLabel(folder.parentId)} · `
                                  : ""}
                                {t(
                                  count === 1
                                    ? "docs.items.one"
                                    : "docs.items.other",
                                  { count },
                                )}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="document-category">
                            {t("docs.folder")}
                          </span>
                        </td>
                        <td>{folder.createdByName || "—"}</td>
                        <td className="document-date">
                          {formatDate(folder.createdAt, locale)}
                        </td>
                        <td>
                          <div
                            className="document-actions"
                            onClick={keepButtonsToThemselves}
                          >
                            {canManage && (
                              <>
                                {rowButton(
                                  t("docs.renameFolder", { name: folder.name }),
                                  "pencil",
                                  () => {
                                    closeForms();
                                    setRenaming(folder.id);
                                  },
                                )}
                                {rowButton(
                                  t("docs.delete", { name: folder.name }),
                                  "trash",
                                  () => {
                                    closeForms();
                                    setDeleting(row);
                                  },
                                  true,
                                )}
                              </>
                            )}
                            <span className="folder-chevron" aria-hidden="true">
                              <Icon name="chevron" size={16} />
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  const doc = row.item;
                  if (canManage && editing === doc.id)
                    return (
                      <tr key={`d${doc.id}`} className="editing">
                        <td colSpan={5}>
                          <DocumentEditForm
                            document={doc}
                            categories={categories}
                            folders={folderOptions}
                            onSave={async (change) => {
                              const failure = await docs.updateDocument(
                                doc.id,
                                change,
                              );
                              if (!failure || failure.status !== 422)
                                setEditing(null);
                              return failure;
                            }}
                            onCancel={() => setEditing(null)}
                          />
                        </td>
                      </tr>
                    );
                  return (
                    <tr
                      key={`d${doc.id}`}
                      className="document-row"
                      // The name button is the keyboard route; the row is a bigger target.
                      onClick={() => setViewing(doc)}
                    >
                      <td>
                        <div className="document-cell">
                          <FileBadge
                            fileName={doc.fileName}
                            mimeType={doc.mimeType}
                          />
                          <div>
                            <button
                              className="folder-open"
                              onClick={() => setViewing(doc)}
                            >
                              {doc.name}
                            </button>
                            <span className="cell-sub">
                              {searching && doc.folderId !== null
                                ? `${pathLabel(doc.folderId)} · `
                                : ""}
                              {doc.fileName} · {formatSize(doc.size)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="document-category">
                          {t(`docs.category.${doc.category}`)}
                        </span>
                      </td>
                      <td>{doc.uploadedByName || "—"}</td>
                      <td className="document-date">
                        {formatDate(doc.uploadedAt, locale)}
                      </td>
                      <td>
                        <div
                          className="document-actions"
                          onClick={keepButtonsToThemselves}
                        >
                          {rowButton(
                            t("docs.view", { name: doc.name }),
                            "eye",
                            () => setViewing(doc),
                          )}
                          {rowButton(
                            t("docs.download", { name: doc.name }),
                            "download",
                            () => docs.download(doc),
                          )}
                          {canManage && (
                            <>
                              {rowButton(
                                t("docs.edit", { name: doc.name }),
                                "pencil",
                                () => {
                                  closeForms();
                                  setEditing(doc.id);
                                },
                              )}
                              {rowButton(
                                t("docs.delete", { name: doc.name }),
                                "trash",
                                () => {
                                  closeForms();
                                  setDeleting(row);
                                },
                                true,
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          {...pager}
          noun={t("docs.noun")}
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
        />
        {canManage && dragging && (
          <div className="documents-drop" aria-hidden="true">
            <Icon name="download" size={22} />
            {crumbs.length
              ? t("docs.dropInto", { name: crumbs[crumbs.length - 1].name })
              : t("docs.dropHere")}
            <span className="field-hint">{t("docs.limit")}</span>
          </div>
        )}
      </section>

      {viewing && (
        <DocumentViewer
          key={viewing.id}
          document={viewing}
          getUrl={() => docs.urlOf(viewing.id, false)}
          onDownload={() => docs.download(viewing)}
          onClose={() => setViewing(null)}
        />
      )}
      <Toast
        message={docs.notice?.message ?? null}
        tone={docs.notice?.tone}
        onDismiss={docs.clearNotice}
      />
    </>
  );
}
