
let allEvents = [];
let activeCategory = "all";
let searchQuery = "";

function guessCategory(event) {
    const text = `${event.title || ""} ${event.description || ""}`.toLowerCase();

    if (/tech|program|code|ai|software|digital|computer/.test(text)) return "technology";
    if (/lecture|academic|science|research|study|education|university/.test(text)) return "academic";
    if (/party|music|social|meet|festival|game|sport/.test(text)) return "social";

    return "other";
}

function formatEventDate(value) {
    if (!value) return "Date not specified";

    return new Date(value).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

async function loadEvents() {
    const container = document.getElementById("eventsContainer");
    container.innerHTML = `<div class="loading-state">Loading events...</div>`;

    try {
        allEvents = await API.getEvents();
        renderEvents();
    } catch (error) {
        container.innerHTML = `
            <div class="error-state">
                Could not load events: ${escapeHTML(error.message)}
            </div>`;
    }
}

function renderEvents() {
    const container = document.getElementById("eventsContainer");
    const sort = document.getElementById("eventSort").value;

    let filtered = [...allEvents];

    if (searchQuery) {
        filtered = filtered.filter(event =>
            `${event.title} ${event.description || ""} ${event.location}`
                .toLowerCase()
                .includes(searchQuery)
        );
    }

    if (activeCategory !== "all") {
        filtered = filtered.filter(event => guessCategory(event) === activeCategory);
    }

    if (sort === "date") {
        filtered.sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
    } else if (sort === "date-desc") {
        filtered.sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));
    } else if (sort === "title") {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    if (!filtered.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No events found</h3>
                <p>Try another search or filter.</p>
            </div>`;
        return;
    }

    container.innerHTML = filtered.map(event => {
        const category = guessCategory(event);
        const isPast = new Date(event.starts_at) <= new Date();

        return `
            <article class="event-card">
                <div class="event-card-top">
                    <span class="event-tag">${category}</span>
                    <span class="event-date">${escapeHTML(formatEventDate(event.starts_at))}</span>
                </div>
                <h3>${escapeHTML(event.title)}</h3>
                <p class="event-description">
                    ${escapeHTML((event.description || "No description provided.").slice(0, 115))}
                </p>
                <div class="event-meta">
                    <span>⌖ ${escapeHTML(event.location)}</span>
                    <span>♙ Capacity: ${escapeHTML(event.capacity)}</span>
                </div>
                <div class="event-card-actions">
                    <button class="btn btn-outline btn-small" onclick="showEventDetails(${event.id})">
                        Details
                    </button>
                    <button class="btn btn-primary btn-small"
                        onclick="registerForEvent(${event.id})"
                        ${isPast ? "disabled" : ""}>
                        ${isPast ? "Started" : "Register"}
                    </button>
                </div>
            </article>`;
    }).join("");
}

async function registerForEvent(eventId) {
    if (!getToken()) {
        openAuthModal("login");
        showToast("Please log in to register.");
        return;
    }

    try {
        await API.createRegistration(eventId);
        showToast("Registration successful!");
        await loadMyRegistrations();
    } catch (error) {
        showToast(error.message);
    }
}

async function showEventDetails(eventId) {
    try {
        const event = await API.getEvent(eventId);

        document.getElementById("eventDetailsContent").innerHTML = `
            <span class="eyebrow">EVENT DETAILS</span>
            <h2>${escapeHTML(event.title)}</h2>
            <div class="details-info">
                <p><strong>Description:</strong> ${escapeHTML(event.description || "No description")}</p>
                <p><strong>Location:</strong> ${escapeHTML(event.location)}</p>
                <p><strong>Starts:</strong> ${escapeHTML(formatEventDate(event.starts_at))}</p>
                <p><strong>Ends:</strong> ${escapeHTML(formatEventDate(event.ends_at))}</p>
                <p><strong>Capacity:</strong> ${escapeHTML(event.capacity)}</p>
            </div>
            <button class="btn btn-primary btn-full"
                onclick="registerForEvent(${event.id})">
                Register for this event
            </button>
        `;

        document.getElementById("detailsModal").classList.add("open");
    } catch (error) {
        showToast(error.message);
    }
}

document.getElementById("eventSearch").addEventListener("input", event => {
    searchQuery = event.target.value.toLowerCase().trim();
    renderEvents();
});

document.getElementById("eventSort").addEventListener("change", renderEvents);

document.getElementById("categoryFilters").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    activeCategory = button.dataset.category;

    document.querySelectorAll(".category-chip").forEach(chip => {
        chip.classList.toggle("active", chip === button);
    });

    renderEvents();
});

document.getElementById("refreshEvents").addEventListener("click", loadEvents);
document.getElementById("closeDetailsModal").addEventListener("click", () => {
    document.getElementById("detailsModal").classList.remove("open");
});
document.getElementById("detailsModal").addEventListener("click", event => {
    if (event.target.id === "detailsModal") {
        event.currentTarget.classList.remove("open");
    }
});
