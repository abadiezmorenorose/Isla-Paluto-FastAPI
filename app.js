const dishes = [];

const grid = document.querySelector("#dish-grid");
const cartDrawer = document.querySelector(".cart-drawer");
const backdrop = document.querySelector(".drawer-backdrop");
const cartItems = document.querySelector(".cart-items");
const cartButton = document.querySelector(".cart-button");
const cartCount = document.querySelector(".cart-count");
const drawerCount = document.querySelector(".drawer-count");
const cartEmpty = document.querySelector(".cart-empty");
const cartCheckout = document.querySelector(".cart-checkout");
const toast = document.querySelector(".toast");
const authDialog = document.querySelector(".auth-dialog");
const bookingDialog = document.querySelector(".booking-dialog");
const bookingForm = document.querySelector(".booking-form");
const maglutuayList = document.querySelector("[data-maglutuay-list]");
const authTitle = document.querySelector("#auth-title");
const authForm = document.querySelector(".auth-form");
const authNameField = document.querySelector(".auth-name-field");
const authFeedback = document.querySelector(".auth-feedback");
const authSubmit = document.querySelector(".auth-submit");
const authPolicySection = authForm.querySelector(".auth-policy");
const authPolicyCheckbox = authForm.querySelector('[name="policy_accept"]');
const authPolicyHeading = authForm.querySelector("[data-auth-policy-heading]");
const authPolicyLink = authForm.querySelector("[data-auth-policy-link]");
const passwordField = authForm.querySelector('[name="password"]');
const passwordToggle = authForm.querySelector("[data-password-toggle]");
const passwordSlash = passwordToggle.querySelector("[data-password-slash]");
const cart = new Map();
let accountSession = null;
let toastTimer;
let authRole = "customer";
let authMode = "signup";
let maglutuays = [];
let selectedMaglutuay = null;
let bookingAvailabilityRequest = 0;

const formatPrice = (price) => `₱${price.toLocaleString("en-PH")}`;
const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
const formatBookingDate = (date) => new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date(`${date}T00:00:00`));

function renderMaglutuays() {
  maglutuayList.innerHTML = maglutuays.length ? maglutuays.map((maglutuay) => {
    const bookedDates = Array.isArray(maglutuay.booked_dates) ? maglutuay.booked_dates : [];
    const name = maglutuay.kitchen_name || maglutuay.name;
    const rate = Number(maglutuay.daily_rate);
    return `
      <article class="maglutuay-card">
        <div class="maglutuay-card-head">
          ${maglutuay.profile_image
            ? `<img class="maglutuay-photo" src="${escapeHtml(maglutuay.profile_image)}" alt="Profile photo for ${escapeHtml(name)}" loading="lazy" />`
            : `<span class="maglutuay-avatar" aria-hidden="true">${escapeHtml(name.charAt(0).toUpperCase())}</span>`}
          <div><h3>${escapeHtml(name)}</h3><p>Maglutuay ${maglutuay.name && maglutuay.name !== name ? `· ${escapeHtml(maglutuay.name)}` : ""}</p></div>
        </div>
        <p>${escapeHtml(maglutuay.specialty || "Local island cooking")}${maglutuay.area ? ` · ${escapeHtml(maglutuay.area)}` : ""}</p>
        <strong class="maglutuay-rate">${rate > 0 ? `${formatPrice(rate)} / day` : "Daily rate not set"}</strong>
        <p class="maglutuay-booked-dates">${bookedDates.length
          ? `Unavailable (already booked): ${bookedDates.map(formatBookingDate).join(", ")}`
          : "No upcoming bookings. Choose a date to request a booking."}</p>
        <button class="button button-primary" type="button" data-book-chef="${Number(maglutuay.id)}"${rate <= 0 ? " disabled" : ""}>Book for a celebration <span aria-hidden="true">→</span></button>
      </article>`;
  }).join("") : '<p class="menu-empty-note">No Maglutuay are listed yet.</p>';
}

function showBookingDialog(chefId, draft = {}) {
  selectedMaglutuay = maglutuays.find((item) => Number(item.id) === Number(chefId));
  if (!selectedMaglutuay) {
    showToast("This Maglutuay is no longer available.");
    return;
  }
  const dateField = bookingForm.elements.booking_date;
  const today = new Date();
  dateField.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  bookingForm.elements.chef_id.value = String(selectedMaglutuay.id);
  dateField.value = draft.date || "";
  bookingForm.elements.celebration_details.value = draft.details || "";
  bookingDialog.querySelector("#booking-title").textContent = `Book ${selectedMaglutuay.kitchen_name || selectedMaglutuay.name}`;
  bookingDialog.querySelector("[data-booking-rate]").textContent = `${formatPrice(Number(selectedMaglutuay.daily_rate))} per day`;
  bookingDialog.querySelector("[data-booking-feedback]").textContent = "";
  bookingDialog.querySelector("[data-booking-feedback]").dataset.state = "";
  updateBookingPrice();
  bookingDialog.showModal();
}

