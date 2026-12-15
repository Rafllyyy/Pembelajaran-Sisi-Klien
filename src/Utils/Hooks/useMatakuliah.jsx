import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
    getAllMatakuliah,
    storeMatakuliah,
    updateMatakuliah,
    deleteMatakuliah,
} from "@/Utils/Apis/MatakuliahApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { selectPage } from "@/Utils/Helpers/PaginationHelpers";

export const useMatakuliah = () =>
    useQuery({
        queryKey: ["matakuliah", "all"],
        queryFn: () => getAllMatakuliah(),
        select: (res) => res?.data ?? [],
    });

export const useMatakuliahPage = (query = {}) =>
    useQuery({
        queryKey: ["matakuliah", "page", query],
        queryFn: () => getAllMatakuliah(query),
        select: selectPage,
        placeholderData: keepPreviousData,
    });

export const useStoreMatakuliah = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: storeMatakuliah,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["matakuliah"] });
            toastSuccess("Mata kuliah berhasil ditambahkan!");
        },
        onError: () => toastError("Gagal menambahkan mata kuliah."),
    });
};

export const useUpdateMatakuliah = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => updateMatakuliah(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["matakuliah"] });
            toastSuccess("Mata kuliah berhasil diperbarui!");
        },
        onError: () => toastError("Gagal memperbarui mata kuliah."),
    });
};

export const useDeleteMatakuliah = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteMatakuliah,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["matakuliah"] });
            toastSuccess("Mata kuliah berhasil dihapus!");
        },
        onError: () => toastError("Gagal menghapus mata kuliah."),
    });
};