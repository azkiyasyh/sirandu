document.addEventListener("DOMContentLoaded", function() {
    // Render shared components
    if (document.getElementById("navbar")) {
        renderNavbar();
    }
    if (document.getElementById("footer")) {
        renderFooter();
    }
    
    // Setup event handlers for dropdowns
    setupDropdownListeners();
});

function renderNavbar() {
    const navbarEl = document.getElementById("navbar");
    if (!navbarEl) return;
    
    navbarEl.classList.add("navbar-wrapper");
    
    const session = DB.get("sirandu_session");
    const activePage = window.location.pathname.split("/").pop() || "index.html";
    
    let actionsHtml = "";
    let navLinksHtml = `
        <li class="nav-item">
            <a class="nav-link ${activePage === "index.html" ? "active" : ""}" href="index.html">Beranda</a>
        </li>
        <li class="nav-item">
            <a class="nav-link ${activePage === "layanan.html" ? "active" : ""}" href="layanan.html">Layanan</a>
        </li>
        <li class="nav-item">
            <a class="nav-link ${activePage === "informasi.html" ? "active" : ""}" href="informasi.html">Informasi Desa</a>
        </li>
        <li class="nav-item">
            <a class="nav-link ${activePage === "pengaduan.html" ? "active" : ""}" href="pengaduan.html">Pengaduan</a>
        </li>
    `;
    
    if (session) {
        if (session.role === "admin") {
            actionsHtml = `
                <a href="dashboard.html" class="btn btn-primary btn-sm me-2">Panel Admin</a>
                <button onclick="logout()" class="btn btn-outline-secondary btn-sm">Keluar</button>
            `;
        } else {
            const notifCount = getUnreadNotificationCount(session.email);
            const badgeHtml = notifCount > 0 ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" id="notifBadge">${notifCount}</span>` : "";
            const initials = session.nama.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
            
            actionsHtml = `
                <div class="d-flex align-items-center position-relative me-3">
                    <button class="btn btn-outline-secondary btn-sm position-relative" id="bellBtn" type="button">🔔${badgeHtml}</button>
                    <div class="notif-dropdown" id="notifDropdown">
                        <div class="notif-header">Pusat Pemberitahuan</div>
                        <div class="notif-list" id="notifList"><!-- Injected by JavaScript --></div>
                    </div>
                </div>
                <div class="d-flex align-items-center user-menu">
                    <button class="btn btn-outline-secondary btn-sm rounded-circle me-2" id="userMenuBtn" type="button">${initials}</button>
                    <div class="d-none d-sm-block text-start">
                        <div class="fw-semibold">${session.nama}</div>
                        <div class="text-muted small">${session.nik || "Warga"}</div>
                    </div>
                    <div class="user-dropdown" id="userDropdown"></div>
                </div>
            `;
        }
    } else {
        actionsHtml = `<a href="login.html" class="btn btn-primary">Masuk</a>`;
    }
    
    navbarEl.innerHTML = `
        <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
            <div class="container">
                <a href="index.html" class="navbar-brand d-flex align-items-center gap-2">
                    <img src="assets/img/logosr.png" alt="Logo SiRandu" width="40" height="40" style="border-radius: var(--radius-md); object-fit: contain;">
                    <div class="d-flex flex-column">
                        <span class="h5 mb-0">SiRandu</span>
                        <small class="text-muted">Randusongo Digital</small>
                    </div>
                </a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent" aria-controls="navbarContent" aria-expanded="false" aria-label="Toggle navigation">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="navbarContent">
                    <ul class="navbar-nav ms-auto mb-2 mb-lg-0">
                        ${navLinksHtml}
                    </ul>
                    <div class="d-flex align-items-center ms-lg-4">
                        ${actionsHtml}
                    </div>
                </div>
            </div>
        </nav>
    `;
    
    if (session && session.role === "warga") {
        renderNotificationItems(session.email);
    }
}

