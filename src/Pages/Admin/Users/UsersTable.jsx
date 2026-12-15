import Button from "@/Pages/Admin/Components/Button";

const roleColor = {
    admin: "bg-red-100 text-red-700",
    dosen: "bg-yellow-100 text-yellow-700",
    mahasiswa: "bg-green-100 text-green-700",
};

const UsersTable = ({
    users = [], mahasiswa = [], currentUserId,
    canUpdate, canDelete, openEditModal, onDelete,
}) => {
    const showAction = canUpdate || canDelete;

    const renderMahasiswa = (u) => {
        if (u.role !== "mahasiswa") return "-";
        const m = mahasiswa.find((x) => x.id === u.mahasiswaId);
        return m ? `${m.nim} - ${m.nama}` : <span className="text-red-500">Belum ditautkan</span>;
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-gray-700">
                <thead className="bg-blue-600 text-white">
                    <tr>
                        <th className="py-2 px-4 text-left">Nama</th>
                        <th className="py-2 px-4 text-left">Email</th>
                        <th className="py-2 px-4 text-center">Role</th>
                        <th className="py-2 px-4 text-left">Data Mahasiswa</th>
                        <th className="py-2 px-4 text-center">Jumlah Permission</th>
                        {showAction && <th className="py-2 px-4 text-center">Aksi</th>}
                    </tr>
                </thead>
                <tbody>
                    {users.length === 0 && (
                        <tr>
                            <td colSpan={showAction ? 6 : 5} className="py-4 text-center text-gray-500">
                                Data user tidak ditemukan
                            </td>
                        </tr>
                    )}
                    {users.map((u, index) => (
                        <tr key={u.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
                            <td className="py-2 px-4">{u.name}</td>
                            <td className="py-2 px-4">{u.email}</td>
                            <td className="py-2 px-4 text-center">
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${roleColor[u.role] ?? "bg-gray-200"}`}>
                                    {u.role}
                                </span>
                            </td>
                            <td className="py-2 px-4">{renderMahasiswa(u)}</td>
                            <td className="py-2 px-4 text-center">{u.permission?.length ?? 0}</td>
                            {showAction && (
                                <td className="py-2 px-4 text-center space-x-2">
                                    {canUpdate && (
                                        <Button size="sm" variant="warning" onClick={() => openEditModal(u)}>
                                            Atur Akses
                                        </Button>
                                    )}
                                    {canDelete && u.id !== currentUserId && (
                                        <Button size="sm" variant="danger" onClick={() => onDelete(u.id)}>
                                            Hapus
                                        </Button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UsersTable;