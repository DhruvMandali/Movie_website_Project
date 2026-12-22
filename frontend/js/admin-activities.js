
const API_BASE_URL = "https://moviewebsiteproject-backend.vercel.app";

const tableBody = document.getElementById("activitiesTableBody");
const refreshButton = document.getElementById("refreshActivitiesButton");

const token = sessionStorage.getItem("token");

function checkAdmin() {
    try {
        const user = JSON.parse(sessionStorage.getItem("user") || "null");

        if (!token) {
            window.location.href = "login.html";
            return false;
        }

        if (!user || user.role !== "admin") {
            window.location.href = "login.html";
            return false;
        }

        return true;
    } catch {
        window.location.href = "login.html";
        return false;
    }
}

async function loadUserActivities() {
    if (!tableBody) return;

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/activities`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load activities");
        }

        if (!data.activities || data.activities.length === 0) {
            tableBody.innerHTML =
                '<tr><td colspan="6">No activities found.</td></tr>';
            return;
        }

        tableBody.replaceChildren();

        data.activities.forEach((item) => {
            const row = document.createElement("tr");

            const values = [
                item.id,
                item.user_id ?? "Deleted user",
                item.user_email || "N/A",
                item.activity,
                item.details || "N/A",
                item.created_at
                    ? new Date(item.created_at).toLocaleString()
                    : "N/A"
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Activity logs error:", error);

        tableBody.innerHTML =
            '<tr><td colspan="6">Could not load activity logs. Check the server and login token.</td></tr>';
    }
}

if (checkAdmin()) {
    loadUserActivities();
}

if (refreshButton) {
    refreshButton.addEventListener("click", async () => {
        refreshButton.disabled = true;

        try {
            await loadUserActivities();
        } finally {
            refreshButton.disabled = false;
        }
    });
}

document.getElementById("logoutButton")?.addEventListener("click", () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    window.location.href = "login.html";
});
