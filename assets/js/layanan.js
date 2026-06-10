// Auth Guard
if (authGuard("warga")) {
    const session = DB.get("sirandu_session");
    
    // Initialize Form Fields
    document.getElementById("wargaNama").value = session.nama;
    document.getElementById("wargaNik").value = session.nik;
    
    // Get user profile telp if exists in users array
    const users = DB.get("sirandu_users") || [];
    const currentUser = users.find(u => u.email === session.email);
    if (currentUser && currentUser.telp) {
        document.getElementById("wargaTelp").value = currentUser.telp;
    }
    
    // Load and render history table
    loadHistoryTable(session.email);
    
    // Form submit listener
    document.getElementById("permohonanForm").addEventListener("submit", function(e) {
        e.preventDefault();
        
        const telp = document.getElementById("wargaTelp").value.trim();
        const jenis = document.getElementById("jenisLayanan").value;
        const keterangan = document.getElementById("keteranganLayanan").value.trim();
        
        // Generate dynamic request ID
        const requestId = DB.genId("SRV");
        const todayIso = DB.todayISO();
        
        const newPermohonan = {
            id: requestId,
            nama: session.nama,
            nik: session.nik,
            telp: telp,
            jenis: jenis,
            keterangan: keterangan,
            tgl: todayIso,
            status: "pending",
            userId: session.email
        };
        
        const permohonanList = DB.get("sirandu_permohonan") || [];
        permohonanList.push(newPermohonan);
        DB.set("sirandu_permohonan", permohonanList);
        
        // Show success toast with ID
        showToast(`Pengajuan berhasil! ID Permohonan: ${requestId}`, "success");
        
        // Reset inputs
        document.getElementById("jenisLayanan").value = "";
        document.getElementById("keteranganLayanan").value = "";
        
        // Update user's profile telp in DB if it was changed
        if (currentUser && currentUser.telp !== telp) {
            currentUser.telp = telp;
            DB.set("sirandu_users", users);
        }
        
        // Refresh Table
        loadHistoryTable(session.email);
        
        // Refresh navbar notification (if dropdown logic needs it)
        renderNavbar();
    });
}

function loadHistoryTable(email) {
    const permohonanList = DB.get("sirandu_permohonan") || [];
    const tbody = document.getElementById("historyTableBody");
    if (!tbody) return;
    
    // Filter for current user and sort by newest first
    const userRequests = permohonanList
        .filter(p => p.userId === email)
        .sort((a, b) => new Date(b.tgl) - new Date(a.tgl));
        
    let html = "";
    userRequests.forEach(req => {
        let statusClass = req.status.toLowerCase(); // pending, diproses, disetujui, ditolak
        let statusLabel = req.status.toUpperCase();
        
        html += `
            <tr>
                <td style="font-family: monospace; font-weight: 700; color: var(--primary);">${req.id}</td>
                <td style="font-weight: 600;">${req.jenis}</td>
                <td>${DB.fmtDate(req.tgl)}</td>
                <td>
                    <span class="badge-status ${statusClass}">${statusLabel}</span>
                </td>
            </tr>
        `;
    });
    
    if (html === "") {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center" style="color: var(--text-muted); padding: 32px 0;">
                    Belum ada pengajuan surat keterangan.
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = html;
    }
}
