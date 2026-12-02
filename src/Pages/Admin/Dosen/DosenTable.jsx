import Button from "@/Pages/Admin/Components/Button";

const DosenTable = ({ dosen = [], openEditModal, onDelete, canUpdate, canDelete }) => {
    const showAction = canUpdate || canDelete;

    return (
        <table className="w-full text-sm text-gray-700">
            <thead className="bg-blue-600 text-white">
                <tr>
                    <th className="py-2 px-4 text-left">NIDN</th>
                    <th className="py-2 px-4 text-left">Nama</th>
                    <th className="py-2 px-4 text-left">Email</th>
                    <th className="py-2 px-4 text-center">Status</th>
                    {showAction && (
                        <th className="py-2 px-4 text-center">Aksi</th>
                    )}
                </tr>
            </thead>
            <tbody>
                {dosen.length === 0 && (
                    <tr>
                        <td colSpan={5} className="py-4 text-center text-gray-500">
                            Data dosen tidak ditemukan
                        </td>
                    </tr>
                )}
                {dosen.map((d, index) => (
                    <tr key={d.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
                        <td className="py-2 px-4">{d.nidn}</td>
                        <td className="py-2 px-4">{d.nama}</td>
                        <td className="py-2 px-4">{d.email}</td>
                        <td className="py-2 px-4 text-center">
                            {d.status ? "Aktif" : "Tidak Aktif"}
                        </td>
                        {showAction && (
                            <td className="py-2 px-4 text-center space-x-2">
                                {canUpdate && (
                                    <Button size="sm" variant="warning" onClick={() => openEditModal(d)}>
                                        Edit
                                    </Button>
                                )}
                                {canDelete && (
                                <Button size="sm" variant="danger" onClick={() => onDelete(d.id)}>
                                    Hapus
                                </Button>
                                )}
                            </td>
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

export default DosenTable;