function requestMaglutuayBooking(chefId, draft = {}) {
  if (!accountSession || accountSession.role !== "customer") {
    sessionStorage.setItem("isla-paluto-pending-booking", JSON.stringify({ chefId: Number(chefId), ...draft }));
    authRole = "customer";
    authMode = "login";
    renderAuthDialog();
    authDialog.showModal();
    authForm.querySelector("input:not([type='hidden'])").focus();
    return;
  }
  showBookingDialog(chefId, draft);
}

async function updateBookingPrice() {
  if (!selectedMaglutuay) return;
  const requestId = ++bookingAvailabilityRequest;
  const date = bookingForm.elements.booking_date.value;
  const availability = bookingDialog.querySelector("[data-booking-availability]");
  const total = bookingDialog.querySelector("[data-booking-total]");
  const submit = bookingDialog.querySelector(".booking-submit");
  const chefId = Number(selectedMaglutuay.id);
  if (!date) {
    availability.dataset.state = "";
    availability.textContent = "Choose a date to check availability.";
    total.textContent = "";
    submit.disabled = true;
    return;
  }

  availability.dataset.state = "checking";
  availability.textContent = "Checking this date for the selected Maglutuay…";
  total.textContent = "";
  submit.disabled = true;
  try {
    const response = await fetch(
      `api/maglutuay.php?action=availability&chef_id=${encodeURIComponent(chefId)}&booking_date=${encodeURIComponent(date)}`,
      { cache: "no-store", headers: { Accept: "application/json" } }
    );
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || "Could not check date availability.");
    }
    if (requestId !== bookingAvailabilityRequest
      || Number(selectedMaglutuay?.id) !== chefId
      || bookingForm.elements.booking_date.value !== date) return;
    availability.dataset.state = result.available ? "available" : "unavailable";
    availability.textContent = result.available
      ? "This date is available with this Maglutuay."
      : "This date is already booked with this Maglutuay and is not available.";
    total.textContent = result.available
      ? `Total for 1 day: ${formatPrice(Number(selectedMaglutuay.daily_rate))}`
      : "";
    submit.disabled = !result.available;
  } catch (error) {
    if (requestId !== bookingAvailabilityRequest) return;
    availability.dataset.state = "error";
    availability.textContent = `Could not check this date: ${error.message}`;
    total.textContent = "";
    submit.disabled = true;
  }
}

function renderDishes() {
  grid.innerHTML = dishes.length ? dishes.slice(0, 4).map((dish) => `
    <article class="dish-card">
      <div class="dish-photo-wrap">
        ${dish.image ? `<img class="dish-photo" src="${escapeHtml(dish.image)}" alt="${escapeHtml(dish.alt)}" loading="lazy" />` : ""}
        <span class="dish-tag">${escapeHtml(dish.label)}</span>
        <button class="favorite-button" type="button" aria-label="Add ${escapeHtml(dish.name)} to favorites" aria-pressed="false">♡</button>
      </div>
      <div class="dish-info">
        <div class="dish-meta"><span class="cook-name"><span class="cook-dot"></span>${escapeHtml(dish.cook)}</span><span class="dish-rating"><span>★</span> ${escapeHtml(dish.rating)}</span></div>
        <h3>${escapeHtml(dish.name)}</h3>
        <p class="dish-description">${escapeHtml(dish.description)}</p>
        <span class="food-status dish-availability ${dish.canOrder ? "is-available" : "is-unavailable"}">${escapeHtml(dish.availability)}</span>
      </div>
    </article>
  `).join("") : '<p class="menu-empty-note">No dishes are available right now.</p>';
}

