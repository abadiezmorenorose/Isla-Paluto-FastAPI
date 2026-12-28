const accountList = document.querySelector("[data-account-list]");
const accountSearch = document.querySelector("[data-account-search]");
const adminFeedback = document.querySelector("[data-admin-feedback]");
const filterButtons = [...document.querySelectorAll("[data-admin-filter]")];
const accountSection = document.querySelector("[data-admin-account-section]");
const reportsSection = document.querySelector("[data-admin-reports-section]");
const reviewsSection = document.querySelector("[data-admin-reviews-section]");
const chefReportList = document.querySelector("[data-chef-report-list]");
const adminOrderList = document.querySelector("[data-admin-order-list]");
const adminReviewList = document.querySelector("[data-admin-review-list]");
const accountStorageKey = "isla-paluto-accounts";
const orderStorageKey = "isla-paluto-chef-orders";
const reviewStorageKey = "isla-paluto-chef-reviews";
const deliveryAreas = ["Dapa", "General Luna", "Del Carmen", "Pilar", "San Isidro", "San Benito", "Sta. Monica", "Burgos", "Socorro"];
const sampleOrders = [
  { id: "IP-1042", maglutuay: "Marife Angob's Kitchen", customer: "Rose Abadiez", items: [{ dish: { name: "Grahams Delight", price: 120 }, quantity: 1 }], total: 120, status: "New", isSample: true },
  { id: "IP-1031", maglutuay: "Kuya's Jomar Kitchen", customer: "Dianna Gemparo", items: [{ dish: { name: "Sinigang na baboy", price: 120 }, quantity: 1 }], total: 120, status: "Completed", isSample: true },
];
let activeFilter = "all";
let accounts = [];
let orders = [];
let reviews = [];
let reviewLoadError = "";
let editingAccountId = "";

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

function readStoredData() {
  try {
    const savedAccounts = JSON.parse(localStorage.getItem(accountStorageKey) || "[]");
    const hasSavedOrders = localStorage.getItem(orderStorageKey) !== null;
    const savedOrders = JSON.parse(hasSavedOrders ? localStorage.getItem(orderStorageKey) : JSON.stringify(sampleOrders));
    if (!Array.isArray(savedAccounts) || !Array.isArray(savedOrders)) {
      throw new Error("Saved accounts and orders must be lists.");
    }
    accounts = savedAccounts.filter((account) => (
      account
      && typeof account.id === "string"
      && (account.role === "customer" || account.role === "chef")
      && typeof account.name === "string"
      && typeof account.email === "string"
      && ["Active", "Suspended"].includes(account.status)
    ));
    orders = savedOrders.filter((order) => (
      order
      && typeof order.id === "string"
      && typeof order.chef === "string"
      && typeof order.customer === "string"
      && Number.isFinite(order.total)
      && typeof order.status === "string"
      && Array.isArray(order.items)
      && order.items.every((item) => (
        item
        && typeof item.dish?.name === "string"
        && Number.isFinite(item.dish.price)
        && Number.isInteger(item.quantity)
        && item.quantity > 0
      ))
    ));
    try {
      reviews = readReviews();
      reviewLoadError = "";
    } catch (error) {
      console.error("Could not read the saved customer reviews.", error);
      reviews = [];
      reviewLoadError = "Saved reviews could not be read. Review management is unavailable.";
    }
    if (!hasSavedOrders) localStorage.setItem(orderStorageKey, JSON.stringify(orders));
    adminFeedback.textContent = "";
    render();
  } catch (error) {
    console.error("Could not read the local account and order records.", error);
    adminFeedback.textContent = "Saved account or order data could not be read. Admin management is unavailable.";
    accountList.innerHTML = "";
    chefReportList.innerHTML = "";
    adminOrderList.innerHTML = "";
  }
}

