// bentuk hasil halaman: data + total dari header json-server
export const selectPage = (res) => ({
    data: res?.data ?? [],
    total: parseInt(res?.headers?.["x-total-count"] ?? "0", 10),
});

// buang parameter kosong supaya tidak terkirim sebagai ?q=
export const cleanParams = (params) =>
    Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
    );