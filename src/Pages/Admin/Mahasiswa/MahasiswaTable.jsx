import Button from "@/Pages/Admin/Components/Button";

const MahasiswaTable = ({ mahasiswa = [], openEditModal, onDelete, onDetail, canUpdate, canDelete }) => {
    const showAction = canUpdate || canDelete;

    const handleDelete = (id) => {
        onDelete(id);
    };

    return (
        <table className="w-full text-sm text-gray-700">
            <thead className="bg-blue-600 text-white">
                <tr>
                    <th className="py-2 px-4 text-left">NIM</th>
                    <th className="py-2 px-4 text-left">Nama</th>
                    <th className="py-2 px-4 text-center">Status</th>
                    {showAction && (
                        <th className="py-2 px-4 text-center">Aksi</th>
                    )}
                </tr>
            </thead>
            <tbody>
                {mahasiswa.map((mhs, index) => (
                    <tr
                        key={mhs.id}
                        className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}
                    >
                        <td className="py-2 px-4">{mhs.nim}</td>
                        <td className="py-2 px-4">{mhs.nama}</td>
                        <td className="py-2 px-4 text-center">
                            {mhs.status ? "Aktif" : "Tidak Aktif"}
                        </td>
                        {showAction && (
                            <td className="py-2 px-4 text-center space-x-2">
                                <Button
                                    onClick={() => onDetail(mhs.nim)}
                                >
                                    Detail
                                </Button>
                                {canUpdate && (
                                    <Button
                                        size="sm"
                                        variant="warning"
                                        onClick={() => openEditModal(mhs)}
                                    >
                                        Edit
                                    </Button>
                                )}
                                {canDelete && (
                                    <Button
                                        size="sm"
                                        variant="danger"
                                        onClick={() => handleDelete(mhs.id)}
                                    >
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

export default MahasiswaTable;