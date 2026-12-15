import { useState, useEffect, useMemo } from "react";
import { useDebounce } from "@/Utils/Hooks/useDebounce";
import { cleanParams } from "@/Utils/Helpers/PaginationHelpers";

export const usePagination = ({
    sortBy: defaultSortBy = "id",
    sortOrder: defaultSortOrder = "asc",
    limit: defaultLimit = 5,
    filters: initialFilters = {},
    searchKey = "q",
} = {}) => {
    const [page, setPage] = useState(1);
    const [limit, setLimitState] = useState(defaultLimit);
    const [sortBy, setSortByState] = useState(defaultSortBy);
    const [sortOrder, setSortOrderState] = useState(defaultSortOrder);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState(initialFilters);

    // request baru hanya dikirim setelah berhenti mengetik
    const debouncedSearch = useDebounce(search, 400);

    // pencarian berubah -> kembali ke halaman 1
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch]);

    const setLimit = (value) => {
        setLimitState(Number(value));
        setPage(1);
    };
    const setSortBy = (value) => {
        setSortByState(value);
        setPage(1);
    };
    const setSortOrder = (value) => {
        setSortOrderState(value);
        setPage(1);
    };
    const setFilter = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setPage(1);
    };

    const query = useMemo(
        () =>
            cleanParams({
                [searchKey]: debouncedSearch.trim(),
                _sort: sortBy,
                _order: sortOrder,
                _page: page,
                _limit: limit,
                ...filters,
            }),
        [searchKey,debouncedSearch, sortBy, sortOrder, page, limit, filters]
    );

    return {
        page, setPage,
        limit, setLimit,
        sortBy, setSortBy,
        sortOrder, setSortOrder,
        search, setSearch,
        filters, setFilter,
        query,
    };
};