import { useState } from "react";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import {
    useKelas, useKelasPage, useStoreKelas, useUpdateKelas, useDeleteKelas,
} from "@/Utils/Hooks/useKelas";
import { useMatakuliah } from "@/Utils/Hooks/useMatakuliah";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useKrs } from "@/Utils/Hooks/useKrs";
import { usePagination } from "@/Utils/Hooks/usePagination";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableToolbar from "@/Pages/Admin/Components/TableToolbar";
import Pagination from "@/Pages/Admin/Components/Pagination";
import KelasTable from "@/Pages/Admin/Kelas/KelasTable";
import KelasModal from "@/Pages/Admin/Kelas/KelasModal";

const SORT_OPTIONS = [
    { value: "kodeKelas", label: "Kode Kelas" },
    { value: "ruangan", label: "Ruangan" },
    { value: "kapasitas", label: "Kapasitas" },
    { value: "tahunAjaran", label: "Tahun Ajaran" },
];
const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const PERIODE = ["Ganjil", "Genap"];
const selectClass = "border px-3 py-1 rounded";

const Kelas = () => {
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`kelas.${action}`);

    const pg = usePagination({
        sortBy: "kodeKelas",
        limit: 5,
        filters: { periode: "", hari: "" },
    });

    const {
        data: result = { data: [], total: 0 },
        isLoading, isFetching, isError, refetch,
    } = useKelasPage(pg.query);

    const { data: semuaKelas = [] } = useKelas();
    const { data: matakuliah = [] } = useMatakuliah();
    const { data: dosen = [] } = useDosen();
    const { data: krs = [], isLoading: loadingKrs } = useKrs();

    const { mutateAsync: store } = useStoreKelas();
    const { mutate: update } = useUpdateKelas();
    const { mutate: remove } = useDeleteKelas();

    const terisiMap = krs.reduce((acc, k) => {
        acc[k.kelasId] = (acc[k.kelasId] ?? 0) + 1;
        return acc;
    }, {});

    const [selectedKelas, setSelectedKelas] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);

    const openAddModal = () => {
        setSelectedKelas(null);
        setModalOpen(true);
    };

    const openEditModal = (k) => {
        setSelectedKelas(k);
        setModalOpen(true);
    };

    const handleSubmit = async (formData) => {
        if (loadingKrs) {
            toastError("Data belum siap, coba lagi sebentar");
            return false;
        }

        const others = semuaKelas.filter((k) => k.id !== selectedKelas?.id);

        if (others.some((k) => k.kodeKelas.toLowerCase() === formData.kodeKelas.toLowerCase())) {
            toastError("Kode kelas sudah terdaftar!");
            return false;
        }

       const terisi = selectedKelas ? terisiMap[selectedKelas.id] ?? 0 : 0;
        if (formData.kapasitas < terisi) {
            toastError(`Kapasitas tidak boleh di bawah jumlah mahasiswa terdaftar (${terisi})`);
            return false;
        }

         const bentrok = others.filter(
            (k) =>
                k.tahunAjaran === formData.tahunAjaran &&
                k.periode === formData.periode &&
                k.hari === formData.hari &&
                formData.jamMulai < k.jamSelesai &&
                k.jamMulai < formData.jamSelesai
        );
        if (bentrok.some((k) => k.ruangan.toLowerCase() === formData.ruangan.toLowerCase())) {
            toastError("Ruangan sudah dipakai kelas lain pada jam tersebut");
            return false;
        }
        if (bentrok.some((k) => k.dosenId === formData.dosenId)) {
            toastError("Dosen sudah mengajar kelas lain pada jam tersebut");
            return false;
        }

        if (selectedKelas) {
            confirmUpdate(() =>
                update({ id: selectedKelas.id, data: { ...selectedKelas, ...formData } })
            );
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
        if (loadingKrs) {
            toastError("Data belum siap, coba lagi sebentar");
            return;
        }

        if ((terisiMap[id] ?? 0) > 0) {
            toastError("Kelas sudah memiliki mahasiswa terdaftar, tidak bisa dihapus");
            return;
        }

        confirmDelete(() => remove(id));
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">Daftar Kelas</Heading>
                    {can("create") && (
                        <Button onClick={openAddModal}>+ Tambah Kelas</Button>
                    )}
                </div>

                {!can("read") ? (
                    <p className="text-center text-gray-500">Kamu tidak punya izin untuk melihat data ini.</p>
                ) : isLoading ? (
                    <p className="text-center">Memuat data...</p>
                ) : isError ? (
                    <div className="text-center space-y-2">
                        <p className="text-red-500">Gagal mengambil data kelas.</p>
                        <Button onClick={() => refetch()}>Coba Lagi</Button>
                    </div>
                ) : (
                    <>
                        <TableToolbar
                            search={pg.search}
                            onSearchChange={pg.setSearch}
                            searchPlaceholder="Cari kode kelas, hari, atau ruangan..."
                            sortOptions={SORT_OPTIONS}
                            sortBy={pg.sortBy}
                            onSortByChange={pg.setSortBy}
                            sortOrder={pg.sortOrder}
                            onSortOrderChange={pg.setSortOrder}
                            limit={pg.limit}
                            onLimitChange={pg.setLimit}
                        >
                            <select
                                value={pg.filters.periode}
                                onChange={(e) => pg.setFilter("periode", e.target.value)}
                                className={selectClass}
                            >
                                <option value="">Semua periode</option>
                                {PERIODE.map((p) => <option key={p} value={p}>{p}</option>)}
                            </select>
                            <select
                                value={pg.filters.hari}
                                onChange={(e) => pg.setFilter("hari", e.target.value)}
                                className={selectClass}
                            >
                                <option value="">Semua hari</option>
                                {HARI.map((h) => <option key={h} value={h}>{h}</option>)}
                            </select>
                        </TableToolbar>

                        <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
                            <KelasTable
                                kelas={result.data}
                                matakuliah={matakuliah}
                                dosen={dosen}
                                terisiMap={terisiMap}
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

            <KelasModal
                isModalOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                selectedKelas={selectedKelas}
                matakuliah={matakuliah}
                dosen={dosen}
            />
        </>
    );
};

export default Kelas;