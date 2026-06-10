const DB = {
    get: function(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error("Error reading localStorage key: " + key, e);
            return null;
        }
    },
    set: function(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
            return true;
        } catch (e) {
            console.error("Error writing localStorage key: " + key, e);
            return false;
        }
    },
    remove: function(key) {
        localStorage.removeItem(key);
    },
    genId: function(prefix) {
        const d = new Date();
        const dateStr = d.getFullYear() + 
            String(d.getMonth() + 1).padStart(2, '0') + 
            String(d.getDate()).padStart(2, '0');
        const rand = String(Math.floor(1000 + Math.random() * 9000));
        return `${prefix}-${dateStr}-${rand}`;
    },
    fmtDate: function(isoStr) {
        if (!isoStr) return "-";
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return isoStr;
        const months = [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    },
    todayISO: function() {
        return new Date().toISOString();
    },
    seed: function() {
        if (localStorage.getItem("sirandu_seeded") === "true") {
            return;
        }
        
        // Seed Users
        const users = [
            {
                nama: "Budi Santoso",
                nik: "3521000000000001",
                telp: "081234567890",
                email: "budi@email.com",
                password: "budi123",
                tgl_daftar: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
            }
        ];
        this.set("sirandu_users", users);

        // Seed Info Desa
        const infoDesa = [
            {
                id: "INF-20260524-1001",
                judul: "Sentra Pertanian Padi Organik",
                deskripsi: "Desa Randusongo mengukuhkan posisinya sebagai produsen beras organik unggulan dengan luas lahan budidaya mencapai 150 hektar berstandar nasional.",
                warna: "hijau",
                image: "assets/img/tani.jpg",
                tgl: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
            },
            {
                id: "INF-20260525-1002",
                judul: "Layanan Ambulans Desa Siaga 24 Jam",
                deskripsi: "Untuk menunjang kesehatan masyarakat, Desa Randusongo menyediakan satu unit mobil ambulans gratis siap siaga 24 jam untuk keadaan darurat.",
                warna: "biru",
                image: "assets/img/puskesmas.jpg",
                tgl: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
            }
        ];
        this.set("sirandu_info_desa", infoDesa);

        // Seed Pengumuman
        const pengumuman = [
            {
                id: "ANN-20260526-2001",
                judul: "Kerja Bakti Kebersihan Irigasi Sawah Desa",
                kategori: "Kegiatan",
                isi: "Diberitahukan kepada seluruh warga Desa Randusongo, khususnya kelompok tani, diharapkan kehadirannya pada hari Minggu esok untuk kerja bakti pembersihan saluran irigasi guna mengantisipasi musim tanam.",
                tgl: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
            },
            {
                id: "ANN-20260527-2002",
                judul: "Penyaluran Bantuan Sosial Pupuk Subsidi",
                kategori: "Bantuan",
                isi: "Penyaluran bantuan sosial berupa pupuk urea subsidi untuk kelompok tani akan dibagikan di Balai Desa mulai pukul 08.00 WIB. Harap membawa fotokopi KTP dan Kartu Tani.",
                tgl: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
            },
            {
                id: "ANN-20260528-2003",
                judul: "Peringatan Dini Cuaca Ekstrem BMKG",
                kategori: "Darurat",
                isi: "Berdasarkan laporan BMKG, wilayah Ngawi berpotensi mengalami angin kencang disertai hujan lebat. Diimbau bagi para warga untuk berhati-hati saat beraktivitas di luar rumah dan merapikan pohon rimbun di dekat atap.",
                tgl: new Date().toISOString()
            }
        ];
        this.set("sirandu_pengumuman", pengumuman);

        // Seed Permohonan
        const permohonan = [
            {
                id: "SRV-20260525-3001",
                nama: "Budi Santoso",
                nik: "3521000000000001",
                telp: "081234567890",
                jenis: "Surat Keterangan Tidak Mampu",
                keterangan: "Pengajuan beasiswa kuliah anak di universitas negeri.",
                tgl: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
                status: "disetujui",
                userId: "budi@email.com"
            },
            {
                id: "SRV-20260527-3002",
                nama: "Budi Santoso",
                nik: "3521000000000001",
                telp: "081234567890",
                jenis: "Surat Keterangan Usaha",
                keterangan: "Pengajuan kredit modal usaha tani komoditas jagung hibrida.",
                tgl: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
                status: "pending",
                userId: "budi@email.com"
            },
            {
                id: "SRV-20260528-3003",
                nama: "Budi Santoso",
                nik: "3521000000000001",
                telp: "081234567890",
                jenis: "Surat Pengajuan UMKM",
                keterangan: "Pendaftaran UMKM kripik tempe desa untuk verifikasi dinas.",
                tgl: new Date().toISOString(),
                status: "diproses",
                userId: "budi@email.com"
            }
        ];
        this.set("sirandu_permohonan", permohonan);

        // Seed Pengaduan
        const pengaduan = [
            {
                id: "PGD-20260525-4001",
                nama: "Budi Santoso",
                email: "budi@email.com",
                kategori: "Keamanan",
                pesan: "Mengingat maraknya pencurian hasil tani belakangan ini, kami mengusulkan untuk mengaktifkan kembali jadwal siskamling ronda malam di pos kamling RT 02.",
                tgl: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
                status: "selesai",
                userId: "budi@email.com"
            },
            {
                id: "PGD-20260527-4002",
                nama: "Winarsih",
                email: "winarsih@email.com",
                kategori: "Infrastruktur",
                pesan: "Penerangan jalan di perempatan jalan makam desa Randusongo mati sudah 5 hari. Sangat membahayakan bagi pengendara sepeda motor malam hari.",
                tgl: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
                status: "pending",
                userId: "winarsih@email.com"
            }
        ];
        this.set("sirandu_pengaduan", pengaduan);

        localStorage.setItem("sirandu_seeded", "true");
        console.log("Database seeded successfully.");
    }
};

// Auto seed on load
DB.seed();
