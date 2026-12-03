import axios from "@/Utils/AxiosInstance";

export const getAllKrs = () => axios.get("/krs");
export const storeKrs = (data) => axios.post("/krs", data);
export const deleteKrs = (id) => axios.delete(`/krs/${id}`);