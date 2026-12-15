import { useState } from "react";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import {
    useMatakuliah, useMatakuliahPage, useStoreMatakuliah, useUpdateMatakuliah, useDeleteMatakuliah,
} from "@/Utils/Hooks/useMatakuliah";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { usePagination } from "@/Utils/Hooks/usePagination";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableToolbar from "@/Pages/Admin/Components/TableToolbar";
import Pagination from "@/Pages/Admin/Components/Pagination";
import MatakuliahTable from "@/Pages/Admin/Matakuliah/MatakuliahTable";
import MatakuliahModal from "@/Pages/Admin/Matakuliah/MatakuliahModal";

const SORT_OPTIONS = [
    { value: "nama", label: "Nama" },
    { value: "kode", label: "Kode" },
    { value: "sks", label: "SKS" },
];

const Matakuliah = () => {
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`matakuliah.${action}`);

    const pg = usePagination({ sortBy: "kode", limit: 5 });

    const {
        data: result = { data: [], total: 0 },
        isLoading, isFetching, isError, refetch,
    } = useMatakuliahPage(pg.query);

    const { data: semuaMatakuliah = [] } = useMatakuliah();
    const { data: dosen = [] } = useDosen();
    const { data: kelas = [], isLoading: loadingKelas } = useKelas();

    const { mutateAsync: store } = useStoreMatakuliah();
    const { mutate: update } = useUpdateMatakuliah();
    const { mutate: remove } = useDeleteMatakuliah();

    const [selectedMatakuliah, setSelectedMatakuliah] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);

    const openAddModal = () => {
        setSelectedMatakuliah(null);
        setModalOpen(true);
    };

    const openEditModal = (mk) => {
        setSelectedMatakuliah(mk);
        setModalOpen(true);
    };

    // return false = gagal, supaya modal tidak menutup
    const handleSubmit = async (formData) => {
        const isDuplicate = semuaMatakuliah.some(
            (mk) => mk.kode === formData.kode && mk.id !== selectedMatakuliah?.id
        );
        if (isDuplicate) {
            toastError("Kode mata kuliah sudah terdaftar!");
            return false;
        }

        if (selectedMatakuliah) {
            confirmUpdate(() => update({ id: selectedMatakuliah.id, data: formData }));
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
        if (loadingKelas) {
            toastError("Data belum siap, coba lagi sebentar");
            return;
        }

        if (kelas.some((k) => k.matakuliahId === id)) {
            toastError("Mata kuliah masih memiliki kelas, tidak bisa dihapus");
            return;
        }

        confirmDelete(() => remove(id));
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">Daftar Mata Kuliah</Heading>
                    {can("create") && (
                        <Button onClick={openAddModal}>+ Tambah Mata Kuliah</Button>
                    )}
                </div>

                {!can("read") ? (
                    <p className="text-center text-gray-500">Kamu tidak punya izin untuk melihat data ini.</p>
                ) : isLoading ? (
                    <p className="text-center">Memuat data...</p>
                ) : isError ? (
                    <div className="text-center space-y-2">
                        <p className="text-red-500">Gagal mengambil data mata kuliah.</p>
                        <Button onClick={() => refetch()}>Coba Lagi</Button>
                    </div>
                ) : (
                    <>
                        <TableToolbar
                            search={pg.search}
                            onSearchChange={pg.setSearch}
                            searchPlaceholder="Cari kode atau nama mata kuliah..."
                            sortOptions={SORT_OPTIONS}
                            sortBy={pg.sortBy}
                            onSortByChange={pg.setSortBy}
                            sortOrder={pg.sortOrder}
                            onSortOrderChange={pg.setSortOrder}
                            limit={pg.limit}
                            onLimitChange={pg.setLimit}
                        />

                        <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
                            <MatakuliahTable
                                matakuliah={result.data}
                                dosen={dosen}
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

            <MatakuliahModal
                isModalOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                selectedMatakuliah={selectedMatakuliah}
                dosen={dosen}
            />
        </>
    );
};

export default Matakuliah;