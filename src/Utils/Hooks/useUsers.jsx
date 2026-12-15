import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { getAllUser, storeUser, patchUser, deleteUser } from "@/Utils/Apis/UserApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";
import { selectPage } from "@/Utils/Helpers/PaginationHelpers";

// Semua user: untuk cek email dobel dan tautan mahasiswa
export const useUsers = () =>
    useQuery({
        queryKey: ["user", "all"],
        queryFn: () => getAllUser(),
        select: (res) => res?.data ?? [],
    });

// Satu halaman: khusus untuk tabel
export const useUsersPage = (query = {}) =>
    useQuery({
        queryKey: ["user", "page", query],
        queryFn: () => getAllUser(query),
        select: selectPage,
        placeholderData: keepPreviousData,
    });

export const useStoreUser = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: storeUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user"] });
            toastSuccess("User berhasil ditambahkan!");
        },
        onError: () => toastError("Gagal menambahkan user."),
    });
};

export const usePatchUser = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => patchUser(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user"] });
            toastSuccess("Role dan permission berhasil diperbarui!");
        },
        onError: () => toastError("Gagal memperbarui role dan permission."),
    });
};

export const useDeleteUser = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user"] });
            toastSuccess("User berhasil dihapus!");
        },
        onError: () => toastError("Gagal menghapus user."),
    });
};