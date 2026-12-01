import { useState, useEffect } from "react";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Button from "@/Pages/Admin/Components/Button";

const emptyForm = { nidn: "", nama: "", email: "", status: true };

const DosenModal = ({ isModalOpen, onClose, onSubmit, selectedDosen }) => {
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    const isEdit = Boolean(selectedDosen);

    useEffect(() => {
        if (selectedDosen) {
            setForm({
                nidn: selectedDosen.nidn,
                nama: selectedDosen.nama,
                email: selectedDosen.email,
                status: selectedDosen.status,
            });
        } else {
            setForm(emptyForm);
        }
        setErrors({});
    }, [selectedDosen, isModalOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: name === "status" ? value === "true" : value,
        }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const validate = () => {
        const newErrors = {};
        const nidn = form.nidn.trim();
        const nama = form.nama.trim();
        const email = form.email.trim();

        if (!nidn) newErrors.nidn = "NIDN wajib diisi";
        else if (!/^\d{10}$/.test(nidn)) newErrors.nidn = "NIDN harus 10 digit angka";

        if (!nama) newErrors.nama = "Nama wajib diisi";
        else if (nama.length < 3) newErrors.nama = "Nama minimal 3 karakter";
        else if (!/^[a-zA-Z\s.,'-]+$/.test(nama)) newErrors.nama = "Nama hanya boleh berisi huruf";

        if (!email) newErrors.email = "Email wajib diisi";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Format email tidak valid";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // onSubmit itu async, jadi harus di-await supaya hasil false benar-benar terbaca
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        const success = await onSubmit({
            nidn: form.nidn.trim(),
            nama: form.nama.trim(),
            email: form.email.trim(),
            status: form.status,
        });
        if (success !== false) onClose();
    };

    if (!isModalOpen) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold">
                        {isEdit ? "Edit Dosen" : "Tambah Dosen"}
                    </h2>
                    <button type="button" onClick={onClose} className="text-gray-600 hover:text-red-500 text-xl">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <Label htmlFor="nidn">NIDN</Label>
                        <Input id="nidn" type="text" name="nidn" value={form.nidn}
                            onChange={handleChange} placeholder="Masukkan NIDN" />
                        {errors.nidn && <p className="text-red-500 text-sm mt-1">{errors.nidn}</p>}
                    </div>
                    <div>
                        <Label htmlFor="nama">Nama</Label>
                        <Input id="nama" type="text" name="nama" value={form.nama}
                            onChange={handleChange} placeholder="Masukkan Nama" />
                        {errors.nama && <p className="text-red-500 text-sm mt-1">{errors.nama}</p>}
                    </div>
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="text" name="email" value={form.email}
                            onChange={handleChange} placeholder="Masukkan Email" />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                    </div>
                    <div>
                        <Label htmlFor="status">Status</Label>
                        <select id="status" name="status" value={String(form.status)}
                            onChange={handleChange}
                            className="w-full border border-gray-300 rounded-md p-2">
                            <option value="true">Aktif</option>
                            <option value="false">Tidak Aktif</option>
                        </select>
                    </div>
                    <div className="flex justify-end space-x-2">
                        <Button type="button" onClick={onClose}>Batal</Button>
                        <Button type="submit">Simpan</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DosenModal;