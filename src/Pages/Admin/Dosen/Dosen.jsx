import { useState } from "react";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import {
    useDosen, useDosenPage, useStoreDosen, useUpdateDosen, useDeleteDosen,
} from "@/Utils/Hooks/useDosen";
import { useMatakuliah } from "@/Utils/Hooks/useMatakuliah";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { usePagination } from "@/Utils/Hooks/usePagination";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableToolbar from "@/Pages/Admin/Components/TableToolbar";
import Pagination from "@/Pages/Admin/Components/Pagination";
import DosenTable from "@/Pages/Admin/Dosen/DosenTable";
import DosenModal from "@/Pages/Admin/Dosen/DosenModal";

const SORT_OPTIONS = [
    { value: "nama", label: "Nama" },
    { value: "nidn", label: "NIDN" },
];

const Dosen = () => {
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`dosen.${action}`);

    const pg = usePagination({ sortBy: "nama", limit: 5 });

    const {
        data: result = { data: [], total: 0 },
        isLoading, isFetching, isError, refetch,
    } = useDosenPage(pg.query);
    
    const { data: semuaDosen = [] } = useDosen();
    const { data: matakuliah = [], isLoading: loadingMk } = useMatakuliah();
    const { data: kelas = [], isLoading: loadingKelas } = useKelas();

    const { mutateAsync: store } = useStoreDosen();
    const { mutate: update } = useUpdateDosen();
    const { mutate: remove } = useDeleteDosen();

    const [selectedDosen, setSelectedDosen] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);

    const openAddModal = () => {
        setSelectedDosen(null);
        setModalOpen(true);
    };

    const openEditModal = (d) => {
        setSelectedDosen(d);
        setModalOpen(true);
    };

    // return false = gagal, supaya modal tidak menutup
    const handleSubmit = async (formData) => {
        const isDuplicate = semuaDosen.some(
            (d) => d.nidn === formData.nidn && d.id !== selectedDosen?.id
        );
        if (isDuplicate) {
            toastError("NIDN sudah terdaftar!");
            return false;
        }

        if (selectedDosen) {
            confirmUpdate(() => update({ id: selectedDosen.id, data: formData }));
            return true;
        }

        try {
            await store(formData);
            return true;
        } catch (error) {
            return false; // toast error sudah ditampilkan oleh hook
        }
    };

    const handleDelete = (id) => {
        if (loadingMk || loadingKelas) {
            toastError("Data belum siap, coba lagi sebentar");
            return;
        }

        const dipakaiMk = matakuliah.some((mk) => mk.dosenId === id);
        const dipakaiKelas = kelas.some((k) => k.dosenId === id);
        if (dipakaiMk || dipakaiKelas) {
            toastError("Dosen masih terdaftar di mata kuliah atau kelas, tidak bisa dihapus");
            return;
        }

        confirmDelete(() => remove(id));
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">Daftar Dosen</Heading>
                    {can("create") && (
                        <Button onClick={openAddModal}>+ Tambah Dosen</Button>
                    )}
                </div>

                {!can("read") ? (
                    <p className="text-center text-gray-500">Kamu tidak punya izin untuk melihat data ini.</p>
                ) : isLoading ? (
                    <p className="text-center">Memuat data...</p>
                ) : isError ? (
                    <div className="text-center space-y-2">
                        <p className="text-red-500">Gagal mengambil data dosen.</p>
                        <Button onClick={() => refetch()}>Coba Lagi</Button>
                    </div>
                ) : (
                    <>
                        <TableToolbar
                            search={pg.search}
                            onSearchChange={pg.setSearch}
                            searchPlaceholder="Cari nama atau NIDN..."
                            sortOptions={SORT_OPTIONS}
                            sortBy={pg.sortBy}
                            onSortByChange={pg.setSortBy}
                            sortOrder={pg.sortOrder}
                            onSortOrderChange={pg.setSortOrder}
                            limit={pg.limit}
                            onLimitChange={pg.setLimit}
                        />

                        <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
                            <DosenTable
                                dosen={result.data}
                                openEditModal={openEditModal}
                                onDelete={handleDelete}
                                canUpdate={can("update")}
                                canDelete={can("delete")}
                            />
                        </div>

                        <Pagination
                            page={pg.page}
                            limit={pg.limit}
                            total={result.total}
                            onPageChange={pg.setPage}
                        />
                    </>
                )}
            </Card>

            <DosenModal
                isModalOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                selectedDosen={selectedDosen}
            />
        </>
    );
};

export default Dosen;