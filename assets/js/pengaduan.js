// Auth Guard
if (authGuard("warga")) {
    const session = DB.get("sirandu_session");
    
    // Initialize Fields
    document.getElementById("aduanNama").value = session.nama;
    document.getElementById("aduanEmail").value = session.email;
    
    // Render Announcements Panel
    renderPanelNotices();
    
    // Form submission
    document.getElementById("pengaduanForm").addEventListener("submit", function(e) {
        e.preventDefault();
        
        const kategori = document.getElementById("aduanKategori").value;
        const pesan = document.getElementById("aduanPesan").value.trim();
        
        const aduanId = DB.genId("PGD");
        const todayIso = DB.todayISO();
        
        const newAduan = {
            id: aduanId,
            nama: session.nama,
            email: session.email,
            kategori: kategori,
            pesan: pesan,
            tgl: todayIso,
            status: "pending",
            userId: session.email
        };
        
        const aduanList = DB.get("sirandu_pengaduan") || [];
        aduanList.push(newAduan);
        DB.set("sirandu_pengaduan", aduanList);
        
        // Show Success toast
        showToast("Pengaduan Anda berhasil terkirim dan akan ditindaklanjuti oleh admin.", "success");
        
        // Reset Inputs
        document.getElementById("aduanKategori").value = "";
        document.getElementById("aduanPesan").value = "";
    });
}

function renderPanelNotices() {
    const announcements = DB.get("sirandu_pengumuman") || [];
    const listEl = document.getElementById("panelNotifList");
    if (!listEl) return;
    
    // Sort and get top 3 latest
    const latest = announcements
        .sort((a, b) => new Date(b.tgl) - new Date(a.tgl))
        .slice(0, 3);
        
    let html = "";
    latest.forEach(ann => {
        // Crop body length if too long
        let shortIsi = ann.isi;
        if (shortIsi.length > 100) {
            shortIsi = shortIsi.substring(0, 97) + "...";
        }
        
        html += `
            <li class="panel-notif-item">
                <div class="panel-notif-title">${ann.judul}</div>
                <div class="panel-notif-body">${shortIsi}</div>
                <div class="panel-notif-time">${DB.fmtDate(ann.tgl)}</div>
            </li>
        `;
    });
    
    if (html === "") {
        listEl.innerHTML = `<li class="text-center" style="color: var(--text-muted); padding: 16px 0;">Belum ada pengumuman desa terbaru.</li>`;
    } else {
        listEl.innerHTML = html;
    }
}
