import Button from "@/Pages/Admin/Components/Button";

const MatakuliahTable = ({ matakuliah = [], dosen = [], openEditModal, onDelete, canUpdate, canDelete }) => {
    const showAction = canUpdate || canDelete;
    const namaDosen = (id) => dosen.find((d) => d.id === id)?.nama ?? "-";

    return (
        <table className="w-full text-sm text-gray-700">
            <thead className="bg-blue-600 text-white">
                <tr>
                    <th className="py-2 px-4 text-left">Kode</th>
                    <th className="py-2 px-4 text-left">Mata Kuliah</th>
                    <th className="py-2 px-4 text-center">SKS</th>
                    <th className="py-2 px-4 text-center">Semester</th>
                    <th className="py-2 px-4 text-left">Dosen Pengampu</th>
                    {showAction && (
                        <th className="py-2 px-4 text-center">Aksi</th>
                    )}
                </tr>
            </thead>
            <tbody>
                {matakuliah.length === 0 && (
                    <tr>
                        <td colSpan={6} className="py-4 text-center text-gray-500">
                            Data mata kuliah tidak ditemukan
                        </td>
                    </tr>
                )}
                {matakuliah.map((mk, index) => (
                    <tr key={mk.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
                        <td className="py-2 px-4">{mk.kode}</td>
                        <td className="py-2 px-4">{mk.nama}</td>
                        <td className="py-2 px-4 text-center">{mk.sks}</td>
                        <td className="py-2 px-4 text-center">{mk.semester}</td>
                        <td className="py-2 px-4">{namaDosen(mk.dosenId)}</td>
                        {showAction && (
                            <td className="py-2 px-4 text-center space-x-2">
                                {canUpdate && (
                                    <Button size="sm" variant="warning" onClick={() => openEditModal(mk)}>
                                        Edit
                                    </Button>
                                )}
                                {canDelete && (
                                    <Button size="sm" variant="danger" onClick={() => onDelete(mk.id)}>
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

export default MatakuliahTable;