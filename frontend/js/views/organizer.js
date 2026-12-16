
let editingEventId = null;

async function loadOrganizerDashboard() {
    const container = document.getElementById("organizerEventsContainer");

    if (!getToken()) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Organizer access</h3>
                <p>Log in to manage your events.</p>
                <button class="btn btn-primary" onclick="openAuthModal('login')">
                    Log in
                </button>
            </div>`;

        updateOrganizerStats([]);
        return;
    }

    container.innerHTML =
        '<div class="loading-state">Loading dashboard...</div>';

    try {
        const events = await API.getEvents();

        const myEvents = events.filter(event =>
            Number(event.organizer_id) === getCurrentUserId()
        );

        window.myOrganizerEvents = myEvents;
        updateOrganizerStats(myEvents);

        if (!myEvents.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>You haven't created any events yet</h3>
                    <p>Create your first campus event to get started.</p>
                </div>`;
            return;
        }

        container.innerHTML = myEvents.map(event => `
            <article class="event-card">
                <div class="event-card-top">
                    <span class="event-tag">Your event</span>
                    <span class="event-date">
                        ${escapeHTML(formatEventDate(event.starts_at))}
                    </span>
                </div>

                <h3>${escapeHTML(event.title)}</h3>

                <p class="event-description">
                    ${escapeHTML(event.description || "No description")}
                </p>

                <div class="event-meta">
                    <span>⌖ ${escapeHTML(event.location)}</span>
                    <span>♙ Capacity: ${escapeHTML(event.capacity)}</span>
                </div>

                <div class="event-card-actions">
                    <button class="btn btn-outline btn-small"
                        onclick="openEditEvent(${event.id})">
                        Edit
                    </button>

                    <button class="btn btn-outline btn-small"
                        onclick="showAttendees(${event.id})">
                        Attendees
                    </button>

                    <button class="btn btn-danger btn-small"
                        onclick="removeEvent(${event.id})">
                        Delete
                    </button>
                </div>
            </article>
        `).join("");

    } catch (error) {
        container.innerHTML = `
            <div class="error-state">
                Could not load dashboard: ${escapeHTML(error.message)}
            </div>`;
    }
}

function getCurrentUserId() {
    try {
        const token = getToken();

        if (!token) return null;

        const payload = JSON.parse(atob(token.split(".")[1]));
        return Number(payload.sub);

    } catch {
        return null;
    }
}

async function updateOrganizerStats(events) {
    document.getElementById("statEvents").textContent = events.length;

    const upcoming = events.filter(event =>
        new Date(event.starts_at) > new Date()
    ).length;

    document.getElementById("statUpcoming").textContent = upcoming;

    let totalRegistrations = 0;

    for (const event of events) {
        try {
            const attendees = await API.getAttendees(event.id);
            totalRegistrations += attendees.length;
        } catch {
            // Ignore inaccessible attendee lists.
        }
    }

    document.getElementById("statRegistrations").textContent =
        totalRegistrations;
}

function openCreateEvent() {
    if (!getToken()) {
        openAuthModal("login");
        showToast("Log in to create an event.");
        return;
    }

    editingEventId = null;

    document.getElementById("eventForm").reset();
    document.getElementById("eventModalTitle").textContent = "Create an event";
    document.getElementById("saveEventBtn").textContent = "Create event";
    document.getElementById("eventMessage").textContent = "";

    document.getElementById("eventModal").classList.add("open");
}

