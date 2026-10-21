"use client";

import { useState } from "react";

export const PAGE_SIZE_OPTIONS = [5, 10, 20];

// Client-side paging over an in-memory list. The page is clamped instead of
// reset, so filtering a list down never leaves you on an empty page.
export function usePagination<T>(items: T[], initialPageSize = 5) {
  const [requestedPage, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);

  return {
    page,
    pageCount,
    pageSize,
    pageItems,
    total: items.length,
    /** 1-based index of the first and last item shown. */
    from: items.length ? start + 1 : 0,
    to: start + pageItems.length,
    /** Offset of the first item on this page, for global numbering. */
    offset: start,
    setPage,
    setPageSize: (size: number) => {
      setPageSizeState(size);
      setPage(1);
    },
  };
}
