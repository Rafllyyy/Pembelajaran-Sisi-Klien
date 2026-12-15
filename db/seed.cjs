const fs = require("fs");
const path = require("path");

// ====== sesuaikan kalau nama file di folder db berbeda ======
const DB_DIR = __dirname;
const FILES = {
    mahasiswa: "mahasiswa",
    dosen: "dosen",
    matakuliah: "matakuliah",
    kelas: "kelas",
    krs: "krs",
    user: "user",
};

const filePath = (key) => path.join(DB_DIR, `${FILES[key]}.json`);
const read = (key) =>
    fs.existsSync(filePath(key)) ? JSON.parse(fs.readFileSync(filePath(key), "utf8")) : null;
const write = (key, data) =>
    fs.writeFileSync(filePath(key), JSON.stringify(data, null, 2) + "\n");
const nextId = (list) => list.reduce((max, x) => Math.max(max, Number(x.id) || 0), 0) + 1;

// pseudo-random deterministik: hasilnya selalu sama setiap dijalankan
let seed = 20261215;
const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
};
const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

const mahasiswa = read("mahasiswa");
const dosen = read("dosen");
const matakuliah = read("matakuliah");
if (!mahasiswa || !dosen || !matakuliah) {
    console.error("File mahasiswa/dosen/matakuliah tidak ditemukan di folder db. Sesuaikan FILES di atas.");
    process.exit(1);
}
const kelas = read("kelas") ?? [];
const krs = read("krs") ?? [];
const users = read("user") ?? [];

// ---------- MAHASISWA (target 30, 3 tidak aktif) ----------
const NAMA_MHS = [
    "Rizky Pratama", "Dewi Lestari", "Andi Wijaya", "Putri Maharani", "Fajar Nugroho",
    "Nur Aisyah", "Bagas Saputra", "Citra Ayu Anjani", "Dimas Prakoso", "Eka Wulandari",
    "Farhan Hidayat", "Galuh Permata", "Hendra Kurniawan", "Intan Permatasari", "Joko Santoso",
    "Kartika Sari", "Lutfi Ramadhan", "Maya Anggraini", "Naufal Akbar", "Okta Maulana",
    "Prasetyo Adi", "Qori Amalia", "Rina Marlina", "Satria Wibowo", "Tika Handayani",
    "Umar Faruq", "Vina Oktaviani",
];
NAMA_MHS.forEach((nama, i) => {
    const nim = String(20211004 + i);
    if (mahasiswa.some((m) => m.nim === nim)) return;
    mahasiswa.push({ id: nextId(mahasiswa), nim, nama, status: i % 9 !== 8 });
});

// ---------- DOSEN (field lain mengikuti data yang sudah ada) ----------
const NAMA_DOSEN = [
    "Dr. Agus Setiawan, M.Kom", "Prof. Budi Hartono, Ph.D", "Siti Rahmawati, M.T.",
    "Ir. Chandra Wijaya, M.Sc", "Dian Purnamasari, M.Cs", "Eko Prasetyo, M.Kom",
    "Fitri Handayani, M.Kom", "Gunawan Santoso, Ph.D", "Hesti Wulandari, M.T.",
    "Indra Kusuma, M.Kom", "Joko Susilo, M.Cs", "Lina Marlina, M.Kom",
];
const dosenTemplate = dosen[0] ?? {};
NAMA_DOSEN.forEach((nama, i) => {
    const nidn = "06" + String(11050001 + i);
    if (dosen.some((d) => d.nidn === nidn)) return;
    dosen.push({ ...dosenTemplate, id: nextId(dosen), nidn, nama });
});
const dosenIds = dosen.map((d) => d.id);

// ---------- MATA KULIAH ----------
const NAMA_MK = [
    "Algoritma dan Pemrograman", "Struktur Data", "Basis Data", "Jaringan Komputer",
    "Pemrograman Web", "Sistem Operasi", "Rekayasa Perangkat Lunak", "Kecerdasan Buatan",
    "Interaksi Manusia dan Komputer", "Keamanan Informasi", "Pemrograman Mobile", "Data Mining",
];
const SKS = [2, 3, 3, 4];
const mkTemplate = matakuliah[0] ?? {};
NAMA_MK.forEach((nama, i) => {
    const kode = `A11.${5101 + i}`;
    if (matakuliah.some((m) => m.kode === kode)) return;
    const row = {
        ...mkTemplate,
        id: nextId(matakuliah),
        kode,
        nama,
        sks: SKS[i % SKS.length],
        dosenId: dosenIds[i % dosenIds.length],
    };
    if ("semester" in mkTemplate) row.semester = (i % 8) + 1;
    matakuliah.push(row);
});
const mkIds = matakuliah.map((m) => m.id);

