import axios from "@/Utils/AxiosInstance";

export const getAllUser = () => axios.get("/user");
export const getUser = (id) => axios.get(`/user/${id}`);
export const postUser = (data) => axios.post("/user", data);
export const patchUser = (id, data) => axios.patch(`/user/${id}`, data);
export const deleteUser = (id) => axios.delete(`/user/${id}`);