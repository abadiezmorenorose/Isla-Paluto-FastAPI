const checkoutForm = document.querySelector("[data-checkout-form]");
const checkoutItems = document.querySelector("[data-checkout-items]");
const checkoutSubtotal = document.querySelector("[data-checkout-subtotal]");
const checkoutTotal = document.querySelector("[data-checkout-total]");
const checkoutFeedback = document.querySelector("[data-checkout-feedback]");
const checkoutConfirmation = document.querySelector("[data-checkout-confirmation]");
const checkoutLayout = document.querySelector(".checkout-layout");
const checkoutNotice = document.querySelector(".checkout-main > .dashboard-preview");
const deliveryAreas = ["Dapa", "General Luna", "Del Carmen", "Pilar", "San Isidro", "San Benito", "Sta. Monica", "Burgos", "Socorro"];
const formatPrice = (price) => `₱${price.toLocaleString("en-PH")}`;
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

async function getJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Accept: "application/json", ...(options.headers || {}) },
  });
  const result = await response.json();
  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed (${response.status}).`);
  }
  return result;
}

async function loadCheckout() {
  const session = await getJson("api/account.php?action=session");
  if (!session.authenticated || session.role !== "customer") {
    window.location.replace("index.php");
    return;
  }

  const [profileResult, cartResult] = await Promise.all([
    getJson("api/account.php?action=profile"),
    getJson("api/dashboard.php?action=cart"),
  ]);
  const profile = profileResult.profile;
  const allCartItems = (cartResult.items || []).map((item) => ({
    id: Number(item.product_id),
    name: item.name,
    description: item.description || "",
    category: item.category || "",
    image: item.image || "",
    chef: item.kitchen_name || item.chef_name || "Local Maglutuay",
    price: Number(item.price),
    quantity: Number(item.quantity),
    available: item.product_status === "available" && item.chef_status === "active" && Number(item.accepting_orders) === 1,
  }));
  const searchParams = new URLSearchParams(window.location.search);
  const requestedProductIds = searchParams.get("product_ids");
  const requestedProductId = searchParams.get("product_id");
  let selectedProductIds = null;
  const parseProductIds = (value) => {
    const values = value.split(",");
    if (!values.length || values.some((id) => !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id)))) return null;
    return [...new Set(values.map(Number))];
  };
  if (requestedProductIds !== null) {
    selectedProductIds = parseProductIds(requestedProductIds);
  } else if (requestedProductId !== null) {
    selectedProductIds = parseProductIds(requestedProductId);
  }
  if ((requestedProductIds !== null || requestedProductId !== null) && !selectedProductIds) {
    checkoutFeedback.textContent = "The selected dishes are invalid. Return to your cart and choose them again.";
    checkoutForm.querySelector('[type="submit"]').disabled = true;
    return;
  }
  const selectedProductIdSet = selectedProductIds === null ? null : new Set(selectedProductIds);
  const cart = selectedProductIdSet === null
    ? allCartItems
    : allCartItems.filter((item) => selectedProductIdSet.has(item.id));
  const missingProductIds = selectedProductIds === null
    ? []
    : selectedProductIds.filter((id) => !allCartItems.some((item) => item.id === id));
  const unavailableSelectedItems = cart.filter((item) => !item.available);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  checkoutForm.elements.name.value = profile.name || session.name || "";
  checkoutForm.elements.phone.value = profile.phone || "";
  checkoutForm.elements.area.value = deliveryAreas.includes(profile.area) ? profile.area : "General Luna";
  checkoutForm.elements.address.value = profile.address || "";

  checkoutItems.innerHTML = cart.length
    ? cart.map((item) => `
      <article class="checkout-item">
        ${item.image ? `<img class="checkout-item-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">` : '<span class="checkout-item-image-placeholder" aria-hidden="true">🍲</span>'}
        <div><span class="dashboard-card-label">${escapeHtml(item.chef)}</span><h3>${escapeHtml(item.name)}</h3><span>${escapeHtml(item.category || item.description || "")}</span><span>${item.quantity} × ${formatPrice(item.price)}</span></div>
        <strong>${formatPrice(item.price * item.quantity)}</strong>
      </article>
    `).join("")
    : `<div class="checkout-empty"><h3>${selectedProductIds === null ? "Your cart is empty." : "The selected dishes are no longer in your cart."}</h3><p>${selectedProductIds === null ? "Add dishes from a Maglutuay menu before checking out." : "Return to your cart and choose available dishes."}</p><a class="button button-primary" href="customer-dashboard.php">Return to dashboard</a></div>`;

  checkoutSubtotal.textContent = formatPrice(subtotal);
  checkoutTotal.textContent = formatPrice(subtotal);
  const submitButton = checkoutForm.querySelector('[type="submit"]');
  submitButton.disabled = cart.length === 0 || missingProductIds.length > 0 || unavailableSelectedItems.length > 0;
  if (missingProductIds.length) {
    checkoutFeedback.textContent = "Some selected dishes are no longer in your cart. Return and update your selection.";
  } else if (unavailableSelectedItems.length) {
    checkoutFeedback.textContent = "Some selected dishes are unavailable. Return and update your selection.";
  }
  if (submitButton.disabled) return;

  checkoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(checkoutForm);
    const selectedPayment = formData.get("payment");
    if (selectedPayment !== "COD") {
      checkoutFeedback.textContent = "Cash on Delivery is the only available payment method right now.";
      return;
    }

    const payload = {
      delivery_address: String(formData.get("address") || "").trim(),
      contact_number: String(formData.get("phone") || "").trim(),
      area: String(formData.get("area") || "General Luna"),
      payment_method: "Cash on Delivery",
    };
    if (selectedProductIds !== null) payload.product_ids = selectedProductIds;

    submitButton.disabled = true;
    checkoutFeedback.textContent = "Saving your order to the database…";
    try {
      const result = await getJson("customer/place_order.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const confirmationNumber = result.order_ids.map((id) => `IP-${id}`).join(" · ");
      checkoutLayout.hidden = true;
      checkoutNotice.hidden = true;
      checkoutConfirmation.hidden = false;
      checkoutConfirmation.innerHTML = `
        <span class="checkout-confirmation-icon" aria-hidden="true">✓</span>
        <span class="dashboard-card-label">ORDER SAVED TO DATABASE</span>
        <h2>Thanks, ${escapeHtml(formData.get("name"))}.</h2>
        <p>Your order reference is <strong>${escapeHtml(confirmationNumber)}</strong>.</p>
        <p class="customer-demo-note">Payment: ${escapeHtml(payload.payment_method)} (pending). The Maglutuay can now prepare the order, and an admin can confirm payment after delivery.</p>
        <a class="button button-primary" href="customer-dashboard.php">Return to your dashboard</a>
      `;
    } catch (error) {
      checkoutFeedback.textContent = error.message || "Database connection failed. Your order was not placed.";
      submitButton.disabled = false;
    }
  });
}

loadCheckout().catch((error) => {
  checkoutFeedback.textContent = error.message || "Could not load your database cart.";
  checkoutForm.querySelector('[type="submit"]').disabled = true;
});
