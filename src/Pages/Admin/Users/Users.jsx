import { useState, useEffect } from "react";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmUpdate, confirmDelete } from "@/Utils/Helpers/SwalHelpers";
import { getAllUser, postUser, patchUser, deleteUser } from "@/Utils/Apis/UserApi";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import UsersTable from "@/Pages/Admin/Users/UsersTable";
import UsersModal from "@/Pages/Admin/Users/UsersModal";

const Users = () => {
    const { user: currentUser, setUser } = useAuthStateContext();
    const { data: mahasiswa = [] } = useMahasiswa();
    const can = (action) => currentUser.permission.includes(`users.${action}`);

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const res = await getAllUser();
            setUsers(res.data);
        } catch (error) {
            toastError("Gagal mengambil data user");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const openAddModal = () => {
        setSelectedUser(null);
        setModalOpen(true);
    };

    const openEditModal = (u) => {
        setSelectedUser(u);
        setModalOpen(true);
    };

    // return false = gagal, supaya modal tidak menutup
    const handleSubmit = async (formData) => {
        if (
            formData.mahasiswaId &&
            users.some((u) => u.mahasiswaId === formData.mahasiswaId && u.id !== selectedUser?.id)
        ) {
            toastError("Data mahasiswa itu sudah terhubung dengan akun lain");
            return false;
        }
        if (!selectedUser) {
            const isDuplicate = users.some(
                (u) => u.email.toLowerCase() === formData.email.toLowerCase()
            );
            if (isDuplicate) {
                toastError("Email sudah terdaftar!");
                return false;
            }

            try {
                await postUser(formData);
                toastSuccess("User berhasil ditambahkan");
                fetchUsers();
                return true;
            } catch (error) {
                toastError("Gagal menambahkan user");
                return false;
            }
        }

        const { role, permission } = formData;
        const isSelf = selectedUser.id === currentUser.id;

        // admin tidak boleh mengunci dirinya sendiri dari halaman ini
        if (isSelf && (!permission.includes("users.page") || !permission.includes("users.update"))) {
            toastError("Akses Users pada akun sendiri tidak boleh dicabut");
            return false;
        }

        confirmUpdate(async () => {
            try {
                await patchUser(selectedUser.id, formData);
                toastSuccess("Role dan permission berhasil diperbarui");

                if (isSelf) setUser({ ...currentUser, ...formData });

                fetchUsers();
            } catch (error) {
                toastError("Gagal memperbarui role dan permission");
            }
        });
        return true;
    };

    const handleDelete = (id) => {
        if (id === currentUser.id) {
            toastError("Akun yang sedang dipakai tidak bisa dihapus");
            return;
        }

        confirmDelete(async () => {
            try {
                await deleteUser(id);
                toastSuccess("User berhasil dihapus");
                fetchUsers();
            } catch (error) {
                toastError("Gagal menghapus user");
            }
        });
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">Manajemen User</Heading>
                    {can("create") && (
                        <Button onClick={openAddModal}>+ Tambah User</Button>
                    )}
                </div>

                {loading ? (
                    <p className="text-center">Memuat data...</p>
                ) : (
                    <UsersTable
                        users={users}
                        mahasiswa={mahasiswa}
                        currentUserId={currentUser.id}
                        openEditModal={openEditModal}
                        onDelete={handleDelete}
                        canUpdate={can("update")}
                        canDelete={can("delete")}
                    />
                )}
            </Card>

            <UsersModal
                isModalOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                selectedUser={selectedUser}
                mahasiswa={mahasiswa}
                users={users}
            />
        </>
    );
};

export default Users;