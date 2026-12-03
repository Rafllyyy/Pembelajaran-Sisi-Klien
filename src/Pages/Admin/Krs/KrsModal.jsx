import { useState, useEffect } from "react";
import Label from "@/Pages/Admin/Components/Label";
import Button from "@/Pages/Admin/Components/Button";

const selectClass = "w-full border border-gray-300 rounded-md p-2";
const emptyForm = { mahasiswaId: "", kelasId: "" };

const KrsModal = ({ isModalOpen, onClose, onSubmit, isMahasiswa, mahasiswaOptions = [], kelasOptions = [] }) => {
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isModalOpen) {
            setForm(emptyForm);
            setErrors({});
        }
    }, [isModalOpen]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const validate = () => {
        const err = {};
        if (!isMahasiswa && !form.mahasiswaId) err.mahasiswaId = "Mahasiswa wajib dipilih";
        if (!form.kelasId) err.kelasId = "Kelas wajib dipilih";
        return err;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validate();
        if (Object.keys(err).length > 0) {
            setErrors(err);
            return;
        }

        const success = await onSubmit({
            mahasiswaId: isMahasiswa ? null : Number(form.mahasiswaId),
            kelasId: Number(form.kelasId),
        });
        if (success !== false) onClose();
    };

    if (!isModalOpen) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold">{isMahasiswa ? "Ambil Kelas" : "Tambah KRS"}</h2>
                    <button type="button" onClick={onClose} className="text-gray-600 hover:text-red-500 text-xl">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {!isMahasiswa && (
                        <div>
                            <Label htmlFor="mahasiswaId">Mahasiswa</Label>
                            <select id="mahasiswaId" name="mahasiswaId" value={form.mahasiswaId}
                                onChange={handleChange} className={selectClass}>
                                <option value="">-- Pilih mahasiswa --</option>
                                {mahasiswaOptions.map((m) => (
                                    <option key={m.id} value={m.id}>{m.label}</option>
                                ))}
                            </select>
                            {errors.mahasiswaId && <p className="text-red-500 text-sm mt-1">{errors.mahasiswaId}</p>}
                            <p className="text-xs text-gray-500 mt-1">Hanya mahasiswa berstatus aktif yang ditampilkan.</p>
                        </div>
                    )}

                    <div>
                        <Label htmlFor="kelasId">Kelas</Label>
                        <select id="kelasId" name="kelasId" value={form.kelasId}
                            onChange={handleChange} className={selectClass}>
                            <option value="">-- Pilih kelas --</option>
                            {kelasOptions.map((k) => (
                                <option key={k.id} value={k.id} disabled={k.disabled}>{k.label}</option>
                            ))}
                        </select>
                        {errors.kelasId && <p className="text-red-500 text-sm mt-1">{errors.kelasId}</p>}
                    </div>

                    <div className="flex justify-end space-x-2">
                        <Button type="button" onClick={onClose}>Batal</Button>
                        <Button type="submit">{isMahasiswa ? "Ambil" : "Tambah"}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default KrsModal;