function readReviews() {
  const savedReviews = JSON.parse(localStorage.getItem(reviewStorageKey) || "[]");
  if (!Array.isArray(savedReviews) || savedReviews.some((review) => (
    !review
    || typeof review.id !== "string"
    || typeof review.orderId !== "string"
    || typeof review.chef !== "string"
    || typeof review.customer !== "string"
    || typeof review.text !== "string"
    || ![review.overall, review.foodQuality, review.service, review.preparation]
      .every((rating) => Number.isInteger(rating) && rating >= 1 && rating <= 5)
    || !["yes", "no"].includes(review.recommend)
  ))) {
    throw new Error("Saved reviews contain invalid review data.");
  }
  return savedReviews;
}

function formatDate(value) {
  if (typeof value !== "string") return "date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "date unavailable" : date.toLocaleDateString("en-PH");
}

function formatPrice(value) {
  return `₱${Number(value || 0).toLocaleString("en-PH")}`;
}

function ordersForAccount(account) {
  return orders.filter((order) => (
    (order.customerAccountId && order.customerAccountId === account.id)
    || (order.customerEmail && order.customerEmail.toLowerCase() === account.email.toLowerCase())
    || (!order.customerEmail && order.customer.toLowerCase() === account.name.toLowerCase())
  ));
}

function getAccountMetrics(account) {
  const accountOrders = ordersForAccount(account);
  return {
    count: accountOrders.length,
    total: accountOrders
      .filter((order) => order.status !== "Cancelled")
      .reduce((sum, order) => sum + order.total, 0),
  };
}

function renderAccountCard(account) {
  const profile = account.profile || {};
  const metrics = account.role === "customer" ? getAccountMetrics(account) : null;
  const kitchenName = profile.kitchenName || `${account.name}'s Kitchen`;
  const chefKitchenNames = [kitchenName, ...(Array.isArray(profile.previousKitchenNames) ? profile.previousKitchenNames : [])];
  const chefOrders = account.role === "chef" ? orders.filter((order) => chefKitchenNames.includes(order.chef)) : [];
  const chefSales = chefOrders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0);
  const contactInfo = account.role === "customer"
    ? `Phone: ${escapeHtml(profile.phone || "Not provided")} · Area: ${escapeHtml(profile.area || "Not provided")}`
    : `Kitchen: ${escapeHtml(kitchenName)} · Specialty: ${escapeHtml(profile.specialty || "Not provided")}`;
  const details = account.role === "customer"
    ? `<p>${contactInfo}<br>Delivery address: ${escapeHtml(profile.address || "Not provided")}</p><p>Orders: ${metrics.count} · Order total: ${formatPrice(metrics.total)}</p>`
    : `<p>${contactInfo}</p><p>Orders: ${chefOrders.filter((order) => order.status !== "Cancelled").length} · Order value: ${formatPrice(chefSales)}</p>`;
  const statusActions = account.status === "Active"
    ? `<button class="admin-action-button admin-action-secondary" type="button" data-account-action="suspend" data-account-id="${escapeHtml(account.id)}">Suspend dashboard</button>`
    : `<button class="admin-action-button" type="button" data-account-action="activate" data-account-id="${escapeHtml(account.id)}">Reactivate dashboard</button>`;

  return `
    <article class="admin-account-card">
      <div class="admin-account-identity">
        <span class="customer-chef-avatar" aria-hidden="true">${escapeHtml(account.name.charAt(0).toUpperCase())}</span>
        <div><span class="dashboard-card-label">${escapeHtml(account.role)} · joined ${escapeHtml(formatDate(account.createdAt))}</span><h3>${escapeHtml(account.name)}</h3><p>${escapeHtml(account.email)} · Last login: ${escapeHtml(formatDate(account.lastLoginAt))}</p>${details}</div>
      </div>
      <span class="admin-status admin-status-${account.status === "Active" ? "active" : "suspended"}">${escapeHtml(account.status)}</span>
      <div class="admin-account-actions">${statusActions}
        <button class="admin-action-button admin-action-secondary" type="button" data-account-action="edit" data-account-id="${escapeHtml(account.id)}">Edit profile</button>
        <button class="admin-action-button admin-action-remove" type="button" data-account-action="remove" data-account-id="${escapeHtml(account.id)}">Remove</button>
      </div>
      ${editingAccountId === account.id ? renderEditForm(account) : ""}
    </article>
  `;
}

