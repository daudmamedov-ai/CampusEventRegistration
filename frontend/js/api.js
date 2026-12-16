
const API_URL = "https://campuseventregistration-fzjf.onrender.com";

function getToken() {
    return localStorage.getItem("access_token");
}

async function apiRequest(endpoint, options = {}) {
    const headers = { ...(options.headers || {}) };

    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    if (getToken()) {
        headers["Authorization"] = `Bearer ${getToken()}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const text = await response.text();
    let data = null;

    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = text;
    }

    if (!response.ok) {
        const message =
            data?.detail ||
            data?.message ||
            `Request failed (${response.status})`;

        throw new Error(message);
    }

    return data;
}

const API = {
    getEvents() {
        return apiRequest("/events/");
    },

    getEvent(id) {
        return apiRequest(`/events/${id}`);
    },

    register(data) {
        return apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify(data)
        });
    },

    login(data) {
        return apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify(data)
        });
    },

    // Получение информации о текущем пользователе
    getMe() {
        return apiRequest("/auth/me");
    },

    createEvent(data) {
        return apiRequest("/events/", {
            method: "POST",
            body: JSON.stringify(data)
        });
    },

    updateEvent(id, data) {
        return apiRequest(`/events/${id}`, {
            method: "PATCH",
            body: JSON.stringify(data)
        });
    },

    deleteEvent(id) {
        return apiRequest(`/events/${id}`, {
            method: "DELETE"
        });
    },

    createRegistration(eventId) {
        return apiRequest("/registrations/", {
            method: "POST",
            body: JSON.stringify({ event_id: eventId })
        });
    },

    cancelRegistration(id) {
        return apiRequest(`/registrations/${id}`, {
            method: "DELETE"
        });
    },

    getMyRegistrations() {
        return apiRequest("/registrations/my");
    },

    getAttendees(eventId) {
        return apiRequest(`/events/${eventId}/attendees`);
    }
};
