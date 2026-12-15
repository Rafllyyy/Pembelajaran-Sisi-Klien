import axios from "@/Utils/AxiosInstance";

export const getAllKrs = (params = {}) => axios.get("/krs", { params });
export const storeKrs = (data) => axios.post("/krs", data);
export const deleteKrs = (id) => axios.delete(`/krs/${id}`);