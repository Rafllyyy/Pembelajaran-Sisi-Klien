import axios from "@/Utils/AxiosInstance";
import { ROLE_PRESETS } from "@/Utils/Constants/Permissions";

// Login
export const login = async (email, password) => {
    const res = await axios.get("/user", {
        params: { email },
    });

    const user = res.data[0];

    if (!user) throw new Error("Email tidak ditemukan");
    if (user.password !== password) {
        throw new Error("Password salah");
    }

    return user;
};

// Registrasi
export const register = async (data) => {
    const cekEmail = await axios.get("/user", {
        params: { email: data.email },
    });
    if (cekEmail.data.length > 0) {
        throw new Error("Email sudah terdaftar");
    }

    const resMahasiswa = await axios.get("/mahasiswa", {
        params: { nim: data.nim },
    });
    const mahasiswa = resMahasiswa.data[0];
    if (!mahasiswa) {
        throw new Error("NIM tidak ditemukan di data mahasiswa");
    }

    const cekTautan = await axios.get("/user", {
        params: { mahasiswaId: mahasiswa.id },
    });
    if (cekTautan.data.length > 0) {
        throw new Error("NIM sudah terhubung dengan akun lain");
    }

    const response = await axios.post("/user", {
        name: data.name,
        email: data.email,
        password: data.password,
        role: "mahasiswa",
        mahasiswaId: mahasiswa.id,
        permission: ROLE_PRESETS.mahasiswa,
    });

    return response.data;
};