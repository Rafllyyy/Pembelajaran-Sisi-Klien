import { useState, useEffect } from "react";
import Label from "@/Pages/Admin/Components/Label";
import Input from "@/Pages/Admin/Components/Input";
import Button from "@/Pages/Admin/Components/Button";
import { ROLES, ROLE_PRESETS, PERMISSION_GROUPS, ACTION_LABEL } from "@/Utils/Constants/Permissions";

const emptyForm = { name: "", email: "", password: "" };

const UsersModal = ({ isModalOpen, onClose, onSubmit, selectedUser, mahasiswa = [], users = [] }) => {
    const isEdit = Boolean(selectedUser);

    const [form, setForm] = useState(emptyForm);
    const [role, setRole] = useState("mahasiswa");
    const [permission, setPermission] = useState(ROLE_PRESETS.mahasiswa);
    const [mahasiswaId, setMahasiswaId] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!isModalOpen) return;
        if (selectedUser) {
            setRole(selectedUser.role);
            setPermission(selectedUser.permission ?? []);
            setMahasiswaId(selectedUser.mahasiswaId ? String(selectedUser.mahasiswaId) : "");
        } else {
            setForm(emptyForm);
            setRole("mahasiswa");
            setPermission(ROLE_PRESETS.mahasiswa);
            setMahasiswaId("");
        }
        setErrors({});
    }, [selectedUser, isModalOpen]);

    // mahasiswa yang belum tertaut ke akun lain (akun yang sedang diedit tidak dihitung)
    const sudahDitautkan = users
        .filter((u) => u.mahasiswaId && u.id !== selectedUser?.id)
        .map((u) => u.mahasiswaId);
    const mahasiswaOptions = mahasiswa.filter((m) => !sudahDitautkan.includes(m.id));

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    // ganti role -> permission diisi ulang dari template role, lalu bisa diubah manual
    const handleRoleChange = (e) => {
        const newRole = e.target.value;
        setRole(newRole);
        setPermission(ROLE_PRESETS[newRole] ?? []);
        setErrors({ ...errors, permission: "", mahasiswaId: "" });
    };

    const togglePermission = (group, action) => {
        const perm = `${group.key}.${action}`;
        const next = new Set(permission);

        if (next.has(perm)) {
            next.delete(perm);
            if (action === "page") {
                group.actions.forEach((a) => next.delete(`${group.key}.${a}`));
            }
        } else {
            next.add(perm);
            next.add(`${group.key}.page`);
        }
        setPermission([...next]);
        setErrors({ ...errors, permission: "" });
    };

    const validate = () => {
        const err = {};
        if (!isEdit) {
            if (!form.name.trim()) err.name = "Nama wajib diisi";
            if (!form.email.trim()) err.email = "Email wajib diisi";
            else if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = "Format email tidak valid";
            if (!form.password) err.password = "Password wajib diisi";
            else if (form.password.length < 6) err.password = "Password minimal 6 karakter";
        }
        if (role === "mahasiswa" && !mahasiswaId) err.mahasiswaId = "Pilih data mahasiswa untuk akun ini";
        if (permission.length === 0) err.permission = "Pilih minimal satu permission";
        return err;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validate();
        if (Object.keys(err).length > 0) {
            setErrors(err);
            return;
        }

        // role mahasiswa -> simpan tautan; role lain -> lepas tautan lama kalau ada
        const tautan =
            role === "mahasiswa"
                ? { mahasiswaId: Number(mahasiswaId) }
                : isEdit && selectedUser.mahasiswaId
                ? { mahasiswaId: null }
                : {};

        const payload = isEdit
            ? { role, permission, ...tautan }
            : { name: form.name.trim(), email: form.email.trim(), password: form.password, role, permission, ...tautan };

        const success = await onSubmit(payload);
        if (success !== false) onClose();
    };

    if (!isModalOpen) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold">
                        {isEdit ? `Atur Akses: ${selectedUser.name}` : "Tambah User"}
                    </h2>
                    <button type="button" onClick={onClose} className="text-gray-600 hover:text-red-500 text-xl">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {!isEdit && (
                        <>
                            <div>
                                <Label htmlFor="name">Nama</Label>
                                <Input id="name" name="name" value={form.name} onChange={handleChange} />
                                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                            </div>
                            <div>
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
                                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                            </div>
                            <div>
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" name="password" type="password" value={form.password} onChange={handleChange} />
                                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                            </div>
                        </>
                    )}

                    <div>
                        <Label htmlFor="role">Role</Label>
                        <select id="role" value={role} onChange={handleRoleChange}
                            className="w-full border border-gray-300 rounded-md p-2">
                            {ROLES.map((r) => (
                                <option key={r} value={r}>{r}</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">
                            Mengganti role akan mengisi ulang permission sesuai template role tersebut.
                        </p>
                    </div>

                    {role === "mahasiswa" && (
                        <div>
                            <Label htmlFor="mahasiswaId">Data Mahasiswa</Label>
                            <select id="mahasiswaId" value={mahasiswaId}
                                onChange={(e) => {
                                    setMahasiswaId(e.target.value);
                                    setErrors({ ...errors, mahasiswaId: "" });
                                }}
                                className="w-full border border-gray-300 rounded-md p-2">
                                <option value="">-- Pilih data mahasiswa --</option>
                                {mahasiswaOptions.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.nim} - {m.nama}{m.status ? "" : " (tidak aktif)"}
                                    </option>
                                ))}
                            </select>
                            {errors.mahasiswaId && <p className="text-red-500 text-sm mt-1">{errors.mahasiswaId}</p>}
                            <p className="text-xs text-gray-500 mt-1">
                                Menentukan KRS milik siapa yang tampil saat akun ini login.
                            </p>
                        </div>
                    )}

                    <div>
                        <Label>Permission</Label>
                        <div className="border rounded-md divide-y">
                            {PERMISSION_GROUPS.map((group) => (
                                <div key={group.key} className="flex items-center p-2">
                                    <span className="w-32 font-medium text-sm">{group.label}</span>
                                    <div className="flex flex-wrap gap-4">
                                        {group.actions.map((action) => (
                                            <label key={action} className="flex items-center gap-1 text-sm">
                                                <input
                                                    type="checkbox"
                                                    checked={permission.includes(`${group.key}.${action}`)}
                                                    onChange={() => togglePermission(group, action)}
                                                />
                                                {ACTION_LABEL[action]}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {errors.permission && <p className="text-red-500 text-sm mt-1">{errors.permission}</p>}
                    </div>

                    <div className="flex justify-end space-x-2">
                        <Button type="button" onClick={onClose}>Batal</Button>
                        <Button type="submit">{isEdit ? "Simpan" : "Tambah"}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UsersModal;