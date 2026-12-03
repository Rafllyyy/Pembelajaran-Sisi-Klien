import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import {
    useMahasiswa, useStoreMahasiswa, useUpdateMahasiswa, useDeleteMahasiswa,
} from "@/Utils/Hooks/useMahasiswa";
import { useKrs } from "@/Utils/Hooks/useKrs";


import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MahasiswaTable from "@/Pages/Admin/Mahasiswa/MahasiswaTable";
import MahasiswaModal from "@/Pages/Admin/Mahasiswa/MahasiswaModal";

const Mahasiswa = () => {
    const navigate = useNavigate();
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`mahasiswa.${action}`);

    const { data: mahasiswa = [], isLoading, isError, refetch } = useMahasiswa();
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
        const isDuplicate = mahasiswa.some(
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
                        <Button onClick={() => openAddModal()}>+ Tambah Mahasiswa</Button>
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
                    <MahasiswaTable
                        mahasiswa={mahasiswa}
                        openEditModal={openEditModal}
                        onDelete={handleDelete}
                        onDetail={(nim) => navigate(`/admin/mahasiswa/${nim}`)}
                        canUpdate={can("update")}
                        canDelete={can("delete")}
                    />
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