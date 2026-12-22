const API_BASE_URL = "https://moviewebsiteproject-backend.vercel.app";

const statusMessage = document.getElementById("statusMessage");
const usersTableBody = document.getElementById("usersTableBody");
const userSearch = document.getElementById("userSearch");

const token = sessionStorage.getItem("token");

let allUsers = [];

// Escape HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Get logged-in user
function getStoredUser() {
    try {
        return JSON.parse(sessionStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

// Admin authentication
const loggedInUser = getStoredUser();

if (!token) {
    window.location.href = "login.html";

} else if (!loggedInUser || loggedInUser.role !== "admin") {

    statusMessage.textContent =
        "Admin role not found. Please log out and log in again.";

} else {
    loadDashboard();
    loadUsers();
}

// API request
async function apiRequest(url) {
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || `Request failed: ${response.status}`);
    }

    return data;
}

// Dashboard statistics
async function loadDashboard() {
    try {
        const data = await apiRequest(
            `${API_BASE_URL}/api/admin/dashboard`
        );

        document.getElementById("totalUsers").textContent =
            data.stats.totalUsers ?? 0;

        document.getElementById("totalReviews").textContent =
            data.stats.totalReviews ?? 0;

        document.getElementById("totalFavorites").textContent =
            data.stats.totalFavorites ?? 0;

        statusMessage.textContent = "Dashboard loaded successfully.";

    } catch (error) {
        statusMessage.textContent =
            `Dashboard error: ${error.message}`;
    }
}

// Load registered users
async function loadUsers() {
    try {
        const data = await apiRequest(
            `${API_BASE_URL}/api/admin/users`
        );

        allUsers = Array.isArray(data.users) ? data.users : [];

        renderUsers(allUsers);

    } catch (error) {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="7">${escapeHTML(error.message)}</td>
            </tr>
        `;

        document.getElementById("usersCount").textContent = "";
    }
}

// Render users
function renderUsers(users) {

    if (users.length === 0) {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="7">No users found.</td>
            </tr>
        `;

        document.getElementById("usersCount").textContent = "0 users";
        return;
    }

    usersTableBody.innerHTML = users.map((user) => {

        const registeredDate = user.created_at
            ? new Date(user.created_at).toLocaleString()
            : "Not available";

        return `
            <tr>

                <td>${escapeHTML(user.id)}</td>

                <td>${escapeHTML(user.name)}</td>

                <td>${escapeHTML(user.email)}</td>

                <td class="password-protected">Protected</td>

                <td>
                    <span class="role-badge">
                        ${escapeHTML(user.role)}
                    </span>
                </td>

                <td>${escapeHTML(registeredDate)}</td>

                <td>
                    ${
                        user.role === "user"
                        ? `
                            <button
                                type="button"
                                class="edit-user-button"
                                data-action="edit"
                                data-user-id="${escapeHTML(user.id)}">
                                Edit
                            </button>

                            <button
                                type="button"
                                class="delete-user-button"
                                data-action="delete"
                                data-user-id="${escapeHTML(user.id)}">
                                Delete
                            </button>
                        `
                        : "Admin account"
                    }
                </td>

            </tr>
        `;

    }).join("");

    document.getElementById("usersCount").textContent =
        `Showing ${users.length} user(s)`;
}

// Edit and Delete User
usersTableBody.addEventListener("click", async (event) => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const userId = button.dataset.userId;
    const action = button.dataset.action;

    const selectedUser = allUsers.find(
        user => String(user.id) === String(userId)
    );

    if (!selectedUser) {
        alert("User not found.");
        return;
    }

    // EDIT USER
    if (action === "edit") {

        const newName = prompt(
            "Enter new name:",
            selectedUser.name
        );

        if (newName === null) return;

        const newEmail = prompt(
            "Enter new email:",
            selectedUser.email
        );

        if (newEmail === null) return;

        if (!newName.trim() || !newEmail.trim()) {
            alert("Name and email cannot be empty.");
            return;
        }

        button.disabled = true;

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/admin/users/${userId}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        name: newName.trim(),
                        email: newEmail.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update user."
                );
            }

            alert("User updated successfully!");

            await loadUsers();
            await loadDashboard();

        } catch (error) {
            console.error("Update user error:", error);
            alert(error.message);

        } finally {
            button.disabled = false;
        }
    }

    // DELETE USER
    if (action === "delete") {

        const confirmed = confirm(
            `Are you sure you want to delete ${selectedUser.name}?`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/admin/users/${userId}`,
                {
                    method: "DELETE",

                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to delete user."
                );
            }

            alert("User deleted successfully!");

            await loadUsers();
            await loadDashboard();

        } catch (error) {
            console.error("Delete user error:", error);
            alert(error.message);

        } finally {
            button.disabled = false;
        }
    }

});

// Search users
userSearch.addEventListener("input", () => {

    const searchTerm = userSearch.value.trim().toLowerCase();

    const filteredUsers = allUsers.filter((user) =>
        String(user.name || "").toLowerCase().includes(searchTerm) ||
        String(user.email || "").toLowerCase().includes(searchTerm) ||
        String(user.id || "").includes(searchTerm)
    );

    renderUsers(filteredUsers);
});

// Refresh users
const refreshUsersButton =
    document.getElementById("refreshUsersButton");

if (refreshUsersButton) {

    refreshUsersButton.addEventListener("click", async () => {

        refreshUsersButton.disabled = true;

        try {
            await loadUsers();
            await loadDashboard();

        } finally {
            refreshUsersButton.disabled = false;
        }

    });

}

// Logout
document.getElementById("logoutButton").addEventListener("click", () => {

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    window.location.href = "login.html";

});