function renderEditForm(account) {
  const profile = account.profile || {};
  const deliveryArea = deliveryAreas.includes(profile.area) ? profile.area : "General Luna";
  const roleFields = account.role === "customer"
    ? `<label>Phone<input name="phone" type="tel" value="${escapeHtml(profile.phone || "")}" maxlength="30" /></label>
       <label>Delivery area<select name="area">${deliveryAreas.map((area) => `<option${area === deliveryArea ? " selected" : ""}>${area}</option>`).join("")}</select></label>
       <label class="admin-edit-wide">Delivery address<input name="address" value="${escapeHtml(profile.address || "")}" maxlength="180" /></label>`
    : `<label>Kitchen name<input name="kitchenName" required value="${escapeHtml(profile.kitchenName || `${account.name}'s Kitchen`)}" maxlength="80" /></label>
       <label>Specialty<input name="specialty" required value="${escapeHtml(profile.specialty || "")}" maxlength="100" /></label>`;
  return `
    <form class="admin-edit-form" data-account-edit="${escapeHtml(account.id)}">
      <label>Display name<input name="name" required value="${escapeHtml(account.name)}" maxlength="80" /></label>
      <label>Email<input name="email" type="email" required value="${escapeHtml(account.email)}" maxlength="120" /></label>
      ${roleFields}
      <div class="admin-edit-actions"><button class="admin-action-button" type="submit">Save profile</button><button class="admin-action-button admin-action-secondary" type="button" data-account-action="cancel-edit" data-account-id="${escapeHtml(account.id)}">Cancel</button></div>
    </form>
  `;
}

function renderAccounts() {
  const query = accountSearch.value.trim().toLowerCase();
  const visibleAccounts = accounts.filter((account) => (
    (activeFilter === "all" || account.role === activeFilter)
    && `${account.name} ${account.email} ${JSON.stringify(account.profile || {})}`.toLowerCase().includes(query)
  ));
  accountList.innerHTML = visibleAccounts.length
    ? visibleAccounts.map(renderAccountCard).join("")
    : `<div class="customer-empty-panel"><span aria-hidden="true">♙</span><h2>${query ? "No matching accounts." : "No accounts to show."}</h2><p>${query ? "Try a different name or email search." : "Customer and Maglutuay registrations will appear here."}</p></div>`;
}

function renderReports() {
  const mappedKitchenNames = new Set();
  const chefs = accounts.filter((account) => account.role === "chef").map((account) => {
    const kitchenNames = [
      account.profile?.kitchenName || `${account.name}'s Kitchen`,
      ...(Array.isArray(account.profile?.previousKitchenNames) ? account.profile.previousKitchenNames : []),
    ];
    kitchenNames.forEach((name) => mappedKitchenNames.add(name));
    const chefOrders = orders.filter((order) => kitchenNames.includes(order.chef));
    return {
      name: kitchenNames[0],
      orders: chefOrders.filter((order) => order.status !== "Cancelled").length,
      sales: chefOrders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0),
      pending: chefOrders.filter((order) => !["Completed", "Cancelled"].includes(order.status)).length,
    };
  });
  orders.filter((order) => !mappedKitchenNames.has(order.chef)).forEach((order) => {
    if (chefs.some((chef) => chef.name === order.chef)) return;
    const chefOrders = orders.filter((item) => item.chef === order.chef);
    chefs.push({
      name: order.chef,
      orders: chefOrders.filter((item) => item.status !== "Cancelled").length,
      sales: chefOrders.filter((item) => item.status !== "Cancelled").reduce((sum, item) => sum + item.total, 0),
      pending: chefOrders.filter((item) => !["Completed", "Cancelled"].includes(item.status)).length,
    });
  });
  chefs.sort((left, right) => right.sales - left.sales || left.name.localeCompare(right.name));

  chefReportList.innerHTML = chefs.length
    ? chefs.map((chef) => `
      <article class="admin-chef-report-card">
        <div><span class="dashboard-card-label">MAGLUTUAY / KITCHEN</span><h3>${escapeHtml(chef.name)}</h3></div>
        <div><span>Orders</span><strong>${chef.orders}</strong></div>
        <div><span>Open</span><strong>${chef.pending}</strong></div>
        <div><span>Order value</span><strong>${formatPrice(chef.sales)}</strong></div>
      </article>
    `).join("")
    : `<p class="customer-empty-note">Maglutuay order summaries will appear when accounts and orders are available.</p>`;

  adminOrderList.innerHTML = orders.length
    ? [...orders].sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || "")).map((order) => {
      const account = accounts.find((item) => item.role === "customer"
        && ((order.customerAccountId && item.id === order.customerAccountId)
          || (order.customerEmail && item.email.toLowerCase() === order.customerEmail.toLowerCase())));
      const profile = account?.profile || {};
      const address = order.address || profile.address || "Not provided";
      const phone = order.phone || profile.phone || "Not provided";
      const area = order.area || profile.area || "Not provided";
      return `
        <article class="admin-order-card">
          <div class="admin-order-details">
            <span class="dashboard-card-label">${order.isSample ? "EXAMPLE DATA · " : ""}ORDER ${escapeHtml(order.id)} · ${escapeHtml(order.createdAt ? formatDate(order.createdAt) : "date unavailable")}</span>
            <h3>${escapeHtml(order.customer)}</h3>
            <p>${escapeHtml(order.customerEmail || "Guest checkout")} · ${escapeHtml(phone)} · ${escapeHtml(area)}</p>
            <p>Delivery: ${escapeHtml(address)}</p>
            <p>Kitchen: <strong>${escapeHtml(order.chef)}</strong> · ${order.items.map((item) => `${escapeHtml(item.quantity)} × ${escapeHtml(item.dish?.name || "Dish")}`).join(", ")}</p>
          </div>
          <div class="admin-order-controls"><strong>${formatPrice(order.total)}</strong><label>Status<select data-admin-order-status="${escapeHtml(order.id)}" aria-label="Order status for ${escapeHtml(order.id)}">${["New", "Preparing", "Ready", "Completed", "Cancelled"].map((status) => `<option${order.status === status ? " selected" : ""}>${status}</option>`).join("")}</select></label><button class="admin-action-button admin-action-remove" type="button" data-delete-order="${escapeHtml(order.id)}" aria-label="Delete order ${escapeHtml(order.id)} for ${escapeHtml(order.customer)}">Delete order</button></div>
        </article>
      `;
    }).join("")
    : `<p class="customer-empty-note">No checkout orders have been recorded yet.</p>`;
}

