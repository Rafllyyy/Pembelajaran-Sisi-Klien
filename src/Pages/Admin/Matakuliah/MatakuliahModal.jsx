import { useState, useEffect } from "react";
import Input from "@/Pages/Admin/Components/Input";
import Label from "@/Pages/Admin/Components/Label";
import Button from "@/Pages/Admin/Components/Button";

const emptyForm = { kode: "", nama: "", sks: "3", semester: "1", dosenId: "" };

const MatakuliahModal = ({ isModalOpen, onClose, onSubmit, selectedMatakuliah, dosen = [] }) => {
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    const isEdit = Boolean(selectedMatakuliah);

    useEffect(() => {
        if (selectedMatakuliah) {
            setForm({
                kode: selectedMatakuliah.kode,
                nama: selectedMatakuliah.nama,
                sks: String(selectedMatakuliah.sks),
                semester: String(selectedMatakuliah.semester),
                dosenId: String(selectedMatakuliah.dosenId),
            });
        } else {
            setForm(emptyForm);
        }
        setErrors({});
    }, [selectedMatakuliah, isModalOpen]);

    // hanya dosen aktif yang bisa dipilih (dosen yang sedang dipakai tetap tampil saat edit)
    const dosenOptions = dosen.filter((d) => d.status || String(d.id) === form.dosenId);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const validate = () => {
        const newErrors = {};
        const kode = form.kode.trim();
        const nama = form.nama.trim();

        if (!kode) newErrors.kode = "Kode wajib diisi";
        else if (!/^[a-zA-Z0-9-]{3,10}$/.test(kode)) newErrors.kode = "Kode 3-10 karakter (huruf/angka)";

        if (!nama) newErrors.nama = "Nama mata kuliah wajib diisi";
        else if (nama.length < 3) newErrors.nama = "Nama minimal 3 karakter";

        if (!form.dosenId) newErrors.dosenId = "Dosen pengampu wajib dipilih";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        const success = await onSubmit({
            kode: form.kode.trim().toUpperCase(),
            nama: form.nama.trim(),
            sks: Number(form.sks),
            semester: Number(form.semester),
            dosenId: Number(form.dosenId),
        });
        if (success !== false) onClose();
    };

    if (!isModalOpen) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold">
                        {isEdit ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"}
                    </h2>
                    <button type="button" onClick={onClose} className="text-gray-600 hover:text-red-500 text-xl">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <Label htmlFor="kode">Kode</Label>
                        <Input id="kode" type="text" name="kode" value={form.kode}
                            onChange={handleChange} placeholder="Contoh: TI101" />
                        {errors.kode && <p className="text-red-500 text-sm mt-1">{errors.kode}</p>}
                    </div>
                    <div>
                        <Label htmlFor="nama">Nama Mata Kuliah</Label>
                        <Input id="nama" type="text" name="nama" value={form.nama}
                            onChange={handleChange} placeholder="Masukkan Nama" />
                        {errors.nama && <p className="text-red-500 text-sm mt-1">{errors.nama}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="sks">SKS</Label>
                            <select id="sks" name="sks" value={form.sks} onChange={handleChange}
                                className="w-full border border-gray-300 rounded-md p-2">
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                    <option key={n} value={n}>{n}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="semester">Semester</Label>
                            <select id="semester" name="semester" value={form.semester} onChange={handleChange}
                                className="w-full border border-gray-300 rounded-md p-2">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                                    <option key={n} value={n}>{n}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <Label htmlFor="dosenId">Dosen Pengampu</Label>
                        <select id="dosenId" name="dosenId" value={form.dosenId} onChange={handleChange}
                            className="w-full border border-gray-300 rounded-md p-2">
                            <option value="">-- Pilih dosen --</option>
                            {dosenOptions.map((d) => (
                                <option key={d.id} value={d.id}>{d.nama}</option>
                            ))}
                        </select>
                        {errors.dosenId && <p className="text-red-500 text-sm mt-1">{errors.dosenId}</p>}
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

export default MatakuliahModal;