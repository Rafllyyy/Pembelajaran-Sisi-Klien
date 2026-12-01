import { useState, useEffect } from "react";
import { getAllMahasiswa } from "@/Utils/Apis/MahasiswaApi";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";

import { useParams } from "react-router-dom";

const MahasiswaDetail = () => {
    const { id } = useParams();
    const [mahasiswa, setMahasiswa] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchMahasiswa = async () => {
        try {
            const res = await getAllMahasiswa(id);
            const list = res.data?.data || res.data;
            const detail = Array.isArray(list)
                ? list.find((m) => String(m.nim) === String(id))
                : list;

            setMahasiswa(detail);
        } catch (error) {
            toastError("Gagal mengambil data mahasiswa");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMahasiswa();
    }, [id]);

    if (loading) return <p className="text-center">Memuat data...</p>;

    if (!mahasiswa) return <p className="text-center">Data tidak ditemukan</p>;

    return (
        <Card>
            <Heading as="h2" className="mb-4 text-left">Detail Mahasiswa</Heading>
            <table className="table-auto text-sm w-full">
                <tbody>
                    <tr>
                        <td className="py-2 px-4 font-medium">NIM</td>
                        <td className="py-2 px-4">{mahasiswa.nim}</td>
                    </tr>
                    <tr>
                        <td className="py-2 px-4 font-medium">Nama</td>
                        <td className="py-2 px-4">{mahasiswa.nama}</td>
                    </tr>
                    <tr>
                        <td className="py-2 px-4 font-medium">Status</td>
                        <td className="py-2 px-4">
                            {mahasiswa.status ? "Aktif" : "Tidak Aktif"}
                        </td>
                    </tr>
                </tbody>
            </table>
        </Card>
    );
};

export default MahasiswaDetail;