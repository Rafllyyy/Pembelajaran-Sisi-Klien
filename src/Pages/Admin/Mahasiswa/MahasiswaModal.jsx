import { useState, useEffect } from "react";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Button from "@/Pages/Admin/Components/Button";

const emptyForm = { nim: "", nama: "", status: true };

const MahasiswaModal = ({ isModalOpen, onClose, onSubmit, selectedMahasiswa }) => {
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    const isEdit = Boolean(selectedMahasiswa);

    // isi form saat edit, kosongkan saat tambah
    useEffect(() => {
        if (selectedMahasiswa) {
            setForm({ nim: selectedMahasiswa.nim, nama: selectedMahasiswa.nama, status: selectedMahasiswa.status });
        } else {
            setForm(emptyForm);
        }
        setErrors({});
    }, [selectedMahasiswa, isModalOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: name === "status" ? value === "true" : value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    const validate = () => {
        const newErrors = {};
        const nim = form.nim.trim();
        const nama = form.nama.trim();
        
        if (!nim) newErrors.nim = "NIM wajib diisi";
        else if (nim.length < 5) newErrors.nim = "NIM minimal 5 karakter";

        if (!nama) newErrors.nama = "Nama wajib diisi";
        else if (nama.length < 3) newErrors.nama = "Nama minimal 3 karakter";
        else if (!/^[a-zA-Z\s.'-]+$/.test(nama))
            newErrors.nama = "Nama hanya boleh berisi huruf";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        const success = await onSubmit({ nim: form.nim.trim(), nama: form.nama.trim(), status: form.status });
        if (success !== false) onClose();
    };

    if (!isModalOpen) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold">
                        {isEdit ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-600 hover:text-red-500 text-xl"
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <Label htmlFor="nim">NIM</Label>
                        <Input
                            type="text"
                            name="nim"
                            value={form.nim}
                            onChange={handleChange}
                            readOnly={isEdit}
                            placeholder="Masukkan NIM"
                            required
                        />
                        {errors.nim && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.nim}
                            </p>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="nama">Nama</Label>
                        <Input
                            type="text"
                            name="nama"
                            value={form.nama}
                            onChange={handleChange}
                            placeholder="Masukkan Nama"
                            required
                        />
                        {errors.nama && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.nama}
                            </p>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="status">Status</Label>
                        <select
                            id="status"
                            name="status"
                            value={String(form.status)}
                            onChange={handleChange}
                            className="w-full border border-gray-300 rounded-md p-2"
                        >
                            <option value="true">Aktif</option>
                            <option value="false">Tidak Aktif</option>
                        </select>
                    </div>
                    <div className="flex justify-end space-x-2">
                        <Button
                            type="button"
                            onClick={onClose}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                        >
                            Simpan
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MahasiswaModal;