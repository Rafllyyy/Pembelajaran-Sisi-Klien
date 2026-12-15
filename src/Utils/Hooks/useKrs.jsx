import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { getAllKrs, storeKrs, deleteKrs } from "@/Utils/Apis/KrsApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { selectPage } from "@/Utils/Helpers/PaginationHelpers";

export const useKrs = () =>
    useQuery({
        queryKey: ["krs", "all"],
        queryFn: () => getAllKrs(),
        select: (res) => res?.data ?? [],
    });

export const useKrsPage = (query = {}, options = {}) =>
    useQuery({
        queryKey: ["krs", "page", query],
        queryFn: () => getAllKrs(query),
        select: selectPage,
        placeholderData: keepPreviousData,
        ...options,
    });

export const useStoreKrs = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: storeKrs,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["krs"] });
            toastSuccess("Kelas berhasil diambil!");
        },
        onError: () => toastError("Gagal mengambil kelas."),
    });
};

export const useDeleteKrs = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteKrs,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["krs"] });
            toastSuccess("Kelas berhasil dibatalkan!");
        },
        onError: () => toastError("Gagal membatalkan kelas."),
    });
};