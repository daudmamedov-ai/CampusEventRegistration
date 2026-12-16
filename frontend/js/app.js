
let currentUser = null;

let toastTimeout = null;

// Display notification
function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) {
        console.error("Toast element not found in HTML.");
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// Update navigation according to user status
async function updateNavigation() {
    const container = document.getElementById("navActions");
    const adminLink = document.getElementById("adminNavLink");

    currentUser = null;

    if (getToken()) {
        try {
            currentUser = await API.getMe();
        } catch (error) {
            console.error("Authentication error:", error);
            localStorage.removeItem("access_token");
        }
    }

    if (currentUser) {
        container.innerHTML = `
            <span class="nav-user">
                ${escapeHTML(currentUser.full_name || currentUser.email)}
            </span>

            <span class="role-pill">
                ${escapeHTML(currentUser.role)}
            </span>

            <button class="btn btn-outline" onclick="logout()">
                Log out
            </button>
        `;
    } else {
        container.innerHTML = `
            <button class="btn btn-outline" onclick="openAuthModal('login')">
                Log in
            </button>

            <button class="btn btn-primary" onclick="openAuthModal('register')">
                Get started
            </button>
        `;
    }

    if (adminLink) {
        adminLink.hidden = currentUser?.role !== "admin";
    }
}

// Refresh page data
async function refreshAllViews() {
    await loadEvents();

    const activePage = document.querySelector(".page.active")?.id;

    if (activePage === "registrationsPage") {
        await loadMyRegistrations();
    }

    if (activePage === "organizerPage") {
        await loadOrganizerDashboard();
    }

    if (activePage === "adminPage" && currentUser?.role === "admin") {
        await loadAdminDashboard();
    }
}

// Initialize application
document.addEventListener("DOMContentLoaded", async () => {
    await updateNavigation();
    await loadEvents();

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal-overlay.open").forEach(modal => {
                modal.classList.remove("open");
            });
        }
    });
});