function updateCart() {
  const totalItems = [...cart.values()].reduce((total, item) => total + item.quantity, 0);
  const subtotal = [...cart.values()].reduce((total, item) => total + item.dish.price * item.quantity, 0);
  if (cartCount) cartCount.textContent = totalItems;
  drawerCount.textContent = `(${totalItems})`;
  cartEmpty.classList.toggle("is-visible", totalItems === 0);
  cartCheckout.hidden = totalItems === 0;
  const unavailable = [...cart.values()].some((item) => !item.available);
  const checkoutButton = cartCheckout.querySelector(".checkout-button");
  if (checkoutButton) checkoutButton.disabled = unavailable;

  cartItems.innerHTML = [...cart.values()].map(({ dish, quantity }) => `
    <article class="cart-row">
      ${dish.image ? `<img src="${escapeHtml(dish.image)}" alt="" />` : ""}
      <div>
        <h3>${escapeHtml(dish.name)}</h3>
        <span class="cart-row-price">${formatPrice(dish.price)} / serving</span>
        ${cart.get(dish.id).available ? "" : '<span class="cart-row-warning">Currently unavailable</span>'}
        <div class="quantity-control" aria-label="Quantity for ${escapeHtml(dish.name)}">
          <button type="button" data-quantity="${escapeHtml(dish.id)}" data-change="-1" aria-label="Remove one ${escapeHtml(dish.name)}">−</button>
          <span>${quantity}</span>
          <button type="button" data-quantity="${escapeHtml(dish.id)}" data-change="1" aria-label="Add one ${escapeHtml(dish.name)}">+</button>
        </div>
      </div>
      <span class="cart-line-total">${formatPrice(dish.price * quantity)}</span>
    </article>
  `).join("");

  cartCheckout.querySelector(".subtotal-row strong").textContent = formatPrice(subtotal);
}

async function saveHomeCartQuantity(productId, quantity) {
  const form = new FormData();
  form.set("action", "cart_update");
  form.set("product_id", productId);
  form.set("quantity", String(quantity));
  const response = await fetch("api/dashboard.php", { method: "POST", body: form, headers: { Accept: "application/json" } });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.message || "Could not save your cart.");
}

function requestCustomerLogin() {
  authRole = "customer";
  authMode = "login";
  renderAuthDialog();
  authDialog.showModal();
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
  document.body.classList.add("drawer-visible");
  cartDrawer.querySelector(".close-drawer").focus();
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
  document.body.classList.remove("drawer-visible");
  if (cartButton) cartButton.focus();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

const accessNotice = sessionStorage.getItem("isla-paluto-access-notice");
if (accessNotice) {
  sessionStorage.removeItem("isla-paluto-access-notice");
  showToast(accessNotice);
}

function renderAuthDialog() {
  const roleName = authRole === "chef" ? "Maglutuay" : "customer";
  const isSignup = authMode === "signup";
  authTitle.textContent = `${isSignup ? "Create your" : "Welcome back,"} ${roleName} account`;
  authNameField.hidden = !isSignup;
  authNameField.querySelector("input").required = isSignup;
  authPolicySection.hidden = !isSignup;
  authPolicyCheckbox.checked = false;
  authPolicyCheckbox.required = isSignup;
  const policyLabel = authRole === "chef" ? "Maglutuay Policy" : "Customer Policy";
  authPolicyHeading.textContent = `${roleName.charAt(0).toUpperCase()}${roleName.slice(1)} policy`;
  authPolicyLink.href = authRole === "chef" ? "chef-policy.php" : "customer-policy.php";
  authPolicyLink.textContent = policyLabel;
  passwordField.autocomplete = isSignup ? "new-password" : "current-password";
  authSubmit.innerHTML = `${isSignup ? "Create account" : "Log in"} <span aria-hidden="true">→</span>`;
  authFeedback.textContent = "Accounts are securely stored in the Isla Paluto database.";
  document.querySelectorAll("[data-auth-dialog-role]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.authDialogRole === authRole));
  });
  document.querySelectorAll("[data-auth-dialog-mode]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.authDialogMode === authMode));
  });
}

passwordToggle.addEventListener("click", () => {
  const showPassword = passwordField.type === "password";
  passwordField.type = showPassword ? "text" : "password";
  passwordToggle.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
  passwordToggle.setAttribute("aria-pressed", String(showPassword));
  passwordSlash.hidden = showPassword;
});

document.querySelectorAll("[data-auth-role][data-auth-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    authRole = button.dataset.authRole;
    authMode = button.dataset.authMode;
    passwordField.type = "password";
    passwordToggle.setAttribute("aria-label", "Show password");
    passwordToggle.setAttribute("aria-pressed", "false");
    passwordSlash.hidden = false;
    renderAuthDialog();
    authDialog.showModal();
    authForm.querySelector("input:not([type='hidden'])").focus();
  });
});

