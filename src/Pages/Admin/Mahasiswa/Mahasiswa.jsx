import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { getAllMahasiswa, storeMahasiswa, updateMahasiswa, deleteMahasiswa, } from "@/Utils/Apis/MahasiswaApi";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MahasiswaTable from "@/Pages/Admin/Mahasiswa/MahasiswaTable";
import MahasiswaModal from "@/Pages/Admin/Mahasiswa/MahasiswaModal";

const Mahasiswa = () => {
    const navigate = useNavigate();
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`mahasiswa.${action}`);

    const [mahasiswa, setMahasiswa] = useState([]);
    const [selectedMahasiswa, setSelectedMahasiswa] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchMahasiswa = async () => {
        try {
            const res = await getAllMahasiswa();
            setMahasiswa(res.data);
        } catch (error) {
            toastError("Gagal mengambil data mahasiswa");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (can("read")) fetchMahasiswa();
        else setLoading(false);
    }, []);

    const openAddModal = () => {
        setSelectedMahasiswa(null);
        setModalOpen(true);
    };

    const openEditModal = (mhs) => {
        setSelectedMahasiswa(mhs);
        setModalOpen(true);
    };

    // return false = gagal, supaya modal tidak menutup
    const handleSubmit = async (formData) => {
        if (!formData.nim || !formData.nama) {
            toastError("NIM dan Nama wajib diisi");
            return false;
        }
        if (selectedMahasiswa) {
            confirmUpdate(async () => {
                try {
                    await updateMahasiswa(selectedMahasiswa.nim, formData);
                    toastSuccess("Data berhasil diperbarui");
                    fetchMahasiswa();
                } catch (error) {
                    toastError("Gagal memperbarui data mahasiswa");
                }
            });
            return true;
        }
        if (mahasiswa.some((m) => m.nim === formData.nim)) {
            toastError("NIM sudah terdaftar!");
            return false;
        }
        try {
            await storeMahasiswa(formData);
            toastSuccess("Data berhasil ditambahkan");
            fetchMahasiswa();
            return true;
        } catch (error) {
            toastError("Gagal menambahkan data mahasiswa");
            return false;
        }
    };

    const handleDelete = (id) => {
        confirmDelete(async () => {
            try {
                await deleteMahasiswa(id);
                toastSuccess("Data berhasil dihapus");
                fetchMahasiswa();
            } catch (error) {
                toastError("Gagal menghapus data mahasiswa");
            }
        });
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
                ) : loading ? (
                    <p className="text-center">Memuat data...</p>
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