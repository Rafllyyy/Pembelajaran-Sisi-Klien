const selectClass = "border px-3 py-1 rounded";
const LIMIT_OPTIONS = [5, 10, 25];

const TableToolbar = ({
    search, onSearchChange, searchPlaceholder = "Cari...",
    sortOptions = [], sortBy, onSortByChange, sortOrder, onSortOrderChange,
    limit, onLimitChange,
    children,
}) => (
    <div className="flex flex-wrap gap-2 mb-4">
        {onSearchChange && (
            <input
                type="text"
                placeholder={searchPlaceholder}
                className="border px-3 py-1 rounded flex-grow"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
            />
        )}

        {children}

        {sortOptions.length > 0 && (
            <>
                <select value={sortBy} onChange={(e) => onSortByChange(e.target.value)} className={selectClass}>
                    {sortOptions.map((o) => (
                        <option key={o.value} value={o.value}>Urutkan: {o.label}</option>
                    ))}
                </select>
                <select value={sortOrder} onChange={(e) => onSortOrderChange(e.target.value)} className={selectClass}>
                    <option value="asc">Asc</option>
                    <option value="desc">Desc</option>
                </select>
            </>
        )}

        <select value={limit} onChange={(e) => onLimitChange(e.target.value)} className={selectClass}>
            {LIMIT_OPTIONS.map((n) => (
                <option key={n} value={n}>{n} / halaman</option>
            ))}
        </select>
    </div>
);

export default TableToolbar;