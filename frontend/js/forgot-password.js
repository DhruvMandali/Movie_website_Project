
const forgotPasswordForm = document.getElementById("forgotPasswordForm");
const message = document.getElementById("message");

const dateInput = document.getElementById("dateOfBirth");

// Prevent selecting a future date
dateInput.max = new Date().toISOString().split("T")[0];

forgotPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const dateOfBirth = dateInput.value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (newPassword.length < 8) {
        message.textContent = "Password must be at least 8 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.textContent = "New password and confirm password do not match.";
        return;
    }

    message.textContent = "Updating password...";

    try {
        const response = await fetch(
            "https://moviewebsiteproject-backend.vercel.app/api/auth/forgot-password",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    dateOfBirth,
                    newPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Password reset failed.");
        }

        message.textContent = data.message;

        forgotPasswordForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {
        message.textContent = error.message;
    }
});
