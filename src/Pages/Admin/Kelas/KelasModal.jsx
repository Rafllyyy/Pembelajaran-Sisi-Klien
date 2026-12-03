import { useState, useEffect } from "react";
import Label from "@/Pages/Admin/Components/Label";
import Input from "@/Pages/Admin/Components/Input";
import Button from "@/Pages/Admin/Components/Button";

const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const PERIODE = ["Ganjil", "Genap"];

const emptyForm = {
    kodeKelas: "", matakuliahId: "", dosenId: "", tahunAjaran: "",
    periode: "Ganjil", hari: "Senin", jamMulai: "", jamSelesai: "",
    ruangan: "", kapasitas: "",
};

const selectClass = "w-full border border-gray-300 rounded-md p-2";

const Field = ({ id, label, error, children }) => (
    <div>
        <Label htmlFor={id}>{label}</Label>
        {children}
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
);

const KelasModal = ({ isModalOpen, onClose, onSubmit, selectedKelas, matakuliah = [], dosen = [] }) => {
    const isEdit = Boolean(selectedKelas);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!isModalOpen) return;
        setForm(
            selectedKelas
                ? {
                      ...emptyForm,
                      ...selectedKelas,
                      matakuliahId: String(selectedKelas.matakuliahId),
                      dosenId: String(selectedKelas.dosenId),
                      kapasitas: String(selectedKelas.kapasitas),
                  }
                : emptyForm
        );
        setErrors({});
    }, [selectedKelas, isModalOpen]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    const handleMatakuliahChange = (e) => {
        const mk = matakuliah.find((m) => String(m.id) === e.target.value);
        setForm({
            ...form,
            matakuliahId: e.target.value,
            dosenId: mk?.dosenId ? String(mk.dosenId) : form.dosenId,
        });
        setErrors({ ...errors, matakuliahId: "", dosenId: "" });
    };

    const validate = () => {
        const err = {};
        if (!form.kodeKelas.trim()) err.kodeKelas = "Kode kelas wajib diisi";
        if (!form.matakuliahId) err.matakuliahId = "Mata kuliah wajib dipilih";
        if (!form.dosenId) err.dosenId = "Dosen wajib dipilih";

        const ta = form.tahunAjaran.match(/^(\d{4})\/(\d{4})$/);
        if (!form.tahunAjaran.trim()) err.tahunAjaran = "Tahun ajaran wajib diisi";
        else if (!ta || Number(ta[2]) !== Number(ta[1]) + 1)
            err.tahunAjaran = "Format harus seperti 2026/2027";

        if (!form.jamMulai) err.jamMulai = "Jam mulai wajib diisi";
        if (!form.jamSelesai) err.jamSelesai = "Jam selesai wajib diisi";
        else if (form.jamMulai && form.jamSelesai <= form.jamMulai)
            err.jamSelesai = "Jam selesai harus setelah jam mulai";

        if (!form.ruangan.trim()) err.ruangan = "Ruangan wajib diisi";

        const kap = Number(form.kapasitas);
        if (!form.kapasitas) err.kapasitas = "Kapasitas wajib diisi";
        else if (!Number.isInteger(kap) || kap < 1) err.kapasitas = "Kapasitas minimal 1";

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
            kodeKelas: form.kodeKelas.trim(),
            matakuliahId: Number(form.matakuliahId),
            dosenId: Number(form.dosenId),
            tahunAjaran: form.tahunAjaran.trim(),
            periode: form.periode,
            hari: form.hari,
            jamMulai: form.jamMulai,
            jamSelesai: form.jamSelesai,
            ruangan: form.ruangan.trim(),
            kapasitas: Number(form.kapasitas),
        });
        if (success !== false) onClose();
    };

    if (!isModalOpen) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold">{isEdit ? "Edit Kelas" : "Tambah Kelas"}</h2>
                    <button type="button" onClick={onClose} className="text-gray-600 hover:text-red-500 text-xl">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field id="kodeKelas" label="Kode Kelas" error={errors.kodeKelas}>
                        <Input id="kodeKelas" name="kodeKelas" value={form.kodeKelas} onChange={handleChange} />
                    </Field>

                    <Field id="tahunAjaran" label="Tahun Ajaran" error={errors.tahunAjaran}>
                        <Input id="tahunAjaran" name="tahunAjaran" placeholder="2026/2027"
                            value={form.tahunAjaran} onChange={handleChange} />
                    </Field>

                    <Field id="matakuliahId" label="Mata Kuliah" error={errors.matakuliahId}>
                        <select id="matakuliahId" name="matakuliahId" value={form.matakuliahId}
                            onChange={handleMatakuliahChange} className={selectClass}>
                            <option value="">-- Pilih mata kuliah --</option>
                            {matakuliah.map((m) => (
                                <option key={m.id} value={m.id}>{m.kode} - {m.nama}</option>
                            ))}
                        </select>
                    </Field>

                    <Field id="dosenId" label="Dosen Pengampu" error={errors.dosenId}>
                        <select id="dosenId" name="dosenId" value={form.dosenId}
                            onChange={handleChange} className={selectClass}>
                            <option value="">-- Pilih dosen --</option>
                            {dosen.map((d) => (
                                <option key={d.id} value={d.id}>{d.nama}</option>
                            ))}
                        </select>
                    </Field>

                    <Field id="periode" label="Periode" error={errors.periode}>
                        <select id="periode" name="periode" value={form.periode}
                            onChange={handleChange} className={selectClass}>
                            {PERIODE.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </Field>

                    <Field id="hari" label="Hari" error={errors.hari}>
                        <select id="hari" name="hari" value={form.hari}
                            onChange={handleChange} className={selectClass}>
                            {HARI.map((h) => <option key={h} value={h}>{h}</option>)}
                        </select>
                    </Field>

                    <Field id="jamMulai" label="Jam Mulai" error={errors.jamMulai}>
                        <Input id="jamMulai" name="jamMulai" type="time"
                            value={form.jamMulai} onChange={handleChange} />
                    </Field>

                    <Field id="jamSelesai" label="Jam Selesai" error={errors.jamSelesai}>
                        <Input id="jamSelesai" name="jamSelesai" type="time"
                            value={form.jamSelesai} onChange={handleChange} />
                    </Field>

                    <Field id="ruangan" label="Ruangan" error={errors.ruangan}>
                        <Input id="ruangan" name="ruangan" placeholder="R.301"
                            value={form.ruangan} onChange={handleChange} />
                    </Field>

                    <Field id="kapasitas" label="Kapasitas" error={errors.kapasitas}>
                        <Input id="kapasitas" name="kapasitas" type="number" min="1"
                            value={form.kapasitas} onChange={handleChange} />
                    </Field>

                    <div className="md:col-span-2 flex justify-end space-x-2 pt-2">
                        <Button type="button" onClick={onClose}>Batal</Button>
                        <Button type="submit">{isEdit ? "Simpan" : "Tambah"}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default KelasModal;