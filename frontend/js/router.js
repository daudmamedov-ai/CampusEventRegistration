
function navigateTo(pageName) {
    const pages = ["explore", "registrations", "organizer", "about"];

    if (!pages.includes(pageName)) return;

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(`${pageName}Page`).classList.add("active");

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    document.querySelector(".nav-links").classList.remove("open");

    if (pageName === "explore") loadEvents();
    if (pageName === "registrations") loadMyRegistrations();
    if (pageName === "organizer") loadOrganizerDashboard();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.page);
    });
});

document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.querySelector(".nav-links").classList.toggle("open");
});

document.getElementById("heroExploreBtn").addEventListener("click", () => {
    document.getElementById("eventsSection").scrollIntoView({ behavior: "smooth" });
});
