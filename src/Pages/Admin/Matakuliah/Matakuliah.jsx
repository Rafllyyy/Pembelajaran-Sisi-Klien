import { useState, useEffect } from "react";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import {
    getAllMatakuliah, storeMatakuliah, updateMatakuliah, deleteMatakuliah,
} from "@/Utils/Apis/MatakuliahApi";
import { getAllDosen } from "@/Utils/Apis/DosenApi";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MatakuliahTable from "@/Pages/Admin/Matakuliah/MatakuliahTable";
import MatakuliahModal from "@/Pages/Admin/Matakuliah/MatakuliahModal";

const Matakuliah = () => {
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`matakuliah.${action}`);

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
        if (can("read")) fetchData();
        else setLoading(false);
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
                    {can("create") && (
                        <Button onClick={openAddModal}>+ Tambah Mata Kuliah</Button>
                    )}
                </div>
                {!can("read") ? (
                    <p className="text-center text-gray-500">Kamu tidak punya izin untuk melihat data ini.</p>
                ) : loading ? (
                    <p className="text-center">Memuat data...</p>
                ) : (
                    <MatakuliahTable
                        matakuliah={matakuliah}
                        dosen={dosen}
                        openEditModal={openEditModal}
                        onDelete={handleDelete}
                        canUpdate={can("update")}
                        canDelete={can("delete")}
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