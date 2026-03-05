import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Column<T = any> = {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  className?: string;
  headerClassName?: string;
};

type AdminTableProps<T = any> = {
  data: T[];
  columns: Column<T>[];
  pagination?: {
    page: number;
    totalPages: number;
    totalCount: number;
  };
  onPageChange?: (page: number) => void;
  emptyMessage?: string;
  getRowKey: (row: T) => string | number;
};

export function AdminTable<T = any>({
  data,
  columns,
  pagination,
  onPageChange,
  emptyMessage = "Aucun résultat trouvé",
  getRowKey,
}: AdminTableProps<T>) {
  return (
    <>
      {/* Desktop Table */}
      <div className='hidden md:block rounded-[10px] border border-(--border-primary) bg-(--bg-primary) overflow-hidden shadow-sm'>
        <Table>
          <TableHeader>
            <TableRow className='bg-(--bg-tertiary) hover:bg-(--bg-tertiary)'>
              {columns.map((column, index) => (
                <TableHead
                  key={index}
                  className={`text-[10px] font-semibold tracking-[2px] uppercase text-(--text-tertiary) ${column.headerClassName || ""}`}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-24 text-center text-(--text-tertiary) text-sm'
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => (
                <TableRow key={getRowKey(row)} className='cursor-pointer'>
                  {columns.map((column, colIndex) => (
                    <TableCell
                      key={colIndex}
                      className={column.className || ""}
                    >
                      {typeof column.accessor === "function"
                        ? column.accessor(row)
                        : (row[column.accessor] as React.ReactNode)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className='flex items-center justify-between px-5 py-3 border-t border-(--border-primary) bg-(--bg-secondary)'>
            <div className='text-[11px] text-(--text-secondary)'>
              Page {pagination.page} sur {pagination.totalPages} ·{" "}
              {pagination.totalCount} résultat
              {pagination.totalCount > 1 ? "s" : ""}
            </div>
            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={() => onPageChange?.(Math.max(1, pagination.page - 1))}
                disabled={pagination.page === 1}
                className='px-3 py-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
              >
                <ChevronLeft className='w-3.5 h-3.5' />
                Précédent
              </button>
              <button
                type='button'
                onClick={() =>
                  onPageChange?.(
                    Math.min(pagination.totalPages, pagination.page + 1),
                  )
                }
                disabled={pagination.page === pagination.totalPages}
                className='px-3 py-1.5 rounded border border-(--border-primary) text-(--text-secondary) hover:bg-(--bg-tertiary) disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 text-[11px] font-medium'
              >
                Suivant
                <ChevronRight className='w-3.5 h-3.5' />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// Status Badge Component
type StatusBadgeProps = {
  status: "active" | "new" | "suspended" | "draft" | "closed";
  label: string;
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const getStatusColor = () => {
    switch (status) {
      case "active":
        return "bg-crownd-green-dim text-crownd-green";
      case "new":
        return "bg-crownd-amber-dim text-crownd-amber";
      case "suspended":
        return "bg-crownd-red-dim text-crownd-red";
      case "draft":
        return "bg-(--bg-tertiary) text-(--text-tertiary)";
      case "closed":
        return "bg-(--bg-tertiary) text-(--text-secondary)";
      default:
        return "bg-(--bg-tertiary) text-(--text-secondary)";
    }
  };

  const getDotColor = () => {
    switch (status) {
      case "active":
        return "bg-crownd-green";
      case "new":
        return "bg-crownd-amber";
      case "suspended":
        return "bg-crownd-red";
      case "draft":
        return "bg-(--text-tertiary)";
      case "closed":
        return "bg-(--text-secondary)";
      default:
        return "bg-(--text-secondary)";
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded ${getStatusColor()} text-[10px] font-bold tracking-wide uppercase`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${getDotColor()}`} />
      {label}
    </span>
  );
}
