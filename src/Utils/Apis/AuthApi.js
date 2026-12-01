import axios from "@/Utils/AxiosInstance";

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
    const res = await axios.get("/user", {
        params: { email: data.email },
    });

    if (res.data.length > 0) {
        throw new Error("Email sudah terdaftar");
    }

    const response = await axios.post("/user", {
        name: data.name,
        email: data.email,
        password: data.password,
    });

    return response.data;
};