// ---------- KELAS: tiap kelas memakai slot hari/jam yang unik, jadi tidak ada jadwal bentrok ----------
const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
const SLOT = [["08:00", "10:30"], ["10:30", "13:00"], ["13:00", "15:30"]];
const KAPASITAS = [8, 10, 12, 15, 20];
const dipakai = new Set(kelas.map((k) => `${k.hari}|${k.jamMulai}`));
const slotKosong = HARI.flatMap((hari) =>
    SLOT.map(([jamMulai, jamSelesai]) => ({ hari, jamMulai, jamSelesai }))
).filter((s) => !dipakai.has(`${s.hari}|${s.jamMulai}`));

const kelasBaru = [];
slotKosong.forEach((slot, i) => {
    const kodeKelas = `A11.${4201 + i}`;
    if (kelas.some((k) => k.kodeKelas === kodeKelas)) return;
    const row = {
        id: nextId(kelas),
        kodeKelas,
        matakuliahId: mkIds[(i + 2) % mkIds.length],
        dosenId: dosenIds[(i * 3) % dosenIds.length],
        tahunAjaran: "2026/2027",
        periode: "Ganjil",
        ...slot,
        ruangan: `R.${301 + (i % 6)}`,
        kapasitas: i === 0 ? 5 : KAPASITAS[i % KAPASITAS.length], // kelas pertama kecil, nanti dibuat penuh
    };
    kelas.push(row);
    kelasBaru.push(row);
});

// ---------- KRS ----------
const mkDariKelas = (kelasId) => kelas.find((k) => k.id === kelasId)?.matakuliahId;
const terisi = (kelasId) => krs.filter((r) => r.kelasId === kelasId).length;

const enroll = (m, k) => {
    if (!m.status) return false;
    if (krs.some((r) => r.mahasiswaId === m.id && r.kelasId === k.id)) return false;
    if (terisi(k.id) >= k.kapasitas) return false;
    const mkDiambil = krs.filter((r) => r.mahasiswaId === m.id).map((r) => mkDariKelas(r.kelasId));
    if (mkDiambil.includes(k.matakuliahId)) return false;
    krs.push({ id: nextId(krs), mahasiswaId: m.id, kelasId: k.id });
    return true;
};

if (krs.length < 10) {
    const aktif = mahasiswa.filter((m) => m.status);
    if (kelasBaru[0]) aktif.slice(0, 5).forEach((m) => enroll(m, kelasBaru[0])); // satu kelas penuh untuk demo
    aktif.forEach((m) => {
        const target = 1 + Math.floor(rand() * 3);
        let ambil = 0;
        for (const k of shuffle(kelas)) {
            if (ambil >= target) break;
            if (enroll(m, k)) ambil++;
        }
    });
}

// ---------- USER: akun mahasiswa tambahan supaya halaman Users punya banyak baris ----------
const PERM_MHS = ["dashboard.page", "krs.page", "krs.read", "krs.create", "krs.delete"];
if (users.length < 8) {
    const tertaut = new Set(users.map((u) => u.mahasiswaId).filter(Boolean));
    mahasiswa
        .filter((m) => m.status && !tertaut.has(m.id))
        .slice(0, 10)
        .forEach((m) => {
            const email = `m${m.nim}@mail.com`;
            if (users.some((u) => u.email === email)) return;
            users.push({
                id: nextId(users),
                name: m.nama,
                email,
                password: "mahasiswa123",
                role: "mahasiswa",
                mahasiswaId: m.id,
                permission: PERM_MHS,
            });
        });
}

write("mahasiswa", mahasiswa);
write("dosen", dosen);
write("matakuliah", matakuliah);
write("kelas", kelas);
write("krs", krs);
write("user", users);

console.log({
    mahasiswa: mahasiswa.length,
    dosen: dosen.length,
    matakuliah: matakuliah.length,
    kelas: kelas.length,
    krs: krs.length,
    user: users.length,
});