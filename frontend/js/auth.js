
let authMode = "login";

function openAuthModal(mode = "login") {
    authMode = mode;
    updateAuthModal();
    document.getElementById("authModal").classList.add("open");
}

function closeAuthModal() {
    document.getElementById("authModal").classList.remove("open");
}

function updateAuthModal() {
    const isRegister = authMode === "register";

    document.getElementById("authTitle").textContent =
        isRegister ? "Create your account" : "Welcome back";

    document.getElementById("authSubtitle").textContent =
        isRegister ? "Join your campus community." : "Log in to continue.";

    document.getElementById("authSubmit").textContent =
        isRegister ? "Create account" : "Log in";

    document.getElementById("fullNameGroup").style.display =
        isRegister ? "grid" : "none";

    document.getElementById("switchAuthText").innerHTML = isRegister
        ? 'Already have an account? <button type="button" id="switchAuthBtn">Log in</button>'
        : 'Don\'t have an account? <button type="button" id="switchAuthBtn">Sign up</button>';

    document.getElementById("authMessage").textContent = "";

    document.getElementById("switchAuthBtn").onclick = () => {
        authMode = isRegister ? "login" : "register";
        updateAuthModal();
    };
}

document.getElementById("authForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("authMessage");
    const submit = document.getElementById("authSubmit");

    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;

    submit.disabled = true;
    message.textContent = "";

    try {
        if (authMode === "register") {
            const fullName = document.getElementById("authFullName").value.trim();

            await API.register({
                email,
                password,
                full_name: fullName || null
            });

            showToast("Account created. You can now log in.");
            authMode = "login";
            updateAuthModal();
            document.getElementById("authEmail").value = email;
            document.getElementById("authPassword").value = "";
            return;
        }

        const result = await API.login({ email, password });
        localStorage.setItem("access_token", result.access_token);

        closeAuthModal();
        document.getElementById("authForm").reset();

        updateNavigation();
        showToast("Successfully logged in!");

        await refreshAllViews();
    } catch (error) {
        message.textContent = error.message;
    } finally {
        submit.disabled = false;
    }
});

function logout() {
    localStorage.removeItem("access_token");
    updateNavigation();
    showToast("You have logged out.");
    navigateTo("explore");
    refreshAllViews();
}

function updateNavigation() {
    const container = document.getElementById("navActions");

    if (getToken()) {
        container.innerHTML = `
            <button class="btn btn-outline" onclick="logout()">Log out</button>
        `;
    } else {
        container.innerHTML = `
            <button class="btn btn-outline" onclick="openAuthModal('login')">Log in</button>
            <button class="btn btn-primary" onclick="openAuthModal('register')">Get started</button>
        `;
    }
}

document.getElementById("closeAuthModal").addEventListener("click", closeAuthModal);
document.getElementById("authModal").addEventListener("click", (event) => {
    if (event.target.id === "authModal") closeAuthModal();
});
