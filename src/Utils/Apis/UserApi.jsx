import axios from "@/Utils/AxiosInstance";

export const getAllUser = (params = {}) => axios.get("/user", { params });
export const getUser = (id) => axios.get(`/user/${id}`);
export const storeUser = (data) => axios.post("/user", data);
export const patchUser = (id, data) => axios.patch(`/user/${id}`, data);
export const deleteUser = (id) => axios.delete(`/user/${id}`);