function renderReviews() {
  if (reviewLoadError) {
    adminReviewList.innerHTML = `<p class="customer-empty-note" role="alert">${escapeHtml(reviewLoadError)}</p>`;
    return;
  }
  adminReviewList.innerHTML = reviews.length
    ? [...reviews].sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || "")).map((review) => `
      <article class="chef-review-card admin-review-card">
        <div class="chef-review-heading">
          <div>
            <span class="dashboard-card-label">${escapeHtml(review.customer)} · ORDER ${escapeHtml(review.orderId)}</span>
            <strong>${escapeHtml(review.overall)}/5 ★ · ${escapeHtml(review.chef)}</strong>
          </div>
          <span>${review.recommend === "yes" ? "Would recommend" : "Would not recommend"}</span>
        </div>
        <p>${escapeHtml(review.text)}</p>
        <div class="chef-review-breakdown">
          <span>Food quality <strong>${escapeHtml(review.foodQuality)}/5</strong></span>
          <span>Maglutuay's service <strong>${escapeHtml(review.service)}/5</strong></span>
          <span>Preparation &amp; delivery <strong>${escapeHtml(review.preparation)}/5</strong></span>
        </div>
        <div class="admin-review-actions">
          <small>${escapeHtml(formatDate(review.createdAt))}${review.customerEmail ? ` · ${escapeHtml(review.customerEmail)}` : ""}</small>
          <button class="admin-action-button admin-action-remove" type="button" data-review-action="delete" data-review-id="${escapeHtml(review.id)}" aria-label="Delete review by ${escapeHtml(review.customer)} for ${escapeHtml(review.chef)}">Delete review</button>
        </div>
      </article>
    `).join("")
    : `<p class="customer-empty-note">No customer reviews have been submitted yet.</p>`;
}

