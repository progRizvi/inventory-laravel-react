import React, { memo, useCallback } from 'react';
import { PaginatedData } from '@/types';

interface PaginationProps<T> {
    data: PaginatedData<T>;
    onPageChange: (url: string) => void;
}

function PaginationComponent<T>({ data, onPageChange }: PaginationProps<T>) {
    const handleClick = useCallback((url: string | null) => {
        if (url) {
            onPageChange(url);
        }
    }, [onPageChange]);

    if (data.last_page <= 1) return null;

    return (
        <nav className="d-flex justify-content-center mt-3" aria-label="Pagination">
            <ul className="pagination pagination-sm mb-0">
                {/* Previous Button */}
                <li className={`page-item ${!data.prev_page_url ? 'disabled' : ''}`}>
                    <button
                        className="page-link"
                        onClick={() => handleClick(data.prev_page_url)}
                        disabled={!data.prev_page_url}
                        aria-label="Previous page"
                    >
                        <i className="bx bx-chevron-left"></i>
                    </button>
                </li>

                {/* Page Numbers */}
                {data.links.slice(1, -1).map((link, index) => (
                    <li
                        key={index}
                        className={`page-item ${link.active ? 'active' : ''} ${!link.url ? 'disabled' : ''}`}
                    >
                        <button
                            className="page-link"
                            onClick={() => handleClick(link.url)}
                            disabled={!link.url || link.active}
                            aria-current={link.active ? 'page' : undefined}
                            aria-label={`Page ${link.label}`}
                        >
                            {link.label}
                        </button>
                    </li>
                ))}

                {/* Next Button */}
                <li className={`page-item ${!data.next_page_url ? 'disabled' : ''}`}>
                    <button
                        className="page-link"
                        onClick={() => handleClick(data.next_page_url)}
                        disabled={!data.next_page_url}
                        aria-label="Next page"
                    >
                        <i className="bx bx-chevron-right"></i>
                    </button>
                </li>
            </ul>

            {/* Page Info */}
            <span className="ms-3 text-muted small align-self-center">
                Page {data.current_page} of {data.last_page} ({data.total} items)
            </span>
        </nav>
    );
}

const Pagination = memo(PaginationComponent) as typeof PaginationComponent;

export default Pagination;
