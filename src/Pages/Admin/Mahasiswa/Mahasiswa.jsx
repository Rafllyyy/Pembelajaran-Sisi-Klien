import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import {
    useMahasiswa, useMahasiswaPage, useStoreMahasiswa, useUpdateMahasiswa, useDeleteMahasiswa,
} from "@/Utils/Hooks/useMahasiswa";
import { useKrs } from "@/Utils/Hooks/useKrs";
import { usePagination } from "@/Utils/Hooks/usePagination";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableToolbar from "@/Pages/Admin/Components/TableToolbar";
import Pagination from "@/Pages/Admin/Components/Pagination";
import MahasiswaTable from "@/Pages/Admin/Mahasiswa/MahasiswaTable";
import MahasiswaModal from "@/Pages/Admin/Mahasiswa/MahasiswaModal";

const SORT_OPTIONS = [
    { value: "nama", label: "Nama" },
    { value: "nim", label: "NIM" },
];

const Mahasiswa = () => {
    const navigate = useNavigate();
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`mahasiswa.${action}`);

    const pg = usePagination({ sortBy: "nama", limit: 5 });

    const {
        data: result = { data: [], total: 0 },
        isLoading, isFetching, isError, refetch,
    } = useMahasiswaPage(pg.query);

    const { data: semuaMahasiswa = [] } = useMahasiswa();
    const { data: krs = [], isLoading: loadingKrs } = useKrs();

    const { mutateAsync: store } = useStoreMahasiswa();
    const { mutate: update } = useUpdateMahasiswa();
    const { mutate: remove } = useDeleteMahasiswa();

    const [selectedMahasiswa, setSelectedMahasiswa] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);

    const openAddModal = () => {
        setSelectedMahasiswa(null);
        setModalOpen(true);
    };

    const openEditModal = (m) => {
        setSelectedMahasiswa(m);
        setModalOpen(true);
    };

    // return false = gagal, supaya modal tidak menutup
    const handleSubmit = async (formData) => {
        if (!formData.nim || !formData.nama) {
            toastError("NIM dan Nama wajib diisi");
            return false;
        }
        const isDuplicate = semuaMahasiswa.some(
            (m) => m.nim === formData.nim && m.id !== selectedMahasiswa?.id
        );
        if (isDuplicate) {
            toastError("NIM sudah terdaftar!");
            return false;
        }
        if (selectedMahasiswa) {
            confirmUpdate(() =>
                update({ id: selectedMahasiswa.id, data: { ...selectedMahasiswa, ...formData } })
            );
            return true;
        }
        try {
            await store(formData);
            return true;
        } catch (error) {
            return false;
        }
    };

    const handleDelete = (id) => {
        if (loadingKrs) {
            toastError("Data belum siap, coba lagi sebentar");
            return;
        }
        if (krs.some((k) => k.mahasiswaId === id)) {
            toastError("Mahasiswa sudah memiliki KRS, tidak bisa dihapus");
            return;
        }

        confirmDelete(() => remove(id));
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">Daftar Mahasiswa</Heading>
                    {can("create") && (
                        <Button onClick={openAddModal}>+ Tambah Mahasiswa</Button>
                    )}
                </div>

                {!can("read") ? (
                    <p className="text-center text-gray-500">Kamu tidak punya izin untuk melihat data ini.</p>
                ) : isLoading ? (
                    <p className="text-center">Memuat data...</p>
                ) : isError ? (
                    <div className="text-center space-y-2">
                        <p className="text-red-500">Gagal mengambil data mahasiswa.</p>
                        <Button onClick={() => refetch()}>Coba Lagi</Button>
                    </div>
                ) : (
                    <>
                        <TableToolbar
                            search={pg.search}
                            onSearchChange={pg.setSearch}
                            searchPlaceholder="Cari nama atau NIM..."
                            sortOptions={SORT_OPTIONS}
                            sortBy={pg.sortBy}
                            onSortByChange={pg.setSortBy}
                            sortOrder={pg.sortOrder}
                            onSortOrderChange={pg.setSortOrder}
                            limit={pg.limit}
                            onLimitChange={pg.setLimit}
                        />

                        <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
                            <MahasiswaTable
                                mahasiswa={result.data}
                                openEditModal={openEditModal}
                                onDelete={handleDelete}
                                onDetail={(nim) => navigate(`/admin/mahasiswa/${nim}`)}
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

            <MahasiswaModal
                isModalOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                selectedMahasiswa={selectedMahasiswa}
            />
        </>
    );
};

export default Mahasiswa;