function render() {
  document.querySelector("[data-account-total]").textContent = String(accounts.length);
  document.querySelector("[data-chef-total]").textContent = String(accounts.filter((account) => account.role === "chef").length);
  document.querySelector("[data-active-total]").textContent = String(accounts.filter((account) => account.status === "Active").length);
  document.querySelector("[data-suspended-total]").textContent = String(accounts.filter((account) => account.status === "Suspended").length);
  document.querySelector("[data-order-total]").textContent = String(orders.filter((order) => order.status !== "Cancelled").length);
  document.querySelector("[data-sales-total]").textContent = formatPrice(
    orders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0),
  );
  document.querySelector("[data-review-total]").textContent = String(reviews.length);
  document.querySelector("[data-account-heading]").textContent = activeFilter === "all"
    ? "All accounts"
    : `${activeFilter === "Maglutuay" ? "Maglutuay" : "Customer"} accounts`;
  const reportsActive = activeFilter === "reports";
  const reviewsActive = activeFilter === "reviews";
  accountSection.hidden = reportsActive || reviewsActive;
  reportsSection.hidden = !reportsActive;
  reviewsSection.hidden = !reviewsActive;
  renderAccounts();
  renderReports();
  renderReviews();
}

function saveData(successMessage) {
  try {
    localStorage.setItem(accountStorageKey, JSON.stringify(accounts));
    localStorage.setItem(orderStorageKey, JSON.stringify(orders));
    adminFeedback.textContent = successMessage;
    render();
  } catch (error) {
    console.error("Could not save admin account or order changes.", error);
    adminFeedback.textContent = "The changes could not be saved in this browser.";
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.adminFilter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      if (selected) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    render();
  });
});

accountSearch.addEventListener("input", renderAccounts);

accountList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const actionButton = target.closest("[data-account-action]");
  if (!actionButton) return;
  const account = accounts.find((item) => item.id === actionButton.dataset.accountId);
  if (!account) {
    adminFeedback.textContent = "That account is no longer in the saved list. Refresh and try again.";
    return;
  }
  switch (actionButton.dataset.accountAction) {
    case "activate":
      account.status = "Active";
      break;
    case "suspend":
      account.status = "Suspended";
      break;
    case "edit":
      editingAccountId = account.id;
      renderAccounts();
      return;
    case "cancel-edit":
      editingAccountId = "";
      renderAccounts();
      return;
    case "remove":
      if (!window.confirm(`Remove the account for ${account.name}?`)) return;
      accounts = accounts.filter((item) => item.id !== account.id);
      editingAccountId = "";
      break;
    default:
      adminFeedback.textContent = "That account action is not supported.";
      return;
  }
  saveData("Account update saved in this browser.");
});

