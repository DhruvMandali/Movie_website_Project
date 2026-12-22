
const API_BASE_URL = "https://moviewebsiteproject-backend.vercel.app";

const tableBody = document.getElementById("reviewsTableBody");
const status = document.getElementById("reviewsStatus");
const refreshButton = document.getElementById("refreshReviewsButton");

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

async function loadAdminReviews() {
    if (!tableBody) return;

    try {
        status.textContent = "Loading reviews...";

        const response = await fetch(
            `${API_BASE_URL}/api/admin/reviews`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to load reviews");
        }

        tableBody.replaceChildren();

        if (!data.reviews || data.reviews.length === 0) {
            tableBody.innerHTML =
                '<tr><td colspan="7">No reviews found.</td></tr>';

            status.textContent = "No reviews available.";
            return;
        }

        data.reviews.forEach((review) => {
            const row = document.createElement("tr");

            const values = [
                review.id,
                review.user_name || `User ${review.user_id ?? "deleted"}`,
                review.user_email || "N/A",
                review.movie_id,
                review.review,
                review.created_at
                    ? new Date(review.created_at).toLocaleString()
                    : "N/A"
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = String(value ?? "N/A");
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "review-delete-button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async () => {
                const confirmed = window.confirm(
                    `Delete review #${review.id}? This cannot be undone.`
                );

                if (!confirmed) return;

                deleteButton.disabled = true;

                try {
                    const deleteResponse = await fetch(
                        `${API_BASE_URL}/api/admin/reviews/${review.id}`,
                        {
                            method: "DELETE",
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    const deleteData = await deleteResponse.json();

                    if (!deleteResponse.ok || !deleteData.success) {
                        throw new Error(
                            deleteData.message || "Unable to delete review"
                        );
                    }

                    status.textContent = "Review deleted successfully.";
                    await loadAdminReviews();

                } catch (error) {
                    status.textContent = error.message;
                    deleteButton.disabled = false;
                }
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);
            tableBody.appendChild(row);
        });

        status.textContent = `${data.reviews.length} review(s) loaded.`;

    } catch (error) {
        console.error("Admin reviews error:", error);

        tableBody.innerHTML =
            '<tr><td colspan="7">Could not load reviews. Check API and admin login.</td></tr>';

        status.textContent = error.message;
    }
}

if (checkAdmin()) {
    loadAdminReviews();
}

if (refreshButton) {
    refreshButton.addEventListener("click", async () => {
        refreshButton.disabled = true;

        try {
            await loadAdminReviews();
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