document.querySelector(".auth-close").addEventListener("click", () => authDialog.close());
document.querySelectorAll("[data-auth-dialog-role]").forEach((button) => {
  button.addEventListener("click", () => {
    authRole = button.dataset.authDialogRole;
    renderAuthDialog();
  });
});
document.querySelectorAll("[data-auth-dialog-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    authMode = button.dataset.authDialogMode;
    renderAuthDialog();
  });
});
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = authForm.elements.email.value.trim();
  const name = authMode === "signup" ? authForm.elements.name.value.trim() : "";
  const password = authForm.elements.password.value;
  const form = new FormData();

  form.set("action", authMode === "signup" ? "register" : "login");
  form.set("role", authRole);
  form.set("email", email);
  form.set("password", password);
  if (authMode === "signup") {
    form.set("name", name);
    form.set("policy_accept", authPolicyCheckbox.checked ? "1" : "0");
    form.set("policy_role", authRole);
  }

  authSubmit.disabled = true;
  authFeedback.textContent = "Connecting to Isla Paluto…";

  try {
    const response = await fetch("api/account.php", {
      method: "POST",
      body: form,
      headers: { "Accept": "application/json" },
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      authFeedback.textContent = result.message || "Unable to access your account.";
      authSubmit.disabled = false;
      return;
    }

    if (authMode === "signup") {
      const loginData = new FormData();
      loginData.set("action", "login");
      loginData.set("role", authRole);
      loginData.set("email", email);
      loginData.set("password", password);
      const loginResponse = await fetch("api/account.php", {
        method: "POST",
        body: loginData,
        headers: { "Accept": "application/json" },
      });
      const loginResult = await loginResponse.json();
      if (!loginResponse.ok || !loginResult.success) {
        authFeedback.textContent = loginResult.message || "Account created. Please log in.";
        authSubmit.disabled = false;
        return;
      }
    }

    if (sessionStorage.getItem("isla-paluto-pending-booking") && authRole === "customer") {
      window.location.href = "index.php#maglutuay";
    } else {
      window.location.href = authRole === "chef"
        ? "maglutuay-dashboard.php"
        : authRole === "admin"
          ? "admin-dashboard.php"
          : "customer-dashboard.php";
    }
  } catch (error) {
    console.error(error);
    authFeedback.textContent = "Database connection failed. Check MySQL and try again.";
    authSubmit.disabled = false;
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) closeCart();
});

grid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest(".favorite-button");
  if (favoriteButton) {
    const isFavorite = favoriteButton.getAttribute("aria-pressed") !== "true";
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
    favoriteButton.classList.toggle("is-favorite", isFavorite);
    favoriteButton.textContent = isFavorite ? "♥" : "♡";
  }
});

maglutuayList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-book-chef]");
  if (button && !button.disabled) requestMaglutuayBooking(button.dataset.bookChef);
});
bookingDialog.querySelector(".booking-close").addEventListener("click", () => bookingDialog.close());
bookingForm.elements.booking_date.addEventListener("input", updateBookingPrice);
bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const chefId = bookingForm.elements.chef_id.value;
  const date = bookingForm.elements.booking_date.value;
  const details = bookingForm.elements.celebration_details.value.trim();
  const feedback = bookingDialog.querySelector("[data-booking-feedback]");
  if (!accountSession || accountSession.role !== "customer") {
    requestMaglutuayBooking(chefId, { date, details });
    bookingDialog.close();
    return;
  }
  if (!date) {
    updateBookingPrice();
    return;
  }
  await updateBookingPrice();
  if (bookingDialog.querySelector("[data-booking-availability]").dataset.state !== "available") return;

  const form = new FormData();
  form.set("chef_id", chefId);
  form.set("booking_date", date);
  form.set("celebration_details", details);
  const submit = bookingDialog.querySelector(".booking-submit");
  submit.disabled = true;
  feedback.textContent = "Sending your booking request…";
  feedback.dataset.state = "";
  try {
    const response = await fetch("api/maglutuay.php", {
      method: "POST",
      body: form,
      headers: { Accept: "application/json" },
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "The booking could not be completed.");
    feedback.textContent = `${result.message} Daily rate: ${formatPrice(Number(result.daily_rate))}.`;
    feedback.dataset.state = "success";
    await loadMaglutuays();
    updateBookingPrice();
  } catch (error) {
    feedback.textContent = error.message || "The booking could not be completed.";
    feedback.dataset.state = "error";
    await loadMaglutuays();
  } finally {
    updateBookingPrice();
  }
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const id = button.dataset.quantity;
  const current = cart.get(id);
  if (!current) return;
  const nextQuantity = current.quantity + Number(button.dataset.change);
  saveHomeCartQuantity(id, Math.max(0, nextQuantity)).then(() => {
    if (nextQuantity <= 0) cart.delete(id);
    else cart.set(id, { ...current, quantity: nextQuantity });
    updateCart();
  }).catch((error) => showToast(error.message));
});

