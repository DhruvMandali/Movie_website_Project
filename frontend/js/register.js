
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const dateOfBirth = document.getElementById("dateOfBirth").value;
  const password = document.getElementById("password").value;

  message.textContent = "Registering...";

  try {
    const response = await fetch(
      "https://moviewebsiteproject-backend.vercel.app/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          dateOfBirth,
          password
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Registration failed");
    }

    message.textContent =
      data.message || "Registration successful! Please login.";

    registerForm.reset();

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);

  } catch (error) {
    message.textContent = error.message;
  }
});
