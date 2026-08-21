<?php
/**
 * IQRAA — Pagination Helper
 * Matches frontend PaginatedData<T> TypeScript type:
 * { items: T[], pagination: { page, per_page, total, total_pages } }
 */

declare(strict_types=1);

if (!function_exists('paginate')) {
    /**
     * Build a paginated response payload.
     *
     * @param array $items     The page of items
     * @param int   $total     Total number of records
     * @param int   $page      Current page (1-indexed)
     * @param int   $perPage   Items per page
     * @return array
     */
    function paginate(array $items, int $total, int $page, int $perPage): array
    {
        $totalPages = $perPage > 0 ? (int)ceil($total / $perPage) : 1;

        return [
            'items'      => $items,
            'pagination' => [
                'page'        => $page,
                'per_page'    => $perPage,
                'total'       => $total,
                'total_pages' => $totalPages,
            ],
        ];
    }
}

if (!function_exists('getPaginationParams')) {
    /**
     * Extract and validate pagination parameters from query string.
     * Defaults: page=1, per_page=20, max per_page=100
     *
     * @return array{page:int, per_page:int, offset:int}
     */
    function getPaginationParams(): array
    {
        $page    = max(1, (int)($_GET['page']     ?? 1));
        $perPage = min(100, max(1, (int)($_GET['per_page'] ?? $_GET['limit'] ?? 20)));
        $offset  = ($page - 1) * $perPage;

        return [
            'page'     => $page,
            'per_page' => $perPage,
            'offset'   => $offset,
        ];
    }
}
