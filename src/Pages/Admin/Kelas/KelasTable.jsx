import Button from "@/Pages/Admin/Components/Button";

const KelasTable = ({
    kelas = [], matakuliah = [], dosen = [], terisiMap = {},
    openEditModal, onDelete, canUpdate, canDelete,
}) => {
    const showAction = canUpdate || canDelete;

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-gray-700">
                <thead className="bg-blue-600 text-white">
                    <tr>
                        <th className="py-2 px-4 text-left">Kode Kelas</th>
                        <th className="py-2 px-4 text-left">Mata Kuliah</th>
                        <th className="py-2 px-4 text-left">Dosen</th>
                        <th className="py-2 px-4 text-left">Periode</th>
                        <th className="py-2 px-4 text-left">Jadwal</th>
                        <th className="py-2 px-4 text-left">Ruangan</th>
                        <th className="py-2 px-4 text-center">Terisi</th>
                        {showAction && <th className="py-2 px-4 text-center">Aksi</th>}
                    </tr>
                </thead>
                <tbody>
                    {kelas.length === 0 && (
                        <tr>
                            <td colSpan={showAction ? 8 : 7} className="py-4 text-center text-gray-500">
                                Data kelas tidak ditemukan
                            </td>
                        </tr>
                    )}
                    {kelas.map((k, index) => {
                        const mk = matakuliah.find((m) => m.id === k.matakuliahId);
                        const dsn = dosen.find((d) => d.id === k.dosenId);
                        const terisi = terisiMap[k.id] ?? 0;
                        const penuh = terisi >= k.kapasitas;

                        return (
                            <tr key={k.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
                                <td className="py-2 px-4 font-medium">{k.kodeKelas}</td>
                                <td className="py-2 px-4">{mk ? `${mk.kode} - ${mk.nama}` : "-"}</td>
                                <td className="py-2 px-4">{dsn?.nama ?? "-"}</td>
                                <td className="py-2 px-4">{k.periode} {k.tahunAjaran}</td>
                                <td className="py-2 px-4">{k.hari}, {k.jamMulai} - {k.jamSelesai}</td>
                                <td className="py-2 px-4">{k.ruangan}</td>
                                <td className={`py-2 px-4 text-center font-semibold ${penuh ? "text-red-600" : ""}`}>
                                    {terisi}/{k.kapasitas}
                                </td>
                                {showAction && (
                                    <td className="py-2 px-4 text-center space-x-2">
                                        {canUpdate && (
                                            <Button size="sm" variant="warning" onClick={() => openEditModal(k)}>
                                                Edit
                                            </Button>
                                        )}
                                        {canDelete && (
                                            <Button size="sm" variant="danger" onClick={() => onDelete(k.id)}>
                                                Hapus
                                            </Button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default KelasTable;