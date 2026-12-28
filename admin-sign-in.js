const adminSignInForm = document.querySelector("[data-admin-sign-in]");
const adminSignInFeedback = document.querySelector("[data-admin-sign-in-feedback]");
const adminSignInSubmit = adminSignInForm.querySelector("button[type='submit']");

adminSignInForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminSignInFeedback.textContent = "Signing in…";
  adminSignInFeedback.dataset.state = "";
  adminSignInSubmit.disabled = true;

  const formData = new FormData();
  formData.set("action", "login");
  formData.set("role", "admin");
  formData.set("email", adminSignInForm.elements.email.value.trim());
  formData.set("password", adminSignInForm.elements.password.value);

  try {
    const response = await fetch("api/account.php", {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to sign in.");
    }
    if (result.role !== "admin") {
      throw new Error("This account is not an administrator.");
    }

    window.location.replace("admin-dashboard.php");
  } catch (error) {
    console.error("Admin sign-in failed.", error);
    adminSignInFeedback.textContent = error instanceof TypeError
      ? "Could not reach the server. Check that Apache and MySQL are running, then try again."
      : error.message;
    adminSignInFeedback.dataset.state = "error";
    adminSignInSubmit.disabled = false;
  }
});