function openEditEvent(eventId) {
    // First search organizer events, then admin events.
    const event =
        (window.myOrganizerEvents || []).find(
            item => Number(item.id) === Number(eventId)
        ) ||
        (typeof adminEvents !== "undefined" ? adminEvents : []).find(
            item => Number(item.id) === Number(eventId)
        );

    if (!event) {
        showToast("Event not found.");
        return;
    }

    editingEventId = Number(eventId);

    document.getElementById("eventTitle").value = event.title || "";
    document.getElementById("eventDescription").value =
        event.description || "";
    document.getElementById("eventLocation").value = event.location || "";
    document.getElementById("eventCapacity").value = event.capacity || 50;
    document.getElementById("eventStart").value =
        toLocalDateTime(event.starts_at);
    document.getElementById("eventEnd").value =
        toLocalDateTime(event.ends_at);

    document.getElementById("eventModalTitle").textContent = "Edit event";
    document.getElementById("saveEventBtn").textContent = "Save changes";
    document.getElementById("eventMessage").textContent = "";

    document.getElementById("eventModal").classList.add("open");
}

function toLocalDateTime(value) {
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset)
        .toISOString()
        .slice(0, 16);
}

function closeEventModal() {
    document.getElementById("eventModal").classList.remove("open");
}

document.getElementById("createEventBtn").addEventListener(
    "click",
    openCreateEvent
);

document.getElementById("closeEventModal").addEventListener(
    "click",
    closeEventModal
);

document.getElementById("eventModal").addEventListener("click", event => {
    if (event.target.id === "eventModal") {
        closeEventModal();
    }
});

document.getElementById("eventForm").addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        const message = document.getElementById("eventMessage");
        const button = document.getElementById("saveEventBtn");

        const startsAt = new Date(
            document.getElementById("eventStart").value
        );

        const endsAt = new Date(
            document.getElementById("eventEnd").value
        );

        const capacity = Number(
            document.getElementById("eventCapacity").value
        );

        if (endsAt <= startsAt) {
            message.textContent =
                "End date must be later than start date.";
            return;
        }

        if (capacity < 1) {
            message.textContent = "Capacity must be at least 1.";
            return;
        }

        const data = {
            title: document.getElementById("eventTitle").value.trim(),
            description:
                document.getElementById("eventDescription").value.trim() || null,
            location: document.getElementById("eventLocation").value.trim(),
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            capacity
        };

        button.disabled = true;
        message.textContent = "";

        try {
            if (editingEventId !== null) {
                await API.updateEvent(editingEventId, data);
                showToast("Event updated successfully.");
            } else {
                await API.createEvent(data);
                showToast("Event created successfully.");
            }

            closeEventModal();

            await refreshAllViews();

            if (currentUser?.role === "admin") {
                await loadAdminDashboard();
            } else {
                await loadOrganizerDashboard();
            }

        } catch (error) {
            message.textContent = error.message;

        } finally {
            button.disabled = false;
        }
    }
);

async function removeEvent(eventId) {
    if (!confirm("Delete this event? This action cannot be undone.")) {
        return;
    }

    try {
        await API.deleteEvent(eventId);

        showToast("Event deleted.");

        await refreshAllViews();
        await loadOrganizerDashboard();

    } catch (error) {
        showToast(error.message);
    }
}

async function showAttendees(eventId) {
    const container = document.getElementById("attendeesContainer");

    container.innerHTML =
        '<div class="loading-state">Loading attendees...</div>';

    document.getElementById("attendeesModal").classList.add("open");

    try {
        const attendees = await API.getAttendees(eventId);

        if (!attendees.length) {
            container.innerHTML =
                '<div class="empty-state">No active attendees yet.</div>';
            return;
        }

        container.innerHTML = attendees.map(item => `
            <div class="attendee-row">
                <strong>
                    ${escapeHTML(item.user?.full_name || "Student")}
                </strong>

                <span>
                    ${escapeHTML(item.user?.email || "")}
                </span>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML =
            `<div class="error-state">${escapeHTML(error.message)}</div>`;
    }
}

document.getElementById("closeAttendeesModal").addEventListener(
    "click",
    () => {
        document.getElementById("attendeesModal").classList.remove("open");
    }
);

document.getElementById("attendeesModal").addEventListener(
    "click",
    event => {
        if (event.target.id === "attendeesModal") {
            event.currentTarget.classList.remove("open");
        }
    }
);
