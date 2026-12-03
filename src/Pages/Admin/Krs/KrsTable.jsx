import Button from "@/Pages/Admin/Components/Button";

const KrsTable = ({
    krs = [], kelas = [], matakuliah = [], dosen = [], mahasiswa = [],
    showMahasiswa, onDelete, canDelete, deleteLabel = "Hapus",
}) => {
    const colCount = 5 + (showMahasiswa ? 2 : 0) + (canDelete ? 1 : 0);

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-gray-700">
                <thead className="bg-blue-600 text-white">
                    <tr>
                        {showMahasiswa && (
                            <>
                                <th className="py-2 px-4 text-left">NIM</th>
                                <th className="py-2 px-4 text-left">Nama</th>
                            </>
                        )}
                        <th className="py-2 px-4 text-left">Kode Kelas</th>
                        <th className="py-2 px-4 text-left">Mata Kuliah</th>
                        <th className="py-2 px-4 text-center">SKS</th>
                        <th className="py-2 px-4 text-left">Dosen</th>
                        <th className="py-2 px-4 text-left">Jadwal</th>
                        {canDelete && <th className="py-2 px-4 text-center">Aksi</th>}
                    </tr>
                </thead>
                <tbody>
                    {krs.length === 0 && (
                        <tr>
                            <td colSpan={colCount} className="py-4 text-center text-gray-500">
                                Belum ada data KRS
                            </td>
                        </tr>
                    )}
                    {krs.map((row, index) => {
                        const k = kelas.find((x) => x.id === row.kelasId);
                        const mk = matakuliah.find((m) => m.id === k?.matakuliahId);
                        const dsn = dosen.find((d) => d.id === k?.dosenId);
                        const mhs = mahasiswa.find((m) => m.id === row.mahasiswaId);

                        return (
                            <tr key={row.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
                                {showMahasiswa && (
                                    <>
                                        <td className="py-2 px-4">{mhs?.nim ?? "-"}</td>
                                        <td className="py-2 px-4">{mhs?.nama ?? "-"}</td>
                                    </>
                                )}
                                <td className="py-2 px-4 font-medium">{k?.kodeKelas ?? "-"}</td>
                                <td className="py-2 px-4">{mk ? `${mk.kode} - ${mk.nama}` : "-"}</td>
                                <td className="py-2 px-4 text-center">{mk?.sks ?? "-"}</td>
                                <td className="py-2 px-4">{dsn?.nama ?? "-"}</td>
                                <td className="py-2 px-4">
                                    {k ? `${k.hari}, ${k.jamMulai} - ${k.jamSelesai} (${k.ruangan})` : "-"}
                                </td>
                                {canDelete && (
                                    <td className="py-2 px-4 text-center">
                                        <Button size="sm" variant="danger" onClick={() => onDelete(row.id)}>
                                            {deleteLabel}
                                        </Button>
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

export default KrsTable;