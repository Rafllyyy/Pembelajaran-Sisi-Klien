import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllKrs, storeKrs, deleteKrs } from "@/Utils/Apis/KrsApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

export const useKrs = () =>
    useQuery({
        queryKey: ["krs"],
        queryFn: getAllKrs,
        select: (res) => res?.data ?? [],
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