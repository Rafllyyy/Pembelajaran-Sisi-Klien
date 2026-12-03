import { useState } from "react";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { confirmDelete } from "@/Utils/Helpers/SwalHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import { useKrs, useStoreKrs, useDeleteKrs } from "@/Utils/Hooks/useKrs";
import { useKelas } from "@/Utils/Hooks/useKelas";
import { useMatakuliah } from "@/Utils/Hooks/useMatakuliah";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";

import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import Button from "@/Pages/Admin/Components/Button";
import KrsTable from "@/Pages/Admin/Krs/KrsTable";
import KrsModal from "@/Pages/Admin/Krs/KrsModal";

const overlap = (a, b) => a.jamMulai < b.jamSelesai && b.jamMulai < a.jamSelesai;

const Krs = () => {
    const { user } = useAuthStateContext();
    const can = (action) => user.permission.includes(`krs.${action}`);
    const isMahasiswa = user.role === "mahasiswa";

    const { data: krs = [], isLoading: loadingKrs, isError, refetch } = useKrs();
    const { data: kelas = [], isLoading: loadingKelas } = useKelas();
    const { data: matakuliah = [], isLoading: loadingMk } = useMatakuliah();
    const { data: dosen = [], isLoading: loadingDosen } = useDosen();
    const { data: mahasiswa = [], isLoading: loadingMhs } = useMahasiswa();

    const { mutateAsync: store } = useStoreKrs();
    const { mutate: remove } = useDeleteKrs();

    const isLoading = loadingKrs || loadingKelas || loadingMk || loadingDosen || loadingMhs;

    const [isModalOpen, setModalOpen] = useState(false);

    if (isMahasiswa && !user.mahasiswaId) {
        return (
            <Card>
                <Heading as="h2" className="mb-2 text-left">KRS Saya</Heading>
                <p className="text-gray-500">
                    Akunmu belum terhubung ke data mahasiswa. Hubungi admin untuk menautkannya.
                </p>
            </Card>
        );
    }

    const visibleKrs = isMahasiswa ? krs.filter((k) => k.mahasiswaId === user.mahasiswaId) : krs;

    const terisiMap = krs.reduce((acc, k) => {
        acc[k.kelasId] = (acc[k.kelasId] ?? 0) + 1;
        return acc;
    }, {});

    const findKelas = (id) => kelas.find((k) => k.id === id);

    const totalSks = visibleKrs.reduce((sum, row) => {
        const mk = matakuliah.find((m) => m.id === findKelas(row.kelasId)?.matakuliahId);
        return sum + (Number(mk?.sks) || 0);
    }, 0);

    const kelasOptions = kelas.map((k) => {
        const mk = matakuliah.find((m) => m.id === k.matakuliahId);
        const sisa = k.kapasitas - (terisiMap[k.id] ?? 0);
        return {
            id: k.id,
            label: `${k.kodeKelas} · ${mk?.nama ?? "-"} · ${k.hari} ${k.jamMulai}-${k.jamSelesai} · ${sisa > 0 ? `sisa ${sisa}` : "penuh"}`,
            disabled: sisa <= 0,
        };
    });

    const mahasiswaOptions = mahasiswa
        .filter((m) => m.status)
        .map((m) => ({ id: m.id, label: `${m.nim} - ${m.nama}` }));

    const handleSubmit = async (formData) => {
        if (isLoading) {
            toastError("Data belum siap, coba lagi sebentar");
            return false;
        }

        const mahasiswaId = isMahasiswa ? user.mahasiswaId : formData.mahasiswaId;
        const kelasBaru = findKelas(formData.kelasId);
        const mhs = mahasiswa.find((m) => m.id === mahasiswaId);

        if (!mhs || !kelasBaru) {
            toastError("Data mahasiswa atau kelas tidak ditemukan");
            return false;
        }
        if (!mhs.status) {
            toastError("Mahasiswa tidak aktif, tidak bisa mengambil kelas");
            return false;
        }
        const kelasDiambil = krs
            .filter((k) => k.mahasiswaId === mahasiswaId)
            .map((k) => findKelas(k.kelasId))
            .filter(Boolean);
        if (kelasDiambil.some((k) => k.id === kelasBaru.id)) {
            toastError("Kelas ini sudah diambil");
            return false;
        }
        if ((terisiMap[kelasBaru.id] ?? 0) >= kelasBaru.kapasitas) {
            toastError("Kelas sudah penuh");
            return false;
        }
        const sePeriode = kelasDiambil.filter(
            (k) => k.tahunAjaran === kelasBaru.tahunAjaran && k.periode === kelasBaru.periode
        );
        if (sePeriode.some((k) => k.matakuliahId === kelasBaru.matakuliahId)) {
            toastError("Mata kuliah ini sudah diambil di kelas lain pada periode yang sama");
            return false;
        }
        const bentrok = sePeriode.find((k) => k.hari === kelasBaru.hari && overlap(k, kelasBaru));
        if (bentrok) {
            toastError(`Jadwal bentrok dengan kelas ${bentrok.kodeKelas}`);
            return false;
        }
        try {
            await store({ mahasiswaId, kelasId: kelasBaru.id });
            return true;
        } catch (error) {
            return false;
        }
    };

    const handleDelete = (id) => {
        const row = krs.find((k) => k.id === id);

        if (isMahasiswa && row?.mahasiswaId !== user.mahasiswaId) {
            toastError("Kamu hanya bisa membatalkan KRS milikmu sendiri");
            return;
        }

        confirmDelete(() => remove(id));
    };

    return (
        <>
            <Card>
                <div className="flex justify-between items-center mb-4">
                    <Heading as="h2" className="mb-0 text-left">
                        {isMahasiswa ? "KRS Saya" : "Daftar KRS"}
                    </Heading>
                    {can("create") && (
                        <Button onClick={() => setModalOpen(true)}>
                            {isMahasiswa ? "+ Ambil Kelas" : "+ Tambah KRS"}
                        </Button>
                    )}
                </div>

                {isMahasiswa && !isLoading && !isError && (
                    <p className="mb-3 text-sm text-gray-600">
                        Total: {visibleKrs.length} kelas · {totalSks} SKS
                    </p>
                )}

                {!can("read") ? (
                    <p className="text-center text-gray-500">Kamu tidak punya izin untuk melihat data ini.</p>
                ) : isLoading ? (
                    <p className="text-center">Memuat data...</p>
                ) : isError ? (
                    <div className="text-center space-y-2">
                        <p className="text-red-500">Gagal mengambil data KRS.</p>
                        <Button onClick={() => refetch()}>Coba Lagi</Button>
                    </div>
                ) : (
                    <KrsTable
                        krs={visibleKrs}
                        kelas={kelas}
                        matakuliah={matakuliah}
                        dosen={dosen}
                        mahasiswa={mahasiswa}
                        showMahasiswa={!isMahasiswa}
                        onDelete={handleDelete}
                        canDelete={can("delete")}
                        deleteLabel={isMahasiswa ? "Batalkan" : "Hapus"}
                    />
                )}
            </Card>

            <KrsModal
                isModalOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                isMahasiswa={isMahasiswa}
                mahasiswaOptions={mahasiswaOptions}
                kelasOptions={kelasOptions}
            />
        </>
    );
};

export default Krs;