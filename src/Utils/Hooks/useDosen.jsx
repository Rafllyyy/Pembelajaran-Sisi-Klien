import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { getAllDosen, storeDosen, updateDosen, deleteDosen } from "@/Utils/Apis/DosenApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { selectPage } from "@/Utils/Helpers/PaginationHelpers";

export const useDosen = () =>
    useQuery({
        queryKey: ["dosen", "all"],
        queryFn: () => getAllDosen(),
        select: (res) => res?.data ?? [],
    });

export const useDosenPage = (query = {}) =>
    useQuery({
        queryKey: ["dosen", "page", query],
        queryFn: () => getAllDosen(query),
        select: selectPage,
        placeholderData: keepPreviousData,
    });

export const useStoreDosen = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: storeDosen,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["dosen"] });
            toastSuccess("Dosen berhasil ditambahkan!");
        },
        onError: () => toastError("Gagal menambahkan dosen."),
    });
};

export const useUpdateDosen = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => updateDosen(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["dosen"] });
            toastSuccess("Dosen berhasil diperbarui!");
        },
        onError: () => toastError("Gagal memperbarui dosen."),
    });
};

export const useDeleteDosen = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteDosen,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["dosen"] });
            toastSuccess("Dosen berhasil dihapus!");
        },
        onError: () => toastError("Gagal menghapus dosen."),
    });
};