function renderFooter() {
    const footerEl = document.getElementById("footer");
    if (!footerEl) return;
    
    footerEl.innerHTML = `
        <div class="footer-top">
            <div class="container footer-grid">
                <div class="footer-brand">
                    <h2>SiRandu</h2>
                    <p>Sistem Informasi dan Pelayanan Digital Desa Randusongo. Memberikan pelayanan administrasi desa secara cepat, akuntabel, transparan, dan dapat diakses 24 jam.</p>
                    <div class="footer-socials">
                        <a href="#" class="social-icon">🔵</a>
                        <a href="#" class="social-icon">📸</a>
                        <a href="#" class="social-icon">🟢</a>
                    </div>
                </div>
                <div class="footer-links">
                    <h3>Navigasi</h3>
                    <ul class="footer-links-list">
                        <li><a href="index.html">Beranda</a></li>
                        <li><a href="layanan.html">Pelayanan Digital</a></li>
                        <li><a href="informasi.html">Profil & Informasi</a></li>
                        <li><a href="pengaduan.html">Pusat Pengaduan</a></li>
                        <li><a href="login.html">Login Warga / Admin</a></li>
                    </ul>
                </div>
                <div class="footer-contact">
                    <h3>Kontak Desa</h3>
                    <div class="footer-contact-item">
                        <div class="footer-contact-icon">📍</div>
                        <div>Jalan Raya Randusongo, Kec. Gerih, Kab. Ngawi, Jawa Timur 63271</div>
                    </div>
                    <div class="footer-contact-item">
                        <div class="footer-contact-icon">📞</div>
                        <div>+62 812-3456-7890</div>
                    </div>
                    <div class="footer-contact-item">
                        <div class="footer-contact-icon">✉️</div>
                        <div>info@randusongo.desa.id</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="footer-bottom">
            <div class="container">
                &copy; 2026 Pemerintah Desa Randusongo. All rights reserved.
            </div>
        </div>
    `;
}
function setupDropdownListeners() {
    const bellBtn = document.getElementById("bellBtn");
    const notifDropdown = document.getElementById("notifDropdown");
    const userMenuBtn = document.getElementById("userMenuBtn");
    const userDropdown = document.getElementById("userDropdown");
    
    if (bellBtn && notifDropdown) {
        bellBtn.addEventListener("click", function(e) {
            e.stopPropagation();
            if (userDropdown) userDropdown.classList.remove("show");
            notifDropdown.classList.toggle("show");
            
            // Mark as read when opened
            if (notifDropdown.classList.contains("show")) {
                const session = DB.get("sirandu_session");
                if (session) {
                    localStorage.setItem("sirandu_last_notif_check_" + session.email, new Date().toISOString());
                    const badge = document.getElementById("notifBadge");
                    if (badge) {
                        badge.style.display = "none";
                    }
                }
            }
        });
    }
    
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener("click", function(e) {
            e.stopPropagation();
            if (notifDropdown) notifDropdown.classList.remove("show");
            userDropdown.classList.toggle("show");
        });
    }
    
    // Close on click outside
    document.addEventListener("click", function() {
        if (notifDropdown) notifDropdown.classList.remove("show");
        if (userDropdown) userDropdown.classList.remove("show");
    });
}

function getUnreadNotificationCount(email) {
    const permohonan = DB.get("sirandu_permohonan") || [];
    const lastCheckStr = localStorage.getItem("sirandu_last_notif_check_" + email);
    if (!lastCheckStr) {
        // First time logging in, count all status changes
        return permohonan.filter(p => p.userId === email && p.status !== "pending").length;
    }
    const lastCheck = new Date(lastCheckStr).getTime();
    
    // Count permohonan with status updated since last check
    return permohonan.filter(p => {
        if (p.userId !== email) return false;
        if (p.status === "pending") return false;
        
        // Since we don't have tgl_update in DB, we'll assume they are unread if tgl is newer,
        // or we check against lastCheck. In a real DB we would check status change timestamp,
        // here we'll check if the request timestamp is after lastCheck or if it's generally updated.
        // Let's check request date (as a proxy, or if they haven't checked since it was processed)
        const itemDate = new Date(p.tgl).getTime();
        return itemDate > lastCheck;
    }).length;
}

