"use client";

import { PAGE_SIZE_OPTIONS } from "@/hooks/use-pagination";
import { Icon } from "./icon";
import { Select } from "./select";

// Page numbers with gaps: 1 … 4 5 6 … 12
function pageList(page: number, count: number): (number | "gap")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= count)
    .sort((a, b) => a - b);
  return sorted.flatMap((p, i) =>
    i > 0 && p - sorted[i - 1] > 1 ? (["gap", p] as const) : [p],
  );
}

export function Pagination({
  page,
  pageCount,
  pageSize,
  total,
  from,
  to,
  noun,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  from: number;
  to: number;
  /** Plural noun for the summary, e.g. "employees". */
  noun: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  if (!total) return null;

  return (
    <div className="pagination">
      <p className="pagination-summary" aria-live="polite">
        Showing <strong>{from}</strong>–<strong>{to}</strong> of{" "}
        <strong>{total}</strong> {noun}
      </p>
      <div className="pagination-size">
        <span id={`page-size-${noun}`}>Rows per page</span>
        <Select
          className="select-compact"
          labelledBy={`page-size-${noun}`}
          value={pageSize}
          onChange={onPageSizeChange}
          options={PAGE_SIZE_OPTIONS.map((size) => ({
            value: size,
            label: String(size),
          }))}
        />
      </div>
      {pageCount > 1 && (
        <nav className="pagination-pages" aria-label={`${noun} pages`}>
          <button
            className="pagination-step"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            aria-label="Previous page"
          >
            <Icon name="chevron" size={16} />
          </button>
          {pageList(page, pageCount).map((item, index) =>
            item === "gap" ? (
              <span
                key={`gap-${index}`}
                className="pagination-gap"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                className="pagination-page"
                onClick={() => onPageChange(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
              >
                {item}
              </button>
            ),
          )}
          <button
            className="pagination-step"
            onClick={() => onPageChange(page + 1)}
            disabled={page === pageCount}
            aria-label="Next page"
          >
            <Icon name="chevron" size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}
