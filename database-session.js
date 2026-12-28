async function enforceDatabaseSession() {
  const role = document.body.classList.contains("chef-dashboard")
    ? "chef"
    : document.body.classList.contains("customer-dashboard")
      ? "customer"
      : document.body.classList.contains("admin-dashboard")
        ? "admin"
        : null;

  if (!role) return;

  try {
    const response = await fetch("api/account.php?action=session", {
      headers: { "Accept": "application/json" },
      cache: "no-store"
    });
    const result = await response.json();

    if (!response.ok || !result.authenticated || result.role !== role) {
      window.location.replace("index.php");
      return;
    }

    document.querySelectorAll("[data-dashboard-name]").forEach((node) => {
      node.textContent = result.name;
    });
  } catch (error) {
    window.location.replace("index.php");
  }
}

enforceDatabaseSession();
