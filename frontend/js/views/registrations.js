
async function loadMyRegistrations() {
    const container = document.getElementById("registrationsContainer");

    if (!getToken()) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Log in to see your registrations</h3>
                <p>Your registered events will appear here.</p>
                <button class="btn btn-primary" onclick="openAuthModal('login')">Log in</button>
            </div>`;
        return;
    }

    container.innerHTML = `<div class="loading-state">Loading your registrations...</div>`;

    try {
        const registrations = await API.getMyRegistrations();

        const active = registrations.filter(item => item.status === "registered");

        if (!active.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No active registrations</h3>
                    <p>Explore campus events and register for something interesting.</p>
                    <button class="btn btn-primary" onclick="navigateTo('explore')">Explore events</button>
                </div>`;
            return;
        }

        container.innerHTML = active.map(item => {
            const event = item.event || {};

            return `
                <article class="event-card">
                    <div class="event-card-top">
                        <span class="event-tag">Registered</span>
                        <span class="event-date">${escapeHTML(formatEventDate(event.starts_at))}</span>
                    </div>
                    <h3>${escapeHTML(event.title || `Event #${item.event_id}`)}</h3>
                    <p class="event-description">${escapeHTML(event.description || "No description")}</p>
                    <div class="event-meta">
                        <span>⌖ ${escapeHTML(event.location || "Location not specified")}</span>
                        <span>Registration #${escapeHTML(item.id)}</span>
                    </div>
                    <div class="event-card-actions">
                        <button class="btn btn-danger btn-small"
                            onclick="cancelMyRegistration(${item.id})">
                            Cancel registration
                        </button>
                    </div>
                </article>`;
        }).join("");
    } catch (error) {
        container.innerHTML = `
            <div class="error-state">
                Could not load registrations: ${escapeHTML(error.message)}
            </div>`;
    }
}

async function cancelMyRegistration(registrationId) {
    if (!confirm("Are you sure you want to cancel this registration?")) return;

    try {
        await API.cancelRegistration(registrationId);
        showToast("Registration cancelled.");
        await loadMyRegistrations();
    } catch (error) {
        showToast(error.message);
    }
}
