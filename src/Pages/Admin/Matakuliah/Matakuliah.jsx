import { useState, useEffect } from "react";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import {
    getAllMatakuliah, storeMatakuliah, updateMatakuliah, deleteMatakuliah,
} from "@/Utils/Apis/MatakuliahApi";
import { getAllDosen } from "@/Utils/Apis/DosenApi";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MatakuliahTable from "@/Pages/Admin/Matakuliah/MatakuliahTable";
import MatakuliahModal from "@/Pages/Admin/Matakuliah/MatakuliahModal";

const Matakuliah = () => {
    const [matakuliah, setMatakuliah] = useState([]);
    const [dosen, setDosen] = useState([]);
    const [selectedMatakuliah, setSelectedMatakuliah] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [resMk, resDosen] = await Promise.all([getAllMatakuliah(), getAllDosen()]);
            setMatakuliah(resMk.data);
            setDosen(resDosen.data);
        } catch (error) {
            toastError("Gagal mengambil data mata kuliah");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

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
        const isDuplicate = matakuliah.some(
            (mk) => mk.kode === formData.kode && mk.id !== selectedMatakuliah?.id
        );
        if (isDuplicate) {
            toastError("Kode mata kuliah sudah terdaftar!");
            return false;
        }

        if (selectedMatakuliah) {
            confirmUpdate(async () => {
                try {
                    await updateMatakuliah(selectedMatakuliah.id, formData);
                    toastSuccess("Data mata kuliah berhasil diperbarui");
                    fetchData();
                } catch (error) {
                    toastError("Gagal memperbarui data mata kuliah");
                }
            });
            return true;
        }

        try {
            await storeMatakuliah(formData);
            toastSuccess("Data mata kuliah berhasil ditambahkan");
            fetchData();
            return true;
        } catch (error) {
            toastError("Gagal menambahkan data mata kuliah");
            return false;
        }
    };

    const handleDelete = (id) => {
        confirmDelete(async () => {
            try {
                await deleteMatakuliah(id);
                toastSuccess("Data mata kuliah berhasil dihapus");
                fetchData();
            } catch (error) {
                toastError("Gagal menghapus data mata kuliah");
            }
        });
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">Daftar Mata Kuliah</Heading>
                    <Button onClick={openAddModal}>+ Tambah Mata Kuliah</Button>
                </div>

                {loading ? (
                    <p className="text-center">Memuat data...</p>
                ) : (
                    <MatakuliahTable
                        matakuliah={matakuliah}
                        dosen={dosen}
                        openEditModal={openEditModal}
                        onDelete={handleDelete}
                    />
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