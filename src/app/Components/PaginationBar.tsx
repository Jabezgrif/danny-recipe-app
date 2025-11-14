'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/20/solid';

const MAX_PAGES_VISIBLE = 5;

export default function PaginationBar({
  totalPages,
  currentPage,
}: {
  totalPages: number;
  currentPage: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.replace(`${pathname}?${params.toString()}`);
  };

  const getPagesToDisplay = (): (number | string)[] => {
    const pages: (number | string)[] = [];

    if (totalPages <= MAX_PAGES_VISIBLE + 2) {
      // No need for ellipsis
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    const showLeftDots = currentPage > 3;
    const showRightDots = currentPage < totalPages - 2;

    if (!showLeftDots && showRightDots) {
      // Start section: 1 2 3 4 5 ... N
      for (let i = 1; i <= MAX_PAGES_VISIBLE; i++) pages.push(i);
      pages.push('...');
      pages.push(totalPages);
    } else if (showLeftDots && !showRightDots) {
      // End section: 1 ... N-4 N-3 N-2 N-1 N
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - (MAX_PAGES_VISIBLE - 1); i <= totalPages; i++) pages.push(i);
    } else if (showLeftDots && showRightDots) {
      // Middle section: 1 ... C-1 C C+1 ... N
      pages.push(1);
      pages.push('...');
      pages.push(currentPage - 1);
      pages.push(currentPage);
      pages.push(currentPage + 1);
      pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  const pagesToDisplay = getPagesToDisplay();

  return (
    <nav
      className="flex justify-center items-center gap-1 mt-6"
      aria-label="Pagination"
    >
      {/* Previous */}
      <button
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="sr-only">Previous</span>
        <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Page Numbers */}
      {pagesToDisplay.map((page, idx) =>
        page === '...' ? (
          <span
            key={`ellipsis-${idx}`}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-500"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => handlePageChange(Number(page))}
            aria-current={currentPage === page ? 'page' : undefined}
            className={`inline-flex items-center px-4 py-2 text-sm font-semibold ${
              currentPage === page
                ? 'bg-meat_brown text-white'
                : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50'
            }`}
          >
            {page}
          </button>
        )
      )}

      {/* Next */}
      <button
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="sr-only">Next</span>
        <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
      </button>
    </nav>
  );
}
