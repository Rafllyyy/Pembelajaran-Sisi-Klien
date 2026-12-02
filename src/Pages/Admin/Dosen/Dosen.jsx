import { useState, useEffect } from "react";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { getAllDosen, storeDosen, updateDosen, deleteDosen } from "@/Utils/Apis/DosenApi";
import { getAllMatakuliah } from "@/Utils/Apis/MatakuliahApi";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import DosenTable from "@/Pages/Admin/Dosen/DosenTable";
import DosenModal from "@/Pages/Admin/Dosen/DosenModal";

const Dosen = () => {
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`dosen.${action}`);

    const [dosen, setDosen] = useState([]);
    const [selectedDosen, setSelectedDosen] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchDosen = async () => {
        try {
            const res = await getAllDosen();
            setDosen(res.data);
        } catch (error) {
            toastError("Gagal mengambil data dosen");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (can("read")) fetchDosen();
        else setLoading(false);
    }, []);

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
        const isDuplicate = dosen.some(
            (d) => d.nidn === formData.nidn && d.id !== selectedDosen?.id
        );
        if (isDuplicate) {
            toastError("NIDN sudah terdaftar!");
            return false;
        }

        if (selectedDosen) {
            confirmUpdate(async () => {
                try {
                    await updateDosen(selectedDosen.id, formData);
                    toastSuccess("Data dosen berhasil diperbarui");
                    fetchDosen();
                } catch (error) {
                    toastError("Gagal memperbarui data dosen");
                }
            });
            return true;
        }

        try {
            await storeDosen(formData);
            toastSuccess("Data dosen berhasil ditambahkan");
            fetchDosen();
            return true;
        } catch (error) {
            toastError("Gagal menambahkan data dosen");
            return false;
        }
    };

    const handleDelete = async (id) => {
        // dosen yang masih jadi pengampu tidak boleh dihapus
        try {
            const res = await getAllMatakuliah();
            if (res.data.some((mk) => mk.dosenId === id)) {
                toastError("Dosen masih menjadi pengampu mata kuliah, tidak bisa dihapus");
                return;
            }
        } catch (error) {
            toastError("Gagal memeriksa data mata kuliah");
            return;
        }

        confirmDelete(async () => {
            try {
                await deleteDosen(id);
                toastSuccess("Data dosen berhasil dihapus");
                fetchDosen();
            } catch (error) {
                toastError("Gagal menghapus data dosen");
            }
        });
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
                ) : loading ? (
                    <p className="text-center">Memuat data...</p>
                ) : (
                    <DosenTable
                        dosen={dosen}
                        openEditModal={openEditModal}
                        onDelete={handleDelete}
                        canUpdate={can("update")}
                        canDelete={can("delete")}
                    />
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