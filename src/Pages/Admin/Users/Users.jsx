import { useState } from "react";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmUpdate, confirmDelete } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import {
    useUsers, useUsersPage, useStoreUser, usePatchUser, useDeleteUser,
} from "@/Utils/Hooks/useUsers";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { usePagination } from "@/Utils/Hooks/usePagination";
import { ROLES } from "@/Utils/Constants/Permissions";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import TableToolbar from "@/Pages/Admin/Components/TableToolbar";
import Pagination from "@/Pages/Admin/Components/Pagination";
import UsersTable from "@/Pages/Admin/Users/UsersTable";
import UsersModal from "@/Pages/Admin/Users/UsersModal";

const SORT_OPTIONS = [
    { value: "name", label: "Nama" },
    { value: "email", label: "Email" },
    { value: "role", label: "Role" },
];

const Users = () => {
    const { user: currentUser, setUser } = useAuthStateContext();
    const can = (action) => currentUser.permission.includes(`users.${action}`);

    const pg = usePagination({
        sortBy: "name",
        limit: 5,
        searchKey: "name_like",
        filters: { role: "" },
    });

    const {
        data: result = { data: [], total: 0 },
        isLoading, isFetching, isError, refetch,
    } = useUsersPage(pg.query);

    const { data: semuaUser = [] } = useUsers();
    const { data: mahasiswa = [] } = useMahasiswa();

    const { mutateAsync: store } = useStoreUser();
    const { mutateAsync: patch } = usePatchUser();
    const { mutate: remove } = useDeleteUser();

    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);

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
        // data mahasiswa tidak boleh tertaut ke dua akun
        if (
            formData.mahasiswaId &&
            semuaUser.some((u) => u.mahasiswaId === formData.mahasiswaId && u.id !== selectedUser?.id)
        ) {
            toastError("Data mahasiswa itu sudah terhubung dengan akun lain");
            return false;
        }

        // ---------- TAMBAH USER ----------
        if (!selectedUser) {
            const isDuplicate = semuaUser.some(
                (u) => u.email.toLowerCase() === formData.email.toLowerCase()
            );
            if (isDuplicate) {
                toastError("Email sudah terdaftar!");
                return false;
            }

            try {
                await store(formData);
                return true;
            } catch (error) {
                return false; // toast error sudah ditampilkan oleh hook
            }
        }

        // ---------- UBAH ROLE, PERMISSION, DAN TAUTAN ----------
        const { permission } = formData;
        const isSelf = selectedUser.id === currentUser.id;

        // admin tidak boleh mengunci dirinya sendiri dari halaman ini
        if (isSelf && (!permission.includes("users.page") || !permission.includes("users.update"))) {
            toastError("Akses Users pada akun sendiri tidak boleh dicabut");
            return false;
        }

        confirmUpdate(async () => {
            try {
                const res = await patch({ id: selectedUser.id, data: formData });
                // akun sendiri berubah -> sinkronkan context dan localStorage
                if (isSelf) setUser({ ...currentUser, ...res.data });
            } catch (error) {
                // toast error sudah ditampilkan oleh hook
            }
        });
        return true;
    };

    const handleDelete = (id) => {
        // akun yang sedang dipakai tidak boleh dihapus
        if (id === currentUser.id) {
            toastError("Akun yang sedang dipakai tidak bisa dihapus");
            return;
        }

        confirmDelete(() => remove(id));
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

                {!can("read") ? (
                    <p className="text-center text-gray-500">Kamu tidak punya izin untuk melihat data ini.</p>
                ) : isLoading ? (
                    <p className="text-center">Memuat data...</p>
                ) : isError ? (
                    <div className="text-center space-y-2">
                        <p className="text-red-500">Gagal mengambil data user.</p>
                        <Button onClick={() => refetch()}>Coba Lagi</Button>
                    </div>
                ) : (
                    <>
                        <TableToolbar
                            search={pg.search}
                            onSearchChange={pg.setSearch}
                            searchPlaceholder="Cari nama user..."
                            sortOptions={SORT_OPTIONS}
                            sortBy={pg.sortBy}
                            onSortByChange={pg.setSortBy}
                            sortOrder={pg.sortOrder}
                            onSortOrderChange={pg.setSortOrder}
                            limit={pg.limit}
                            onLimitChange={pg.setLimit}
                        >
                            <select
                                value={pg.filters.role}
                                onChange={(e) => pg.setFilter("role", e.target.value)}
                                className="border px-3 py-1 rounded"
                            >
                                <option value="">Semua role</option>
                                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </TableToolbar>

                        <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
                            <UsersTable
                                users={result.data}
                                mahasiswa={mahasiswa}
                                currentUserId={currentUser.id}
                                openEditModal={openEditModal}
                                onDelete={handleDelete}
                                canUpdate={can("update")}
                                canDelete={can("delete")}
                            />
                        </div>

                        <Pagination
                            page={pg.page}
                            limit={pg.limit}
                            total={result.total}
                            onPageChange={pg.setPage}
                        />
                    </>
                )}
            </Card>

            <UsersModal
                isModalOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                selectedUser={selectedUser}
                mahasiswa={mahasiswa}
                users={semuaUser}
            />
        </>
    );
};

export default Users;