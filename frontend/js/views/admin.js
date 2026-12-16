
function adminEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

let adminEvents = [];

// Load Admin Dashboard
async function loadAdminDashboard() {
    if (currentUser?.role !== "admin") {
        showToast("Access denied.");
        return;
    }

    const eventsContainer = document.getElementById("adminEventsContainer");
    const usersContainer = document.getElementById("adminUsersContainer");

    if (!eventsContainer || !usersContainer) {
        console.error("Admin Dashboard HTML elements are missing.");
        return;
    }

    eventsContainer.innerHTML =
        '<div class="loading-state">Loading events...</div>';

    usersContainer.innerHTML =
        '<div class="loading-state">Loading users...</div>';

    try {
        const [overview, events, users] = await Promise.all([
            API.getAdminOverview(),
            API.getEvents(),
            API.getAdminUsers()
        ]);

        setAdminStat("adminTotalUsers", overview.users);
        setAdminStat("adminActiveUsers", overview.active_users);
        setAdminStat("adminTotalEvents", overview.events);
        setAdminStat("adminTotalRegistrations", overview.registrations);

        adminEvents = Array.isArray(events) ? events : [];

        renderAdminEvents(adminEvents);
        renderAdminUsers(Array.isArray(users) ? users : []);

    } catch (error) {
        console.error("Admin Dashboard error:", error);

        eventsContainer.innerHTML =
            `<div class="error-state">${adminEscape(error.message)}</div>`;

        usersContainer.innerHTML =
            `<div class="error-state">${adminEscape(error.message)}</div>`;
    }
}

// Safely update statistic
function setAdminStat(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value ?? 0;
    }
}

// Display all events
function renderAdminEvents(events) {
    const container = document.getElementById("adminEventsContainer");

    if (!container) return;

    if (!events.length) {
        container.innerHTML =
            '<div class="empty-state">No events found.</div>';
        return;
    }

    container.innerHTML = `
        <div class="admin-table-wrapper">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Event</th>
                        <th>Organizer ID</th>
                        <th>Date</th>
                        <th>Capacity</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    ${events.map(event => `
                        <tr>
                            <td>
                                <strong>${adminEscape(event.title)}</strong>
                                <small>${adminEscape(event.location)}</small>
                            </td>

                            <td>#${adminEscape(event.organizer_id)}</td>

                            <td>${adminEscape(
                                typeof formatEventDate === "function"
                                    ? formatEventDate(event.starts_at)
                                    : event.starts_at
                            )}</td>

                            <td>${adminEscape(event.capacity)}</td>

                            <td class="admin-actions">
                                <button
                                    class="btn btn-outline btn-small"
                                    onclick="adminEditEvent(${Number(event.id)})">
                                    Edit
                                </button>

                                <button
                                    class="btn btn-danger btn-small"
                                    onclick="adminDeleteEvent(${Number(event.id)})">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

// Display all users
function renderAdminUsers(users) {
    const container = document.getElementById("adminUsersContainer");

    if (!container) return;

    if (!users.length) {
        container.innerHTML =
            '<div class="empty-state">No user accounts found.</div>';
        return;
    }

    container.innerHTML = `
        <div class="admin-table-wrapper">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${users.map(user => `
                        <tr>
                            <td>
                                <strong>${adminEscape(user.full_name || "No name")}</strong>
                                <small>${adminEscape(user.email)}</small>
                            </td>

                            <td>
                                <span class="role-pill">
                                    ${adminEscape(user.role)}
                                </span>
                            </td>

                            <td>
                                <span class="status-pill ${
                                    user.is_active ? "status-active" : "status-inactive"
                                }">
                                    ${user.is_active ? "Active" : "Inactive"}
                                </span>
                            </td>

                            <td>
                                ${
                                    user.role === "admin"
                                        ? "Protected account"
                                        : `
                                            <button
                                                class="btn ${
                                                    user.is_active ? "btn-danger" : "btn-primary"
                                                } btn-small"
                                                onclick="adminSetUserStatus(
                                                    ${Number(user.id)},
                                                    ${!user.is_active}
                                                )">
                                                ${user.is_active ? "Deactivate" : "Activate"}
                                            </button>
                                        `
                                }
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

// Edit event
function adminEditEvent(eventId) {
    const event = adminEvents.find(item => item.id === eventId);

    if (!event) {
        showToast("Event not found.");
        return;
    }

    if (typeof openEditEvent !== "function") {
        showToast("Event editing is unavailable.");
        console.error("openEditEvent() function was not found.");
        return;
    }

    openEditEvent(eventId);
}

// Delete event
async function adminDeleteEvent(eventId) {
    if (!confirm("Delete this event and its registrations?")) {
        return;
    }

    try {
        await API.deleteEvent(eventId);

        showToast("Event deleted by administrator.");

        await loadAdminDashboard();

    } catch (error) {
        console.error("Delete event error:", error);
        showToast(error.message);
    }
}

// Activate or deactivate user
async function adminSetUserStatus(userId, isActive) {
    const action = isActive ? "activate" : "deactivate";

    if (!confirm(`Are you sure you want to ${action} this account?`)) {
        return;
    }

    try {
        await API.updateUserStatus(userId, isActive);

        showToast(
            `User account ${isActive ? "activated" : "deactivated"}.`
        );

        await loadAdminDashboard();

    } catch (error) {
        console.error("Update user status error:", error);
        showToast(error.message);
    }
}
