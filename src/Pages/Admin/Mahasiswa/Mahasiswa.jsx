import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import MahasiswaTable from "@/Pages/Admin/Mahasiswa/MahasiswaTable";
import MahasiswaModal from "@/Pages/Admin/Mahasiswa/MahasiswaModal";
import { mahasiswaList } from "@/Data/Dummy";

const Mahasiswa = () => {
    const navigate = useNavigate();

    const [mahasiswa, setMahasiswa] = useState([]);
    const [selectedMahasiswa, setSelectedMahasiswa] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);

    // simulasi fetch data (nanti bisa diganti API)
    useEffect(() => {
        const timer = setTimeout(() => setMahasiswa(mahasiswaList), 500);
        return () => clearTimeout(timer);
    }, []);

    const storeMahasiswa = (newData) => {
        setMahasiswa((prev) => [...prev, newData]);
    };

    const updateMahasiswa = (nim, newData) => {
        setMahasiswa((prev) =>
            prev.map((mhs) => (mhs.nim === nim ? { ...mhs, ...newData } : mhs))
        );
    };

    const deleteMahasiswa = (nim) => {
        setMahasiswa((prev) => prev.filter((mhs) => mhs.nim !== nim));
    };

    const openAddModal = () => {
        setSelectedMahasiswa(null);
        setModalOpen(true);
    };

    const openEditModal = (mhs) => {
        setSelectedMahasiswa(mhs);
        setModalOpen(true);
    };

    // return false = gagal, supaya modal tidak menutup
    const handleSubmit = (formData) => {
        if (!formData.nim || !formData.nama) {
            toastError("NIM dan Nama wajib diisi");
            return false;
        }
        if (selectedMahasiswa) {
            confirmUpdate(() => {
                updateMahasiswa(selectedMahasiswa.nim, formData);
                toastSuccess("Data berhasil diperbarui");
            });
            return true;
        }
        if (mahasiswa.some((m) => m.nim === formData.nim)) {
            toastError("NIM sudah terdaftar!");
            return false;
        }
        storeMahasiswa(formData);
        toastSuccess("Data berhasil ditambahkan");
        return true;
    };

    const handleDelete = (nim) => {
        confirmDelete(() => {
            deleteMahasiswa(nim);
            toastSuccess("Data berhasil dihapus");
        });
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">Daftar Mahasiswa</Heading>
                    <Button onClick={() => openAddModal()}>+ Tambah Mahasiswa</Button>
                </div>

                <MahasiswaTable
                    mahasiswa={mahasiswa}
                    openEditModal={openEditModal}
                    onDelete={handleDelete}
                    onDetail={(nim) => navigate(`/admin/mahasiswa/${nim}`)}
                />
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