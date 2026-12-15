import { useEffect } from "react";

const btn = "px-3 py-1 rounded disabled:opacity-50";

const Pagination = ({ page, limit, total, onPageChange }) => {
    const totalPages = Math.max(1, Math.ceil(total / limit));

    // halaman melewati batas (misalnya setelah hapus data terakhir) -> mundur
    useEffect(() => {
        if (page > totalPages) onPageChange(totalPages);
    }, [page, totalPages, onPageChange]);

    const from = total === 0 ? 0 : (page - 1) * limit + 1;
    const to = Math.min(page * limit, total);

    // jendela maksimal 5 nomor halaman di sekitar halaman aktif
    const windowSize = 5;
    const end = Math.min(totalPages, Math.max(page + 2, windowSize));
    const start = Math.max(1, end - windowSize + 1);
    const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

    return (
        <div className="flex flex-wrap justify-between items-center gap-2 mt-4">
            <p className="text-sm text-gray-600">
                Menampilkan {from}-{to} dari {total} data · Halaman {page} dari {totalPages}
            </p>

            <div className="flex gap-1">
                <button
                    className={`${btn} bg-gray-200`}
                    onClick={() => onPageChange(Math.max(page - 1, 1))}
                    disabled={page === 1}
                >
                    Prev
                </button>

                {pages.map((p) => (
                    <button
                        key={p}
                        onClick={() => onPageChange(p)}
                        className={`${btn} ${p === page ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                    >
                        {p}
                    </button>
                ))}

                <button
                    className={`${btn} bg-gray-200`}
                    onClick={() => onPageChange(Math.min(page + 1, totalPages))}
                    disabled={page === totalPages}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default Pagination;