// Auth Guard check
if (authGuard("admin")) {
    
    // Set current date in topbar
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById("adminTodayDate").innerText = new Date().toLocaleDateString('id-ID', options);
    
    // Initialize Dashboard data
    loadAllStats();
    renderDashboardRequests();
    
    // Tab switching bindings
    const menuItems = document.querySelectorAll(".admin-menu-item");
    menuItems.forEach(item => {
        item.addEventListener("click", function() {
            const tabName = this.getAttribute("data-tab");
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Toggle active menu link
    document.querySelectorAll(".admin-menu-item").forEach(item => {
        if (item.getAttribute("data-tab") === tabName) {
            item.classList.add("active");
        } else {
            item.classList.remove("active");
        }
    });
    
    // Toggle active content section
    document.querySelectorAll(".admin-content-section").forEach(sec => {
        if (sec.id === "section-" + tabName) {
            sec.classList.add("active");
        } else {
            sec.classList.remove("active");
        }
    });
    
    // Update topbar titles
    const titles = {
        dasbor: { title: "Dasbor Administrasi", sub: "Ringkasan aktivitas pelayanan dan data kependudukan hari ini." },
        verifikasi: { title: "Verifikasi Pelayanan", sub: "Kelola status persetujuan surat permohonan administrasi warga." },
        pengaduanadmin: { title: "Pengaduan Warga", sub: "Kelola dan tindaklanjuti laporan pengaduan yang masuk dari masyarakat." },
        pengumuman: { title: "Kelola Pengumuman", sub: "Buat, edit, dan hapus pengumuman resmi bagi warga desa." },
        datadesa: { title: "Data Kependudukan & Informasi", sub: "Kelola data demografis per RT dan infografis profil desa." },
        statistik: { title: "Statistik & Laporan", sub: "Visualisasi tren kunjungan portal dan akumulasi pengajuan surat." }
    };
    
    document.getElementById("activeTabTitle").innerText = titles[tabName].title;
    document.getElementById("activeTabSub").innerText = titles[tabName].sub;
    
    // Dynamic section loaders
    if (tabName === "dasbor") {
        loadAllStats();
        renderDashboardRequests();
    } else if (tabName === "verifikasi") {
        renderVerifyTable();
    } else if (tabName === "pengumuman") {
        renderAnnouncementsTable();
    } else if (tabName === "datadesa") {
        renderInfoDesaTable();
    } else if (tabName === "pengaduanadmin") {
        renderPengaduanAdminTable();
    } else if (tabName === "statistik") {
        renderCharts();
    }
}

function triggerQuickAction(tabName) {
    switchTab(tabName);
}

function loadAllStats() {
    const permohonan = DB.get("sirandu_permohonan") || [];
    const pengumuman = DB.get("sirandu_pengumuman") || [];
    const pengaduan = DB.get("sirandu_pengaduan") || [];
    
    const total = permohonan.length;
    const pending = permohonan.filter(p => p.status === "pending").length;
    const announcements = pengumuman.length;
    const totalPengaduan = pengaduan.length;
    
    document.getElementById("dashStatTotal").innerText = total;
    document.getElementById("dashStatPending").innerText = pending;
    document.getElementById("dashStatAnn").innerText = announcements;
    
    const statPengaduanEl = document.getElementById("dashStatPengaduan");
    if (statPengaduanEl) {
        statPengaduanEl.innerText = totalPengaduan;
    }
}

function renderDashboardRequests() {
    const permohonan = DB.get("sirandu_permohonan") || [];
    const tbody = document.getElementById("dashTableBody");
    if (!tbody) return;
    
    // Sort by pending first, then date descending
    const sorted = [...permohonan].sort((a, b) => {
        if (a.status === "pending" && b.status !== "pending") return -1;
        if (a.status !== "pending" && b.status === "pending") return 1;
        return new Date(b.tgl) - new Date(a.tgl);
    });
    
    let html = "";
    sorted.forEach((req, idx) => {
        let statusClass = req.status.toLowerCase();
        let statusLabel = req.status.toUpperCase();
        
        html += `
            <tr onclick="selectDashboardRow(this, '${req.id}')" id="dash-row-${req.id}">
                <td style="font-weight: 700; color: var(--primary);">${req.nama}</td>
                <td style="font-weight: 600;">${req.jenis}</td>
                <td>${DB.fmtDate(req.tgl)}</td>
                <td>
                    <span class="badge-status ${statusClass}">${statusLabel}</span>
                </td>
            </tr>
        `;
    });
    
    if (html === "") {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center" style="color: var(--text-muted); padding:24px 0;">Belum ada data permohonan.</td></tr>`;
        document.getElementById("verifyPanelContent").innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 40px 0;">Pilih salah satu baris permohonan di tabel untuk melakukan verifikasi status.</p>`;
    } else {
        tbody.innerHTML = html;
        
        // Auto select first row to make it interactive on load
        setTimeout(() => {
            const firstRow = tbody.querySelector("tr");
            if (firstRow) {
                firstRow.click();
            }
        }, 10);
    }
}

function selectDashboardRow(tr, id) {
    document.querySelectorAll("#dashTableBody tr").forEach(r => r.classList.remove("row-selected"));
    tr.classList.add("row-selected");
    showVerifyPanel(id);
}

function showVerifyPanel(id) {
    const permohonan = DB.get("sirandu_permohonan") || [];
    const req = permohonan.find(p => p.id === id);
    const panel = document.getElementById("verifyPanelContent");
    if (!panel || !req) return;
    
    let statusClass = req.status.toLowerCase();
    let statusLabel = req.status.toUpperCase();
    
    let actionsHtml = "";
    if (req.status === "pending" || req.status === "diproses") {
        actionsHtml = `
            <div class="verify-actions">
                <button class="btn btn-danger btn-sm" onclick="updateRequestStatus('${req.id}', 'ditolak')" style="flex:1;">Tolak</button>
                <button class="btn btn-primary btn-sm" onclick="updateRequestStatus('${req.id}', 'disetujui')" style="flex:1;">Setujui</button>
            </div>
        `;
    } else {
        actionsHtml = `
            <div style="margin-top: 20px; padding: 12px; background: var(--background); border-radius: var(--radius-md); text-align: center; font-size: 13px; font-weight: 600; color: var(--text-muted);">
                Permintaan Selesai Diproses (${statusLabel})
            </div>
        `;
    }
    
    panel.innerHTML = `
        <div style="font-family: monospace; font-size:12px; color: var(--text-muted); margin-bottom: 12px;">ID: ${req.id}</div>
        
        <div class="verify-detail-row">
            <div class="verify-detail-label">Nama Pemohon</div>
            <div class="verify-detail-value" style="font-weight: 700;">${req.nama}</div>
        </div>
        <div class="verify-detail-row">
            <div class="verify-detail-label">NIK</div>
            <div class="verify-detail-value">${req.nik}</div>
        </div>
        <div class="verify-detail-row">
            <div class="verify-detail-label">Nomor Telepon</div>
            <div class="verify-detail-value">${req.telp}</div>
        </div>
        <div class="verify-detail-row">
            <div class="verify-detail-label">Jenis Layanan</div>
            <div class="verify-detail-value" style="font-weight: 600; color: var(--primary);">${req.jenis}</div>
        </div>
        <div class="verify-detail-row">
            <div class="verify-detail-label">Tanggal Diajukan</div>
            <div class="verify-detail-value">${DB.fmtDate(req.tgl)}</div>
        </div>
        <div class="verify-detail-row">
            <div class="verify-detail-label">Status Permohonan</div>
            <div class="verify-detail-value">
                <span class="badge-status ${statusClass}">${statusLabel}</span>
            </div>
        </div>
        <div class="verify-detail-row" style="margin-bottom: 0;">
            <div class="verify-detail-label">Keterangan Tambahan</div>
            <div class="verify-detail-value" style="background: var(--background); padding: 12px; border-radius: var(--radius-md); font-size:13px; border:1px solid var(--border-color);">${req.keterangan}</div>
        </div>
        
        ${actionsHtml}
    `;
}

function updateRequestStatus(id, newStatus) {
    const permohonan = DB.get("sirandu_permohonan") || [];
    const index = permohonan.findIndex(p => p.id === id);
    if (index === -1) return;
    
    permohonan[index].status = newStatus;
    DB.set("sirandu_permohonan", permohonan);
    
    showToast(`Status permohonan ${id} diperbarui menjadi ${newStatus.toUpperCase()}`, "success");
    
    // Refresh components
    loadAllStats();
    
    // If active section is 'dasbor'
    if (document.getElementById("section-dasbor").classList.contains("active")) {
        renderDashboardRequests();
    } else if (document.getElementById("section-verifikasi").classList.contains("active")) {
        renderVerifyTable();
    }
}
// SECTION 2: VERIFIKASI LAYANAN
function renderVerifyTable() {
    filterVerifyTable(); // Delegates to filtering function on load
}

function filterVerifyTable() {
    const permohonan = DB.get("sirandu_permohonan") || [];
    const searchQuery = document.getElementById("verifySearch").value.toLowerCase();
    const filterStatus = document.getElementById("verifyFilterStatus").value;
    const tbody = document.getElementById("verifyTableBody");
    if (!tbody) return;
    
    let filtered = permohonan;
    
    // Status Filter
    if (filterStatus !== "semua") {
        filtered = filtered.filter(p => p.status === filterStatus);
    }
    
    // Text search filter (Nama or NIK)
    if (searchQuery !== "") {
        filtered = filtered.filter(p => 
            p.nama.toLowerCase().includes(searchQuery) || 
            p.nik.includes(searchQuery) ||
            p.id.toLowerCase().includes(searchQuery)
        );
    }
    
    // Sort by newest first
    filtered.sort((a, b) => new Date(b.tgl) - new Date(a.tgl));
    
    let html = "";
    filtered.forEach(req => {
        let statusClass = req.status.toLowerCase();
        let statusLabel = req.status.toUpperCase();
        
        let actionButtons = "";
        if (req.status === "pending" || req.status === "diproses") {
            actionButtons = `
                <div style="display:flex; gap:6px;">
                    <button class="btn btn-primary btn-sm" onclick="updateRequestStatus('${req.id}', 'disetujui')">Setujui</button>
                    <button class="btn btn-danger btn-sm" onclick="updateRequestStatus('${req.id}', 'ditolak')">Tolak</button>
                </div>
            `;
        } else {
            actionButtons = `<span style="color:var(--text-muted); font-size:12px;">Selesai diproses</span>`;
        }
        
        html += `
            <tr>
                <td style="font-family: monospace; font-weight: 700; color: var(--primary);">${req.id}</td>
                <td style="font-weight: 600;">${req.nama}</td>
                <td>${req.nik}</td>
                <td>${req.jenis}</td>
                <td>${DB.fmtDate(req.tgl)}</td>
                <td>
                    <span class="badge-status ${statusClass}">${statusLabel}</span>
                </td>
                <td>${actionButtons}</td>
            </tr>
        `;
    });
    
    if (html === "") {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="color: var(--text-muted); padding:32px 0;">Tidak ditemukan data permohonan yang sesuai.</td></tr>`;
    } else {
        tbody.innerHTML = html;
    }
}

// SECTION 3: PENGUMUMAN CRUD
function renderAnnouncementsTable() {
    const announcements = DB.get("sirandu_pengumuman") || [];
    const tbody = document.getElementById("announcementsTableBody");
    if (!tbody) return;
    
    // Sort by newest first
    const sorted = [...announcements].sort((a, b) => new Date(b.tgl) - new Date(a.tgl));
    
    let html = "";
    sorted.forEach(ann => {
        const catClass = ann.kategori.toLowerCase();
        html += `
            <tr>
                <td>${DB.fmtDate(ann.tgl)}</td>
                <td>
                    <span class="badge-cat ${catClass}">${ann.kategori}</span>
                </td>
                <td style="font-weight:600; color: var(--primary);">${ann.judul}</td>
                <td>
                    <div style="display:flex; gap:10px;">
                        <button class="action-icon-btn" onclick="editAnnouncement('${ann.id}')" title="Edit">✏️</button>
                        <button class="action-icon-btn" onclick="confirmDeleteAnnouncement('${ann.id}')" title="Hapus">🗑️</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    if (html === "") {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center" style="color: var(--text-muted); padding: 32px 0;">Belum ada pengumuman desa.</td></tr>`;
    } else {
        tbody.innerHTML = html;
    }
}

function openAnnouncementModal() {
    document.getElementById("annModalTitle").innerText = "Tambah Pengumuman";
    document.getElementById("annId").value = "";
    document.getElementById("annJudul").value = "";
    document.getElementById("annKategori").value = "";
    document.getElementById("annIsi").value = "";
    document.getElementById("announcementModal").classList.add("show");
}

function closeAnnouncementModal() {
    document.getElementById("announcementModal").classList.remove("show");
}

function editAnnouncement(id) {
    const announcements = DB.get("sirandu_pengumuman") || [];
    const ann = announcements.find(a => a.id === id);
    if (!ann) return;
    
    document.getElementById("annModalTitle").innerText = "Edit Pengumuman";
    document.getElementById("annId").value = ann.id;
    document.getElementById("annJudul").value = ann.judul;
    document.getElementById("annKategori").value = ann.kategori;
    document.getElementById("annIsi").value = ann.isi;
    
    document.getElementById("announcementModal").classList.add("show");
}

function saveAnnouncement(e) {
    e.preventDefault();
    
    const id = document.getElementById("annId").value;
    const judul = document.getElementById("annJudul").value.trim();
    const kategori = document.getElementById("annKategori").value;
    const isi = document.getElementById("annIsi").value.trim();
    
    const announcements = DB.get("sirandu_pengumuman") || [];
    
    if (id === "") {
        // Create new
        const newAnn = {
            id: DB.genId("ANN"),
            judul: judul,
            kategori: kategori,
            isi: isi,
            tgl: DB.todayISO()
        };
        announcements.push(newAnn);
        showToast("Pengumuman baru berhasil ditambahkan", "success");
    } else {
        // Edit existing
        const index = announcements.findIndex(a => a.id === id);
        if (index !== -1) {
            announcements[index].judul = judul;
            announcements[index].kategori = kategori;
            announcements[index].isi = isi;
            // Keep original date
            showToast("Pengumuman berhasil diperbarui", "success");
        }
    }
    
    DB.set("sirandu_pengumuman", announcements);
    closeAnnouncementModal();
    renderAnnouncementsTable();
}

function confirmDeleteAnnouncement(id) {
    showModal(
        "Hapus Pengumuman",
        "Apakah Anda yakin ingin menghapus pengumuman ini secara permanen dari mading desa?",
        function() {
            const announcements = DB.get("sirandu_pengumuman") || [];
            const filtered = announcements.filter(a => a.id !== id);
            DB.set("sirandu_pengumuman", filtered);
            showToast("Pengumuman berhasil dihapus.", "success");
            renderAnnouncementsTable();
        }
    );
}

// SECTION 4: DATA DESA - GALERI INFO CRUD
function renderInfoDesaTable() {
    const infoList = DB.get("sirandu_info_desa") || [];
    const tbody = document.getElementById("infoDesaTableBody");
    if (!tbody) return;
    
    let html = "";
    infoList.forEach(info => {
        let label = "Hijau";
        if (info.warna === "biru") label = "Biru";
        if (info.warna === "kuning") label = "Kuning";
        const imageUrl = info.image ? (info.image.startsWith("assets/") ? info.image : `assets/img/${info.image}`) : null;
        
        html += `
            <tr>
                <td style="font-weight:600;">${info.judul}</td>
                <td style="width: 96px;">
                    ${imageUrl ? `<img src="${imageUrl}" alt="${info.judul}" style="width:72px; height:48px; object-fit:cover; border-radius:8px; border:1px solid var(--border-color);">` : '<span style="color:var(--text-muted); font-size:12px;">Tidak ada</span>'}
                </td>
                <td>
                    <span class="badge-status ${info.warna === 'kuning' ? 'pending' : (info.warna === 'biru' ? 'diproses' : 'disetujui')}">${label}</span>
                </td>
                <td>
                    <button class="action-icon-btn" onclick="confirmDeleteInfoDesa('${info.id}')" title="Hapus">🗑️</button>
                </td>
            </tr>
        `;
    });
    
    if (html === "") {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center" style="color: var(--text-muted); padding:24px 0;">Belum ada informasi profil desa.</td></tr>`;
    } else {
        tbody.innerHTML = html;
    }
}

function openInfoDesaModal() {
    document.getElementById("infoJudul").value = "";
    document.getElementById("infoWarna").value = "hijau";
    document.getElementById("infoGambar").value = "";
    document.getElementById("infoDeskripsi").value = "";
    document.getElementById("infoDesaModal").classList.add("show");
}

function closeInfoDesaModal() {
    document.getElementById("infoDesaModal").classList.remove("show");
}

function saveInfoDesa(e) {
    e.preventDefault();
    
    const judul = document.getElementById("infoJudul").value.trim();
    const warna = document.getElementById("infoWarna").value;
    const deskripsi = document.getElementById("infoDeskripsi").value.trim();
    const gambar = document.getElementById("infoGambar").value.trim();
    
    const infoList = DB.get("sirandu_info_desa") || [];
    
    let imagePath = "";
    if (gambar !== "") {
        imagePath = gambar.startsWith("assets/") ? gambar : `assets/img/${gambar}`;
    }
    
    const newInfo = {
        id: DB.genId("INF"),
        judul: judul,
        warna: warna,
        deskripsi: deskripsi,
        image: imagePath,
        tgl: DB.todayISO()
    };
    
    infoList.push(newInfo);
    DB.set("sirandu_info_desa", infoList);
    
    showToast("Galeri Informasi Desa berhasil ditambahkan.", "success");
    closeInfoDesaModal();
    renderInfoDesaTable();
}

function confirmDeleteInfoDesa(id) {
    showModal(
        "Hapus Informasi",
        "Apakah Anda yakin ingin menghapus kartu informasi ini dari galeri publik?",
        function() {
            const infoList = DB.get("sirandu_info_desa") || [];
            const filtered = infoList.filter(i => i.id !== id);
            DB.set("sirandu_info_desa", filtered);
            showToast("Informasi berhasil dihapus.", "success");
            renderInfoDesaTable();
        }
    );
}

// SECTION 5: STATISTIK CHARTS
let visitorChartInstance = null;
let servicesChartInstance = null;

function renderCharts() {
    // 1. Visitor Line Chart (Static simulation)
    const visitorCtx = document.getElementById("visitorChart");
    if (visitorCtx) {
        const ctx = visitorCtx.getContext("2d");
        if (visitorChartInstance) visitorChartInstance.destroy();
        
        visitorChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Januari', 'Februari', 'Maret', 'April', 'Mei'],
                datasets: [{
                    label: 'Pengunjung Website',
                    data: [420, 680, 890, 1120, 1284],
                    borderColor: '#2F6B3F',
                    backgroundColor: 'rgba(47, 107, 63, 0.05)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
    
    // 2. Services Bar Chart (Dynamic calculation from sirandu_permohonan)
    const servicesCtx = document.getElementById("servicesChart");
    if (servicesCtx) {
        const ctx = servicesCtx.getContext("2d");
        if (servicesChartInstance) servicesChartInstance.destroy();
        
        const permohonan = DB.get("sirandu_permohonan") || [];
        
        // Count frequencies of types
        const types = [
            "Surat Pengajuan UMKM",
            "Surat Keterangan Penghasilan",
            "Surat Keterangan Usaha",
            "Surat Keterangan Umum",
            "Surat Keterangan Pindah",
            "Surat Keterangan Tidak Mampu",
            "Surat Keterangan Kematian"
        ];
        
        const labels = ["UMKM", "Gaji", "SKU", "Umum", "Pindah", "SKTM", "Wafat"];
        const data = types.map(type => permohonan.filter(p => p.jenis === type).length);
        
        servicesChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Jumlah Pengajuan',
                    data: data,
                    backgroundColor: 'rgba(76, 175, 80, 0.85)',
                    hoverBackgroundColor: 'rgba(47, 107, 63, 0.9)',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    }
}




// SECTION 6: PENGADUAN WARGA ADMIN
function renderPengaduanAdminTable() {
    filterPengaduanTable();
}

function filterPengaduanTable() {
    const pengaduan = DB.get("sirandu_pengaduan") || [];
    const searchQuery = document.getElementById("pengaduanSearch") ? document.getElementById("pengaduanSearch").value.toLowerCase() : "";
    const filterStatus = document.getElementById("pengaduanFilterStatus") ? document.getElementById("pengaduanFilterStatus").value : "semua";
    const tbody = document.getElementById("pengaduanAdminTableBody");
    if (!tbody) return;
    
    let filtered = pengaduan;
    
    // Status Filter
    if (filterStatus !== "semua") {
        filtered = filtered.filter(p => p.status === filterStatus);
    }
    
    // Text search filter (Nama or Kategori or ID or Pesan)
    if (searchQuery !== "") {
        filtered = filtered.filter(p => 
            p.nama.toLowerCase().includes(searchQuery) || 
            p.kategori.toLowerCase().includes(searchQuery) ||
            p.id.toLowerCase().includes(searchQuery) ||
            p.pesan.toLowerCase().includes(searchQuery)
        );
    }
    
    // Sort by newest first
    filtered.sort((a, b) => new Date(b.tgl) - new Date(a.tgl));
    
    let html = "";
    filtered.forEach(req => {
        let statusClass = req.status.toLowerCase();
        let statusLabel = req.status.toUpperCase();
        
        // Handle 'proses' vs 'diproses' classes
        if (statusClass === "proses") {
            statusClass = "diproses";
        }
        
        let actionButtons = "";
        if (req.status === "pending") {
            actionButtons = `
                <div style="display:flex; gap:6px;">
                    <button class="btn btn-primary btn-sm" onclick="updatePengaduanStatus('${req.id}', 'diproses')">Proses</button>
                    <button class="btn btn-danger btn-sm" onclick="updatePengaduanStatus('${req.id}', 'ditolak')">Tolak</button>
                </div>
            `;
        } else if (req.status === "diproses" || req.status === "proses") {
            actionButtons = `
                <div style="display:flex; gap:6px;">
                    <button class="btn btn-success btn-sm" onclick="updatePengaduanStatus('${req.id}', 'selesai')">Selesai</button>
                </div>
            `;
        } else {
            actionButtons = `<span style="color:var(--text-muted); font-size:12px;">Selesai ditindaklanjuti</span>`;
        }
        
        html += `
            <tr>
                <td style="font-family: monospace; font-weight: 700; color: var(--primary);">${req.id}</td>
                <td style="font-weight: 600;">${req.nama}</td>
                <td>${req.email}</td>
                <td><span class="badge-cat ${req.kategori.toLowerCase().replace(/\s+/g, '-')}">${req.kategori}</span></td>
                <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${req.pesan}">${req.pesan}</td>
                <td>${DB.fmtDate(req.tgl)}</td>
                <td>
                    <span class="badge-status ${statusClass}">${statusLabel}</span>
                </td>
                <td>${actionButtons}</td>
            </tr>
        `;
    });
    
    if (html === "") {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center" style="color: var(--text-muted); padding:32px 0;">Tidak ditemukan data pengaduan yang sesuai.</td></tr>`;
    } else {
        tbody.innerHTML = html;
    }
}

function updatePengaduanStatus(id, newStatus) {
    const pengaduan = DB.get("sirandu_pengaduan") || [];
    const index = pengaduan.findIndex(p => p.id === id);
    if (index === -1) return;
    
    pengaduan[index].status = newStatus;
    DB.set("sirandu_pengaduan", pengaduan);
    
    showToast(`Status pengaduan ${id} diperbarui menjadi ${newStatus.toUpperCase()}`, "success");
    
    // Refresh stats
    loadAllStats();
    
    // Re-render table if on pengaduan tab
    if (document.getElementById("section-pengaduanadmin").classList.contains("active")) {
        renderPengaduanAdminTable();
    }
}