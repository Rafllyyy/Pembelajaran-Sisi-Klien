export const ROLES = ["admin", "dosen", "mahasiswa"];

export const PERMISSION_GROUPS = [
    { key: "dashboard", label: "Dashboard", actions: ["page"] },
    { key: "mahasiswa", label: "Mahasiswa", actions: ["page", "read", "create", "update", "delete"] },
    { key: "dosen", label: "Dosen", actions: ["page", "read", "create", "update", "delete"] },
    { key: "matakuliah", label: "Mata Kuliah", actions: ["page", "read", "create", "update", "delete"] },
    { key: "users", label: "Users", actions: ["page", "read", "create", "update", "delete"] },
];

export const ACTION_LABEL = {
    page: "Menu",
    read: "Lihat",
    create: "Tambah",
    update: "Ubah",
    delete: "Hapus",
};

const all = PERMISSION_GROUPS.flatMap((g) => g.actions.map((a) => `${g.key}.${a}`));

// template permission saat role diganti (masih bisa diubah manual)
export const ROLE_PRESETS = {
    admin: all,
    dosen: [
        "dashboard.page",
        "mahasiswa.page", "mahasiswa.read",
        "matakuliah.page", "matakuliah.read",
    ],
    mahasiswa: ["dashboard.page"],
};