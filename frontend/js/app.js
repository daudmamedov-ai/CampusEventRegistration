
function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

async function refreshAllViews() {
    await loadEvents();

    const activePage = document.querySelector(".page.active")?.id;

    if (activePage === "registrationsPage") {
        await loadMyRegistrations();
    }

    if (activePage === "organizerPage") {
        await loadOrganizerDashboard();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateNavigation();
    loadEvents();

    // Close modals with the Escape key.
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal-overlay.open").forEach(modal => {
                modal.classList.remove("open");
            });
        }
    });
});