if (cartButton) cartButton.addEventListener("click", openCart);
document.querySelector(".close-drawer").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.querySelector(".continue-shopping").addEventListener("click", () => {
  closeCart();
  document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
});
document.querySelector(".checkout-button").addEventListener("click", async () => {
  if (!accountSession || accountSession.role !== "customer") {
    requestCustomerLogin();
    return;
  }
  if (!cart.size) {
    showToast("Add a dish before checkout.");
    return;
  }
  try {
    window.location.href = "checkout.php";
  } catch (error) {
    showToast("Could not connect to the database.");
  }
});

const menuToggle = document.querySelector(".menu-toggle");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  document.querySelector(".main-nav").classList.toggle("is-open", !isOpen);
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".main-nav").classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

async function loadDatabaseDishes() {
  try {
    const [sessionResponse, response] = await Promise.all([
      fetch("api/account.php?action=session", { headers: { Accept: "application/json" } }),
      fetch("api/products.php", { headers: { Accept: "application/json" } }),
    ]);
    accountSession = await sessionResponse.json();
    const result = await response.json();
    if (!sessionResponse.ok || !response.ok || !result.success || !Array.isArray(result.items)) throw new Error("Product API failed");

    dishes.splice(0, dishes.length, ...result.items.map((product) => ({
        id: String(product.id),
        name: product.product_name,
        chef_id: Number(product.chef_id),
        cook: product.chef_name || product.kitchen_name || "Maglutuay",
        category: product.category || "Island food",
        label: "Database menu",
        canOrder: product.status === "available" && product.chef_status === "active" && Number(product.accepting_orders) === 1,
        availability: product.status !== "available"
          ? "Unavailable"
          : product.chef_status === "active" && Number(product.accepting_orders) === 1
            ? "Available"
            : "Orders paused",
        price: Number(product.price),
        rating: "4.9",
        description: product.description || "Freshly prepared local food.",
        image: product.image || "",
        alt: product.product_name,
      })));
    if (accountSession.authenticated && accountSession.role === "customer") {
      const cartResponse = await fetch("api/dashboard.php?action=cart", { headers: { Accept: "application/json" } });
      const cartResult = await cartResponse.json();
      if (!cartResponse.ok || !cartResult.success) throw new Error(cartResult.message || "Could not load your database cart.");
      cartResult.items.forEach((item) => {
        const dish = dishes.find((product) => String(product.id) === String(item.product_id)) || {
          id: String(item.product_id),
          name: item.name,
          cook: item.kitchen_name || item.chef_name || "Maglutuay",
          category: item.category || "Island food",
          label: "Database menu",
          price: Number(item.price),
          rating: "—",
          description: item.description || "",
          image: item.image || "",
          alt: item.name,
          chef_id: Number(item.chef_id),
        };
        cart.set(dish.id, {
          dish,
          quantity: Number(item.quantity),
          available: item.product_status === "available" && item.chef_status === "active" && Number(item.accepting_orders) === 1,
        });
      });
    }
  } catch (error) {
    console.error("Could not load database dishes.", error);
    showToast(error.message || "Could not load dishes from the database.");
  }
  await loadMaglutuays();
  renderDishes();
  updateCart();
}

async function loadMaglutuays() {
  try {
    const response = await fetch("api/maglutuay.php", { cache: "no-store", headers: { Accept: "application/json" } });
    const result = await response.json();
    if (!response.ok || !result.success || !Array.isArray(result.items)) {
      throw new Error(result.message || "Maglutuay could not be loaded.");
    }
    maglutuays = result.items;
    if (selectedMaglutuay) {
      selectedMaglutuay = maglutuays.find((item) => Number(item.id) === Number(selectedMaglutuay.id)) || selectedMaglutuay;
    }
    renderMaglutuays();
    if (bookingDialog.open) updateBookingPrice();
    const pending = sessionStorage.getItem("isla-paluto-pending-booking");
    if (pending && accountSession?.authenticated && accountSession.role === "customer") {
      sessionStorage.removeItem("isla-paluto-pending-booking");
      try {
        const draft = JSON.parse(pending);
        showBookingDialog(draft.chefId, draft);
      } catch (error) {
        console.error("Could not restore the pending celebration booking.", error);
      }
    }
  } catch (error) {
    console.error("Could not load Maglutuay.", error);
    maglutuayList.innerHTML = `<p class="menu-empty-note" role="alert">${escapeHtml(error.message || "Maglutuay could not be loaded.")}</p>`;
  }
}

loadDatabaseDishes();
