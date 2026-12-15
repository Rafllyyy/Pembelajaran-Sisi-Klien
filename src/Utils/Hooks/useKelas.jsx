import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { getAllKelas, storeKelas, updateKelas, deleteKelas } from "@/Utils/Apis/KelasApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { selectPage } from "@/Utils/Helpers/PaginationHelpers";

export const useKelas = () =>
    useQuery({
        queryKey: ["kelas", "all"],
        queryFn: () => getAllKelas(),
        select: (res) => res?.data ?? [],
    });

export const useKelasPage = (query = {}) =>
    useQuery({
        queryKey: ["kelas", "page", query],
        queryFn: () => getAllKelas(query),
        select: selectPage,
        placeholderData: keepPreviousData,
    });

export const useStoreKelas = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: storeKelas,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["kelas"] });
            toastSuccess("Kelas berhasil ditambahkan!");
        },
        onError: () => toastError("Gagal menambahkan kelas."),
    });
};

export const useUpdateKelas = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => updateKelas(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["kelas"] });
            toastSuccess("Kelas berhasil diperbarui!");
        },
        onError: () => toastError("Gagal memperbarui kelas."),
    });
};

export const useDeleteKelas = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteKelas,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["kelas"] });
            toastSuccess("Kelas berhasil dihapus!");
        },
        onError: () => toastError("Gagal menghapus kelas."),
    });
};