accountList.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches("[data-account-edit]")) return;
  event.preventDefault();
  const account = accounts.find((item) => item.id === form.dataset.accountEdit);
  if (!account) {
    adminFeedback.textContent = "That account is no longer in the saved list. Refresh and try again.";
    return;
  }
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!name || !email) {
    adminFeedback.textContent = "Enter both a display name and email address.";
    return;
  }
  const duplicate = accounts.some((item) => (
    item.id !== account.id && item.role === account.role && item.email.toLowerCase() === email
  ));
  if (duplicate) {
    adminFeedback.textContent = `Another ${account.role} account already uses that email.`;
    return;
  }
  account.name = name;
  account.email = email;
  account.profile = account.profile || {};
  if (account.role === "customer") {
    account.profile.phone = String(formData.get("phone") || "").trim();
    account.profile.area = String(formData.get("area") || "").trim();
    account.profile.address = String(formData.get("address") || "").trim();
  } else {
    const kitchenName = String(formData.get("kitchenName") || "").trim();
    const specialty = String(formData.get("specialty") || "").trim();
    if (!kitchenName || !specialty) {
      adminFeedback.textContent = "Maglutuay profiles need both a kitchen name and specialty.";
      return;
    }
    const previousKitchenName = account.profile.kitchenName || `${account.name}'s Kitchen`;
    if (previousKitchenName !== kitchenName) {
      const previousNames = Array.isArray(account.profile.previousKitchenNames)
        ? account.profile.previousKitchenNames
        : [];
      account.profile.previousKitchenNames = [...new Set([...previousNames, previousKitchenName])];
    }
    account.profile.kitchenName = kitchenName;
    account.profile.specialty = specialty;
  }
  editingAccountId = "";
  saveData("Profile saved. The updated details will appear on the account dashboard at next login or refresh.");
});

adminOrderList.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement) || !target.matches("[data-admin-order-status]")) return;
  const order = orders.find((item) => item.id === target.dataset.adminOrderStatus);
  if (!order) {
    adminFeedback.textContent = "That order is no longer in the saved list. Refresh and try again.";
    return;
  }
  order.status = target.value;
  saveData("Order status updated in this browser.");
});

adminOrderList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const deleteButton = target.closest("[data-delete-order]");
  if (!deleteButton) return;
  const order = orders.find((item) => item.id === deleteButton.dataset.deleteOrder);
  if (!order) {
    adminFeedback.textContent = "That order is no longer in the saved list. Refresh and try again.";
    return;
  }
  if (!window.confirm(`Delete order ${order.id} for ${order.customer}? This cannot be undone.`)) return;
  orders = orders.filter((item) => item.id !== order.id);
  saveData(`Order ${order.id} deleted from this browser.`);
});

adminReviewList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const deleteButton = target.closest('[data-review-action="delete"]');
  if (!deleteButton) return;
  if (reviewLoadError) {
    adminFeedback.textContent = "Reviews cannot be managed until the saved review data can be read.";
    return;
  }
  try {
    const latestReviews = readReviews();
    const review = latestReviews.find((item) => item.id === deleteButton.dataset.reviewId);
    if (!review) {
      reviews = latestReviews;
      render();
      adminFeedback.textContent = "That review is no longer in the saved list. Refresh and try again.";
      return;
    }
    if (!window.confirm(`Delete the review by ${review.customer} for ${review.chef}? This removes it from customer and Maglutuay dashboards.`)) return;
    reviews = latestReviews.filter((item) => item.id !== review.id);
    localStorage.setItem(reviewStorageKey, JSON.stringify(reviews));
    reviewLoadError = "";
    adminFeedback.textContent = "Review deleted from this browser and removed from customer and Maglutuay dashboards.";
    render();
  } catch (error) {
    console.error("Could not delete the customer review.", error);
    adminFeedback.textContent = "The review could not be deleted. Check browser storage and try again.";
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === accountStorageKey || event.key === orderStorageKey || event.key === reviewStorageKey) readStoredData();
});

readStoredData();