function renderNotificationItems(email) {
    const notifList = document.getElementById("notifList");
    if (!notifList) return;
    
    const permohonan = DB.get("sirandu_permohonan") || [];
    const userPermohonan = permohonan.filter(p => p.userId === email);
    const announcements = DB.get("sirandu_pengumuman") || [];
    
    let html = "";
    
    // Add status changes notifications
    const statusChanges = userPermohonan.filter(p => p.status !== "pending");
    
    statusChanges.forEach(p => {
        let statusText = p.status.toUpperCase();
        let colorClass = p.status; // pending, diproses, disetujui, ditolak
        let icon = "🔔";
        if (p.status === "disetujui") icon = "✅";
        if (p.status === "ditolak") icon = "❌";
        if (p.status === "diproses") icon = "⏳";
        
        html += `
            <div class="notif-item unread" onclick="window.location.href='layanan.html'">
                <div class="notif-item-title">
                    <span>${icon} Status Permohonan</span>
                    <span class="badge-status ${colorClass}" style="font-size: 10px; padding: 2px 8px;">${statusText}</span>
                </div>
                <div class="notif-item-desc">Permohonan <strong>${p.jenis}</strong> Anda telah ${p.status}.</div>
                <div class="notif-item-time">${DB.fmtDate(p.tgl)}</div>
            </div>
        `;
    });
    
    // Add latest 3 announcements
    const latestAnn = announcements.slice(0, 3);
    latestAnn.forEach(ann => {
        html += `
            <div class="notif-item" onclick="window.location.href='informasi.html'">
                <div class="notif-item-title">
                    <span>📢 Pengumuman Baru</span>
                    <span class="badge-cat ${ann.kategori.toLowerCase()}" style="font-size: 9px; padding: 2px 6px;">${ann.kategori}</span>
                </div>
                <div class="notif-item-desc"><strong>${ann.judul}</strong></div>
                <div class="notif-item-time">${DB.fmtDate(ann.tgl)}</div>
            </div>
        `;
    });
    
    if (html === "") {
        notifList.innerHTML = `<div class="notif-empty">Tidak ada pemberitahuan baru</div>`;
    } else {
        notifList.innerHTML = html;
    }
}

// Global UI Components
function showToast(message, type = "success") {
    // Check if container exists
    let container = document.getElementById("toastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container";
        document.body.appendChild(container);
    }
    
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    let icon = "💡";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";
    if (type === "warning") icon = "⚠️";
    if (type === "info") icon = "ℹ️";
    
    toast.innerHTML = `
        <span>${icon}</span>
        <div>${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Trigger transition
    setTimeout(() => {
        toast.classList.add("show");
    }, 10);
    
    // Remove after 4s
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

function showModal(title, bodyText, onConfirm) {
    // Check if modal container exists
    let overlay = document.getElementById("modalOverlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "modalOverlay";
        overlay.className = "modal-overlay";
        overlay.innerHTML = `
            <div class="modal-container">
                <div class="modal-header">
                    <h3 id="modalTitle">Konfirmasi</h3>
                    <button class="modal-close" onclick="closeModal()">×</button>
                </div>
                <div class="modal-body" id="modalBody">
                    Apakah Anda yakin?
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary btn-sm" onclick="closeModal()">Batal</button>
                    <button class="btn btn-primary btn-sm" id="modalConfirmBtn">Ya, Lanjutkan</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
    }
    
    document.getElementById("modalTitle").innerText = title;
    document.getElementById("modalBody").innerHTML = bodyText;
    
    const confirmBtn = document.getElementById("modalConfirmBtn");
    confirmBtn.onclick = function() {
        if (typeof onConfirm === "function") {
            onConfirm();
        }
        closeModal();
    };
    
    overlay.classList.add("show");
}

function closeModal() {
    const overlay = document.getElementById("modalOverlay");
    if (overlay) {
        overlay.classList.remove("show");
    }
}

// Authentication Guard
function authGuard(requiredRole) {
    const session = DB.get("sirandu_session");
    
    if (!session) {
        // Save current path to redirect back later if needed
        sessionStorage.setItem("sirandu_redirect_after_login", window.location.pathname);
        window.location.href = "login.html";
        return false;
    }
    
    if (requiredRole && session.role !== requiredRole) {
        if (requiredRole === "admin") {
            window.location.href = "login.html";
        } else {
            window.location.href = "login.html";
        }
        return false;
    }
    
    return true;
}

function logout() {
    DB.remove("sirandu_session");
    // Show toast message by setting it in sessionStorage so it can be display after redirect
    sessionStorage.setItem("sirandu_toast", JSON.stringify({ message: "Anda berhasil keluar dari sistem.", type: "success" }));
    window.location.href = "index.html";
}

// Trigger post-redirect toasts
(function() {
    const pendingToast = sessionStorage.getItem("sirandu_toast");
    if (pendingToast) {
        try {
            const { message, type } = JSON.parse(pendingToast);
            // Wait slightly for DOM to settle
            setTimeout(() => {
                showToast(message, type);
            }, 300);
            sessionStorage.removeItem("sirandu_toast");
        } catch (e) {}
    }
})();

