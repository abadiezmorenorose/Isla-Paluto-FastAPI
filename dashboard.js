const dashboardNames = document.querySelectorAll("[data-dashboard-name]");
const signOutButton = document.querySelector("[data-sign-out]");

function getSignedInAccount() {
  const email = sessionStorage.getItem("isla-paluto-email");
  const role = sessionStorage.getItem("isla-paluto-role");
  if (!email || !role) return null;
  const accounts = JSON.parse(localStorage.getItem("isla-paluto-accounts") || "[]");
  if (!Array.isArray(accounts)) throw new Error("Saved accounts are not a list.");
  const accountId = sessionStorage.getItem("isla-paluto-account-id");
  return accounts.find((account) => account && account.role === role && account.id === accountId)
    || accounts.find((account) => (
      account && account.role === role && account.email?.toLowerCase() === email.toLowerCase()
    ))
    || null;
}

function updateSignedInAccount(update) {
  try {
    const accounts = JSON.parse(localStorage.getItem("isla-paluto-accounts") || "[]");
    if (!Array.isArray(accounts)) throw new Error("Saved accounts are not a list.");
    const account = accounts.find((item) => (
      item
      && item.role === sessionStorage.getItem("isla-paluto-role")
      && (item.id === sessionStorage.getItem("isla-paluto-account-id")
        || item.email?.toLowerCase() === (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase())
    ));
    if (!account) return false;
    update(account);
    localStorage.setItem("isla-paluto-accounts", JSON.stringify(accounts));
    return true;
  } catch (error) {
    console.error("Could not save the local account profile.", error);
    return false;
  }
}

function redirectInactiveAccount() {
  const role = document.body.classList.contains("chef-dashboard")
    ? "chef"
    : document.body.classList.contains("customer-dashboard") ? "customer" : "";
  const email = sessionStorage.getItem("isla-paluto-email");
  if (!role || !email) return;
  try {
    const account = getSignedInAccount();
    const accountId = sessionStorage.getItem("isla-paluto-account-id");
    if ((accountId && !account) || (account && account.status !== "Active")) {
      sessionStorage.setItem(
        "isla-paluto-access-notice",
        !account
          ? "This account is no longer available. Sign up again or contact the Isla Paluto admin."
          : "This account is suspended. Contact the Isla Paluto admin.",
      );
      document.body.hidden = true;
      window.location.replace("index.php");
    }
  } catch (error) {
    console.error("Could not verify the local account status.", error);
  }
}

redirectInactiveAccount();
window.addEventListener("storage", (event) => {
  if (event.key === "isla-paluto-accounts") redirectInactiveAccount();
});
let signedInAccount = null;
try {
  signedInAccount = getSignedInAccount();
} catch (error) {
  console.error("Could not load the local account profile.", error);
}
if (signedInAccount) {
  sessionStorage.setItem("isla-paluto-account-id", signedInAccount.id);
  sessionStorage.setItem("isla-paluto-name", signedInAccount.name);
  sessionStorage.setItem("isla-paluto-email", signedInAccount.email);
  if (signedInAccount.role === "chef") {
    sessionStorage.setItem("isla-paluto-kitchen-name", signedInAccount.profile?.kitchenName || `${signedInAccount.name}'s Kitchen`);
    sessionStorage.setItem("isla-paluto-kitchen-specialty", signedInAccount.profile?.specialty || "Seafood & island favorites");
  } else {
    sessionStorage.setItem("isla-paluto-area", signedInAccount.profile?.area || "General Luna");
  }
}

dashboardNames.forEach((element) => {
  element.textContent = sessionStorage.getItem("isla-paluto-name") || "Island friend";
});

signOutButton.addEventListener("click", async () => {
  const form = new FormData();
  form.set("action", "logout");
  try {
    await fetch("api/account.php", {
      method: "POST",
      body: form,
      headers: { "Accept": "application/json" }
    });
  } finally {
    sessionStorage.clear();
    localStorage.removeItem("isla-paluto-checkout-cart");
    window.location.href = "index.php";
  }
});

const customerDashboard = document.querySelector(".customer-dashboard");

if (customerDashboard) {
  const chefs = [
    {
      id: "Marife Angob",
      name: "Marife Angob's Kitchen",
      location: "Tigasao, San Isidro",
      specialty: "Deserts (Graham, Esaghetti, Tapioca)",
      description: "Home-cooked seafood inspired by the morning's catch.",
      dishes: [
        { id: "grahams", name: "Grahams Deligth", category: "Desserts (Panghimagas)", price: 100, description: "Creamy and crunchy grahams dessert", image: "assets/images for chefs menus/Grahams Deligth.jpg" },
        { id: "espaghetti", name: "Sweet Espaghetti", category: "Desserts (Panghimagas)", price: 500, description: "Classic sweet espaghetti with a twist.", image: "assets/images for chefs menus/Sweet Espaghetti.jpg" },
        { id: "tapioca", name: "Tapioca Special", category: "Desserts (Panghimagas)", price: 50, description: "Soft and creamy tapioca dessert.", image: "assets/images for chefs menus/Tapioca Special.jpg" },
      ],
    },
    {
      id: "Arlene Moreno",
      name: "Arlene Moreno's Gulay Corner",
      location: "Mabuhay, Sta. Monica",
      specialty: "Vegatables (Gulay) - Ginataang Langka, Ginisang Dabong, Ginisang Ampalaya with Egg etc.",
      description: "Fresh and healthy home-cooked vagetable dishes, full of natural flavors and local ingredients.",
      dishes: [
        { id: "ginataang-langka", name: "Ginataang Langka", category: "Vegetables (Gulay)", price: 35, description: "Creamy coconut milk with young jackfruit.", image: "assets/images for chefs menus/Ginataang Langka.jpg" },
        { id: "ginisang-kalabasa", name: "Ginisang Kalabasa", category: "Vegetables (Gulay)", price: 60, description: "Tender squash sauteed with garlic, oinios, and tomatoes, cooked until soft and flavorful.", image: "assets/images for chefs menus/Ginisang Kalabasa.jpg" },
         { id: "ampalaya-egg", name: "Ginisang Ampalaya with egg", category: "Vegetables (Gulay)", price: 40, description: "Bitter gourd with egg and vagetables.", image: "assets/images for chefs menus/Ginisang Ampalaya with egg.jpg" },
      ],
    },
    {
      id: "Kuya's Jomar",
      name: "Kuya's Jomar Kitchen",
      location: "T-Arlan, Sta. Monica",
      specialty: "Grilled Fish, Fried Tuna, and Filipino Soups",
      description: "Local Filipino dishes freshly prepared for every customer.",
      dishes: [
        { id: "sinugba-bangos", name: "Sinugbang Bangos", category: "Grilled (Inihaw)", price: 180, description: "Fresh milkfesh grilled to perfection, seasoned with lokal spices and stuffed with tomatoes and onions for delicious, smoke Filipino flavor", image: "assets/images for chefs menus/sinugba-bangos.jpg" },
        { id: "sinigang-baboy", name: "Sinigang na baboy", category: "Soups (Sabaw)", price: 120, description: "A comporting Filipino pord soup with a savory and sour tamarind broth, tender pork, fresh vegetables.", image: "assets/images for chefs menus/sinigang baboy.jpg" },
        { id: "prito-tuna", name: "Prito Tuna", category: "Fried (Prito)", price: 150, description: "Fresh tuna seasones with simple Filipino spices and fried until golden brown on the outside while remaining tender and flavorful inside.", image: "assets/images for chefs menus/pritong  tuna.jpg" },
      ],
    },
  ];

  const categories = [
    "All foods",
    "Grilled (Inihaw)",
    "Fried (Prito)",
    "Soups (Sabaw)",
    "Vegetables (Gulay)",
    "Meat Dishes (Ulam na Karne)",
    "Fish and Seafood (Isda at Seafood)",
    "Appetizers and Sides (Pang-ulam at Pica-pica)",
    "Desserts (Panghimagas)",
  ];
  const cart = new Map();
  const navButtons = [...customerDashboard.querySelectorAll("[data-dashboard-view]")];
  const views = [...customerDashboard.querySelectorAll("[data-view]")];
  const homeChefs = customerDashboard.querySelector("[data-home-chefs]");
  const chefList = customerDashboard.querySelector("[data-chef-list]");
  const chefMenu = customerDashboard.querySelector("[data-chef-menu]");
  const categoryList = customerDashboard.querySelector("[data-category-list]");
  const categoryMenu = customerDashboard.querySelector("[data-category-menu]");
  const cartCountElements = customerDashboard.querySelectorAll("[data-cart-count]");
  const cartItems = customerDashboard.querySelector("[data-cart-items]");
  const cartTotal = customerDashboard.querySelector("[data-cart-total]");
  const cartSubtotal = customerDashboard.querySelector("[data-cart-subtotal]");
  const customerOrdersList = customerDashboard.querySelector("[data-customer-orders]");
  const customerReviewOrders = customerDashboard.querySelector("[data-customer-review-orders]");
  const customerReviewHistory = customerDashboard.querySelector("[data-customer-review-history]");
  const customerOrderCount = customerDashboard.querySelector("[data-customer-order-count]");
  const reviewPageFeedback = customerDashboard.querySelector("[data-review-page-feedback]");
  const messageChef = customerDashboard.querySelector("[data-message-chef]");
  const messageForm = customerDashboard.querySelector("[data-message-form]");
  const messageHistory = customerDashboard.querySelector("[data-message-history]");
  const messageFeedback = customerDashboard.querySelector("[data-message-feedback]");
  const settingsForm = customerDashboard.querySelector("[data-settings-form]");
  const settingsFeedback = customerDashboard.querySelector("[data-settings-feedback]");
  let customerReviews = [];
  let activeChefId = "";

  settingsForm.elements.name.value = sessionStorage.getItem("isla-paluto-name") || "";
  settingsForm.elements.email.value = sessionStorage.getItem("isla-paluto-email") || "";
  const savedDeliveryArea = signedInAccount?.profile?.area || sessionStorage.getItem("isla-paluto-area") || "General Luna";
  settingsForm.elements.area.value = [...settingsForm.elements.area.options].some((option) => option.value === savedDeliveryArea)
    ? savedDeliveryArea
    : "General Luna";
  settingsForm.elements.phone.value = signedInAccount?.profile?.phone || "";
  settingsForm.elements.address.value = signedInAccount?.profile?.address || "";
  const orderUpdates = sessionStorage.getItem("isla-paluto-order-updates");
  const chefMessages = sessionStorage.getItem("isla-paluto-chef-messages");
  settingsForm.elements.orderUpdates.checked = orderUpdates === null || orderUpdates === "true";
  settingsForm.elements.chefMessages.checked = chefMessages === null || chefMessages === "true";

  function showView(viewName) {
    views.forEach((view) => {
      const isActive = view.dataset.view === viewName;
      view.hidden = !isActive;
      view.classList.toggle("is-active", isActive);
    });
    navButtons.forEach((button) => {
      const isActive = button.dataset.dashboardView === viewName;
      button.classList.toggle("is-active", isActive);
      if (isActive) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function imageMarkup(dish) {
    return dish.image
      ? `<img class="customer-food-image" src="${dish.image}" alt="" loading="lazy" onerror="this.remove()" />`
      : "";
  }

  function dishMarkup(dish, chefName) {
    return `
      <article class="customer-food-card">
        <div class="customer-food-image-wrap">${imageMarkup(dish)}</div>
        <div class="customer-food-copy">
          <span class="dashboard-card-label">${chefName} · ${dish.category}</span>
          <h3>${dish.name}</h3>
          <p>${dish.description}</p>
          <div class="customer-food-footer"><strong>₱${dish.price.toLocaleString("en-PH")}</strong><button class="customer-add-button" type="button" data-add-food="${dish.id}" aria-label="Add ${dish.name} to cart">Add to cart <span aria-hidden="true">+</span></button></div>
        </div>
      </article>
    `;
  }

  function chefMarkup(chef) {
    const chefReviews = customerReviews.filter((review) => review.chef === chef.name);
    const averageRating = chefReviews.length
      ? (chefReviews.reduce((sum, review) => sum + review.overall, 0) / chefReviews.length).toFixed(1)
      : "";
    return `
      <article class="customer-chef-card">
        <span class="customer-chef-avatar" aria-hidden="true">${chef.name.charAt(0)}</span>
        <span class="dashboard-card-label">LOCAL KITCHEN</span>
        <h2>${chef.name}</h2>
        <p class="customer-chef-location"><span aria-hidden="true">⌖</span> ${chef.location}</p>
        <p class="customer-chef-specialty">${chef.specialty}</p>
        <p class="customer-chef-rating">${chefReviews.length ? `★ ${averageRating} · ${chefReviews.length} review${chefReviews.length === 1 ? "" : "s"}` : "No reviews yet"}</p>
        <p>${chef.description}</p>
        <button class="customer-chef-button" type="button" data-open-chef="${chef.id}">View menu <span aria-hidden="true">→</span></button>
      </article>
    `;
  }

  function renderChefMenu(chefId) {
    const chef = chefs.find((item) => item.id === chefId);
    if (!chef) return;
    activeChefId = chef.id;
    chefMenu.hidden = false;
    chefMenu.innerHTML = `
      <div class="customer-section-heading">
        <div><span class="dashboard-card-label">${chef.specialty}</span><h2>${chef.name}'s menu</h2><p class="customer-chef-location"><span aria-hidden="true">⌖</span> ${chef.location}</p></div>
        <button class="customer-inline-link" type="button" data-back-to-chefs>← All Maglutuay</button>
      </div>
      <div class="customer-menu-grid">${chef.dishes.map((dish) => dishMarkup(dish, chef.name)).join("")}</div>
      ${renderPublicChefReviews(chef)}
    `;
    chefMenu.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderPublicChefReviews(chef) {
    const chefReviews = customerReviews
      .filter((review) => review.chef === chef.name)
      .sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || ""));
    const averageRating = chefReviews.length
      ? (chefReviews.reduce((sum, review) => sum + review.overall, 0) / chefReviews.length).toFixed(1)
      : "";
    return `
      <section class="customer-public-reviews" aria-label="Customer reviews for ${escapeOrderText(chef.name)}">
        <div class="customer-section-heading"><div><span class="dashboard-card-label">CUSTOMER FEEDBACK</span><h2>Reviews for ${escapeOrderText(chef.name)}</h2></div><strong>${chefReviews.length ? `★ ${averageRating} · ${chefReviews.length} review${chefReviews.length === 1 ? "" : "s"}` : "No reviews yet"}</strong></div>
        <div class="customer-public-review-list">
          ${chefReviews.length ? chefReviews.map((review) => `
            <article class="customer-public-review">
              <div><strong>${escapeOrderText(review.customer)}</strong><span>${escapeOrderText(review.overall)}/5 ★</span></div>
              <p>${escapeOrderText(review.text)}</p>
              <small>Food ${escapeOrderText(review.foodQuality)}/5 · Service ${escapeOrderText(review.service)}/5 · Preparation &amp; delivery ${escapeOrderText(review.preparation)}/5 · ${review.recommend === "yes" ? "Recommends this Maglutuay" : "Does not recommend"}</small>
            </article>
          `).join("") : `<p class="customer-empty-note">Be the first to review this Maglutuay after a completed order.</p>`}
        </div>
      </section>
    `;
  }

  function renderCategories(category = "All foods") {
    categoryList.innerHTML = categories.map((item) => `
      <button class="customer-category-button${item === category ? " is-active" : ""}" type="button" data-category="${item}" aria-pressed="${item === category}">${item}</button>
    `).join("");
    const foods = chefs.flatMap((chef) => chef.dishes.map((dish) => ({ dish, chef })))
      .filter(({ dish }) => category === "All foods" || dish.category === category);
    categoryMenu.innerHTML = foods.map(({ dish, chef }) => dishMarkup(dish, chef.name)).join("");
  }

  function renderCart() {
    const entries = [...cart.values()];
    const quantity = entries.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = entries.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
    cartCountElements.forEach((element) => { element.textContent = quantity; });
    cartTotal.hidden = entries.length === 0;
    cartItems.innerHTML = entries.length
      ? entries.map(({ dish, chef, quantity: count }) => `
        <article class="customer-cart-row">
          <div><span class="dashboard-card-label">${chef}</span><h2>${dish.name}</h2><span class="customer-cart-price">₱${dish.price.toLocaleString("en-PH")} each</span></div>
          <div class="customer-quantity-controls"><button type="button" data-cart-change="${dish.id}" data-change="-1" aria-label="Remove one ${dish.name}">−</button><span>${count}</span><button type="button" data-cart-change="${dish.id}" data-change="1" aria-label="Add one ${dish.name}">+</button></div>
          <strong>₱${(dish.price * count).toLocaleString("en-PH")}</strong>
        </article>
      `).join("")
      : `<div class="customer-empty-cart"><span aria-hidden="true">♡</span><h2>Your cart is empty.</h2><p>Choose a Maglutuay and add a dish to start your island order.</p><button class="button button-primary" type="button" data-go-view="chefs">Browse local Maglutuay <span aria-hidden="true">↗</span></button></div>`;
    cartSubtotal.textContent = `₱${subtotal.toLocaleString("en-PH")}`;
  }

  function renderCustomerOrders() {
    try {
      const storedOrders = JSON.parse(localStorage.getItem("isla-paluto-chef-orders") || "[]");
      const storedReviews = JSON.parse(localStorage.getItem("isla-paluto-chef-reviews") || "[]");
      if (!Array.isArray(storedOrders)) throw new Error("Saved orders are not a list.");
      if (!Array.isArray(storedReviews)) throw new Error("Saved reviews are not a list.");
      const customerOrders = storedOrders.filter((order) => (
        order
        && typeof order.id === "string"
        && typeof order.customer === "string"
        && typeof order.chef === "string"
        && typeof order.status === "string"
        && Number.isFinite(order.total)
        && Array.isArray(order.items)
        && (
          (order.customerAccountId && order.customerAccountId === signedInAccount?.id)
          || (order.customerEmail && order.customerEmail.toLowerCase() === (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase())
          || (!order.customerAccountId && !order.customerEmail && order.customer.toLowerCase() === (sessionStorage.getItem("isla-paluto-name") || "").toLowerCase())
        )
      )).sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || ""));
      customerReviews = storedReviews.filter((review) => (
        review
        && typeof review.chef === "string"
        && typeof review.customer === "string"
        && typeof review.text === "string"
        && Number.isInteger(review.overall)
        && review.overall >= 1
        && review.overall <= 5
      ));
      const openOrders = customerOrders.filter((order) => !["Completed", "Cancelled"].includes(order.status)).length;
      customerOrderCount.textContent = String(openOrders);
      customerOrdersList.innerHTML = customerOrders.length
        ? customerOrders.map((order) => `
          <article class="customer-order-card">
            <div class="customer-order-heading">
              <div><span class="dashboard-card-label">${order.isSample ? "EXAMPLE DATA · " : ""}ORDER ${escapeOrderText(order.id)} · ${escapeOrderText(order.chef)}</span><h2>${escapeOrderText(order.chef)}</h2></div>
              <span class="customer-order-status">${escapeOrderText(order.status)}</span>
            </div>
            <p>${order.items.map((item) => `${escapeOrderText(item.quantity)} × ${escapeOrderText(item.dish?.name || "Dish")}`).join("<br>")}</p>
            <div class="customer-order-footer">
              <span>${escapeOrderText(order.payment || "Payment not recorded")}${order.createdAt ? ` · ${escapeOrderText(new Date(order.createdAt).toLocaleDateString("en-PH"))}` : ""}</span>
              <strong>₱${order.total.toLocaleString("en-PH")}</strong>
              ${order.status === "New" ? `<button class="customer-order-cancel" type="button" data-cancel-order="${escapeOrderText(order.id)}">Cancel order</button>` : ""}
              ${order.status === "Completed" ? (hasCustomerReview(order, storedReviews)
                ? `<span class="customer-review-status">Review submitted</span>`
                : `<button class="customer-order-review" type="button" data-review-order-link="${escapeOrderText(order.id)}">Review Maglutuay <span aria-hidden="true">★</span></button>`) : ""}
            </div>
          </article>
        `).join("")
        : `<div class="customer-empty-panel"><span aria-hidden="true">▤</span><h2>No orders yet.</h2><p>Once you place an order, its details and status will appear here.</p><button class="button button-primary" type="button" data-go-view="chefs">Find a Maglutuay <span aria-hidden="true">↗</span></button></div>`;
    } catch (error) {
      console.error("Could not read customer orders.", error);
      customerOrderCount.textContent = "0";
      customerOrdersList.innerHTML = `<p class="customer-empty-note">Your orders could not be loaded from this browser.</p>`;
    }
  }

  function hasCustomerReview(order, reviews) {
    return reviews.some((review) => (
      review
      && review.orderId === order.id
      && (
        (review.customerAccountId && review.customerAccountId === signedInAccount?.id)
        || (review.customerEmail && review.customerEmail.toLowerCase() === (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase())
      )
    ));
  }

  function renderCustomerReviews() {
    try {
      const storedOrders = JSON.parse(localStorage.getItem("isla-paluto-chef-orders") || "[]");
      const storedReviews = JSON.parse(localStorage.getItem("isla-paluto-chef-reviews") || "[]");
      if (!Array.isArray(storedOrders) || !Array.isArray(storedReviews)) {
        throw new Error("Saved orders or reviews are not lists.");
      }
      customerReviews = storedReviews.filter((review) => (
        review
        && typeof review.chef === "string"
        && typeof review.customer === "string"
        && typeof review.text === "string"
        && Number.isInteger(review.overall)
        && review.overall >= 1
        && review.overall <= 5
      ));
      const customerOrders = storedOrders.filter((order) => (
        order
        && typeof order.id === "string"
        && typeof order.customer === "string"
        && typeof order.chef === "string"
        && order.status === "Completed"
        && (
          (order.customerAccountId && order.customerAccountId === signedInAccount?.id)
          || (order.customerEmail && order.customerEmail.toLowerCase() === (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase())
          || (!order.customerAccountId && !order.customerEmail && order.customer.toLowerCase() === (sessionStorage.getItem("isla-paluto-name") || "").toLowerCase())
        )
      )).sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || ""));
      customerReviewOrders.innerHTML = customerOrders.length
        ? customerOrders.map((order) => `
          <article class="customer-order-card">
            <div class="customer-order-heading">
              <div><span class="dashboard-card-label">COMPLETED ORDER ${escapeOrderText(order.id)}</span><h2>${escapeOrderText(order.chef)}</h2></div>
              <span class="customer-order-status">Completed</span>
            </div>
            <p>${order.items.map((item) => `${escapeOrderText(item.quantity)} × ${escapeOrderText(item.dish?.name || "Dish")}`).join("<br>")}</p>
            ${hasCustomerReview(order, storedReviews)
              ? `<div class="customer-review-submitted"><strong>Review submitted</strong><p>Thank you for sharing your experience with this Maglutuay.</p></div>`
              : renderOrderReview(order, storedReviews)}
          </article>
        `).join("")
        : `<div class="customer-empty-panel"><span aria-hidden="true">★</span><h2>No completed orders to review yet.</h2><p>When an order is marked completed, you can share your experience here.</p><button class="button button-primary" type="button" data-go-view="orders">View my orders <span aria-hidden="true">→</span></button></div>`;
      const currentAccountId = signedInAccount?.id || sessionStorage.getItem("isla-paluto-account-id");
      const currentEmail = (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase();
      const ownReviews = customerReviews.filter((review) => (
        (review.customerAccountId && review.customerAccountId === currentAccountId)
        || (review.customerEmail && review.customerEmail.toLowerCase() === currentEmail)
      )).sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || ""));
      customerReviewHistory.innerHTML = ownReviews.length
        ? ownReviews.map((review) => `
          <article class="customer-public-review">
            <div><strong>${escapeOrderText(review.chef)}</strong><span>${escapeOrderText(review.overall)}/5 ★</span></div>
            <p>${escapeOrderText(review.text)}</p>
            <small>Food ${escapeOrderText(review.foodQuality)}/5 · Service ${escapeOrderText(review.service)}/5 · Preparation &amp; delivery ${escapeOrderText(review.preparation)}/5 · ${review.recommend === "yes" ? "Would recommend" : "Would not recommend"}</small>
          </article>
        `).join("")
        : `<p class="customer-empty-note">Your submitted reviews will appear here.</p>`;
      homeChefs.innerHTML = chefs.slice(0, 3).map(chefMarkup).join("");
      chefList.innerHTML = chefs.map(chefMarkup).join("");
      if (activeChefId && !chefMenu.hidden) renderChefMenu(activeChefId);
    } catch (error) {
      console.error("Could not load customer and Maglutuay reviews.", error);
      customerReviewOrders.innerHTML = `<p class="customer-empty-note" role="alert">Reviews could not be loaded from this browser.</p>`;
      customerReviewHistory.innerHTML = "";
    }
  }

  function renderOrderReview(order, storedReviews) {
    const review = storedReviews.find((item) => (
      item
      && item.orderId === order.id
      && (
        (item.customerAccountId && item.customerAccountId === signedInAccount?.id)
        || (item.customerEmail && item.customerEmail.toLowerCase() === (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase())
      )
    ));
    if (review) {
      return `<div class="customer-review-submitted"><strong>Your review · ${review.overall}/5 ★</strong><p>${escapeOrderText(review.text)}</p><span>${review.recommend === "yes" ? "You recommend this Maglutuay." : "You do not recommend this Maglutuay."}</span></div>`;
    }
    return `
      <form class="customer-review-form" data-review-order="${escapeOrderText(order.id)}">
        <span class="dashboard-card-label">RATE YOUR EXPERIENCE WITH ${escapeOrderText(order.chef)}</span>
        <div class="customer-review-ratings">
          ${[
            ["overall", "Overall rating"],
            ["foodQuality", "Food quality"],
            ["service", "Maglutuay's service"],
            ["preparation", "Order preparation and delivery"],
          ].map(([field, label]) => `
            <fieldset class="customer-review-rating">
              <legend>${label}</legend>
              <div class="customer-review-stars" role="radiogroup" aria-label="${label}">
                ${[1, 2, 3, 4, 5].map((rating) => `<label><input type="radio" name="${field}" value="${rating}" aria-label="${rating} out of 5" required /><span aria-hidden="true">★</span></label>`).join("")}
              </div>
            </fieldset>
          `).join("")}
        </div>
        <label class="customer-review-text">Your review (overall experience)<textarea name="review" rows="3" maxlength="700" required placeholder="Share a few details about your experience..."></textarea></label>
        <fieldset class="customer-review-recommend">
          <legend>Would you recommend this Maglutuay?</legend>
          <label><input type="radio" name="recommend" value="yes" required /> Yes</label>
          <label><input type="radio" name="recommend" value="no" required /> No</label>
        </fieldset>
        <button class="button button-primary" type="submit">Submit review <span aria-hidden="true">→</span></button>
      </form>
    `;
  }

  function escapeOrderText(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character]));
  }

  function renderCustomerMessages() {
    try {
      const storedMessages = JSON.parse(localStorage.getItem("isla-paluto-chef-messages") || "[]");
      if (!Array.isArray(storedMessages)) throw new Error("Saved messages are not a list.");
      const email = (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase();
      const accountId = sessionStorage.getItem("isla-paluto-account-id");
      const customerName = (sessionStorage.getItem("isla-paluto-name") || "").toLowerCase();
      const ownMessages = storedMessages.filter((message) => (
        message
        && typeof message.id === "string"
        && typeof message.chef === "string"
        && typeof message.customer === "string"
        && typeof message.text === "string"
        && Array.isArray(message.replies)
        && (
          (message.customerAccountId && message.customerAccountId === accountId)
          || (message.customerEmail && message.customerEmail.toLowerCase() === email)
          || (!message.customerAccountId && !message.customerEmail && message.customer.toLowerCase() === customerName)
        )
      )).sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || ""));
      messageHistory.innerHTML = ownMessages.length
        ? ownMessages.map((message) => `
          <article class="customer-message-item">
            <h3>To ${escapeOrderText(message.chef)}</h3>
            <p>${escapeOrderText(message.text)}</p>
            ${message.replies.map((reply) => `<p class="chef-message-reply"><strong>Maglutuay reply:</strong> ${escapeOrderText(reply)}</p>`).join("")}
            <span>${message.createdAt ? escapeOrderText(new Date(message.createdAt).toLocaleString("en-PH")) : "Sent message"}</span>
          </article>
        `).join("")
        : `<p class="customer-empty-note">Messages you send to Maglutuay will appear here.</p>`;
    } catch (error) {
      console.error("Could not load the customer's saved Maglutuay messages.", error);
      messageHistory.innerHTML = `<p class="customer-empty-note" role="alert">Your messages could not be loaded from this browser.</p>`;
    }
  }

  homeChefs.innerHTML = chefs.slice(0, 3).map(chefMarkup).join("");
  chefList.innerHTML = chefs.map(chefMarkup).join("");
  messageChef.innerHTML = chefs.map((chef) => `<option value="${chef.id}">${chef.name}</option>`).join("");
  renderCategories();
  renderCart();
  renderCustomerOrders();
  renderCustomerReviews();
  renderCustomerMessages();

  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showView(button.dataset.dashboardView);
      if (button.dataset.dashboardView === "reviews") renderCustomerReviews();
    });
  });

  customerDashboard.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const cancelOrderButton = target.closest("[data-cancel-order]");
    if (cancelOrderButton) {
      const orderId = cancelOrderButton.dataset.cancelOrder;
      if (!window.confirm("Cancel this order? This cannot be undone.")) return;
      try {
        const storedOrders = JSON.parse(localStorage.getItem("isla-paluto-chef-orders") || "[]");
        if (!Array.isArray(storedOrders)) throw new Error("Saved orders are not a list.");
        const order = storedOrders.find((item) => (
          item
          && item.id === orderId
          && item.status === "New"
          && (
            (item.customerAccountId && item.customerAccountId === signedInAccount?.id)
            || (item.customerEmail && item.customerEmail.toLowerCase() === (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase())
            || (!item.customerAccountId && !item.customerEmail && item.customer?.toLowerCase() === (sessionStorage.getItem("isla-paluto-name") || "").toLowerCase())
          )
        ));
        if (!order) {
          renderCustomerOrders();
          return;
        }
        order.status = "Cancelled";
        localStorage.setItem("isla-paluto-chef-orders", JSON.stringify(storedOrders));
        renderCustomerOrders();
      } catch (error) {
        console.error("Could not cancel the customer order.", error);
        customerOrdersList.insertAdjacentHTML("afterbegin", `<p class="customer-order-error" role="alert">The order could not be cancelled. Please try again.</p>`);
      }
      return;
    }
    const reviewOrderButton = target.closest("[data-review-order-link]");
    if (reviewOrderButton) {
      showView("reviews");
      renderCustomerReviews();
      [...customerReviewOrders.querySelectorAll("[data-review-order]")].find(
        (form) => form.dataset.reviewOrder === reviewOrderButton.dataset.reviewOrderLink,
      )?.querySelector("textarea")?.focus();
      return;
    }
    const goViewButton = target.closest("[data-go-view]");
    if (goViewButton) {
      showView(goViewButton.dataset.goView);
      return;
    }
    const openChefButton = target.closest("[data-open-chef]");
    if (openChefButton) {
      showView("chefs");
      chefMenu.hidden = false;
      renderChefMenu(openChefButton.dataset.openChef);
      return;
    }
    const categoryButton = target.closest("[data-category]");
    if (categoryButton) {
      renderCategories(categoryButton.dataset.category);
      return;
    }
    const backButton = target.closest("[data-back-to-chefs]");
    if (backButton) {
      chefMenu.hidden = true;
      chefMenu.innerHTML = "";
      activeChefId = "";
      return;
    }
    const addButton = target.closest("[data-add-food]");
    if (addButton) {
      const dishId = addButton.dataset.addFood;
      const chef = chefs.find((item) => item.dishes.some((dish) => dish.id === dishId));
      const dish = chef?.dishes.find((item) => item.id === dishId);
      if (!chef || !dish) return;
      const current = cart.get(dishId);
      cart.set(dishId, { dish, chef: chef.name, quantity: (current?.quantity || 0) + 1 });
      renderCart();
      addButton.textContent = "Added ✓";
      window.setTimeout(() => {
        if (addButton.isConnected) addButton.innerHTML = 'Add to cart <span aria-hidden="true">+</span>';
      }, 1200);
      return;
    }
    const changeButton = target.closest("[data-cart-change]");
    if (changeButton) {
      const item = cart.get(changeButton.dataset.cartChange);
      if (!item) return;
      const nextQuantity = item.quantity + Number(changeButton.dataset.change);
      if (nextQuantity <= 0) cart.delete(changeButton.dataset.cartChange);
      else cart.set(changeButton.dataset.cartChange, { ...item, quantity: nextQuantity });
      renderCart();
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "isla-paluto-chef-orders") {
      renderCustomerOrders();
      renderCustomerReviews();
    }
    if (event.key === "isla-paluto-chef-reviews") {
      renderCustomerOrders();
      renderCustomerReviews();
    }
    if (event.key === "isla-paluto-chef-messages") renderCustomerMessages();
  });

  customerReviewOrders.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches("[data-review-order]")) return;
    event.preventDefault();
    const orderId = form.dataset.reviewOrder;
    const text = form.elements.review.value.trim();
    const overall = Number(new FormData(form).get("overall"));
    const foodQuality = Number(new FormData(form).get("foodQuality"));
    const service = Number(new FormData(form).get("service"));
    const preparation = Number(new FormData(form).get("preparation"));
    const recommend = new FormData(form).get("recommend");
    if (!text || ![overall, foodQuality, service, preparation].every((rating) => Number.isInteger(rating) && rating >= 1 && rating <= 5)
      || !["yes", "no"].includes(recommend)) {
      reviewPageFeedback.textContent = "Complete all four ratings, your review, and recommendation before submitting.";
      return;
    }
    try {
      const storedOrders = JSON.parse(localStorage.getItem("isla-paluto-chef-orders") || "[]");
      const reviews = JSON.parse(localStorage.getItem("isla-paluto-chef-reviews") || "[]");
      if (!Array.isArray(storedOrders) || !Array.isArray(reviews)) throw new Error("Saved orders or reviews are not lists.");
      const order = storedOrders.find((item) => (
        item
        && item.id === orderId
        && item.status === "Completed"
        && (
          (item.customerAccountId && item.customerAccountId === signedInAccount?.id)
          || (item.customerEmail && item.customerEmail.toLowerCase() === (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase())
        )
      ));
      if (!order) {
        reviewPageFeedback.textContent = "This completed order is no longer available for review.";
        renderCustomerReviews();
        return;
      }
      if (reviews.some((item) => item && item.orderId === order.id)) {
        reviewPageFeedback.textContent = "A review has already been submitted for this order.";
        renderCustomerReviews();
        return;
      }
      reviews.push({
        id: `REV-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        orderId: order.id,
        chef: order.chef,
        customer: order.customer,
        customerAccountId: order.customerAccountId || "",
        customerEmail: (order.customerEmail || "").toLowerCase(),
        overall,
        foodQuality,
        service,
        preparation,
        text,
        recommend,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("isla-paluto-chef-reviews", JSON.stringify(reviews));
      reviewPageFeedback.textContent = "Thank you. Your review has been saved in this browser.";
      renderCustomerOrders();
      renderCustomerReviews();
    } catch (error) {
      console.error("Could not save the customer's Maglutuay review.", error);
      reviewPageFeedback.textContent = "Your review could not be saved. Check browser storage and try again.";
    }
  });

  messageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const chef = chefs.find((item) => item.id === messageChef.value);
    const text = messageForm.elements.message.value.trim();
    if (!chef || !text) return;
    try {
      const savedMessages = JSON.parse(localStorage.getItem("isla-paluto-chef-messages") || "[]");
      if (!Array.isArray(savedMessages)) throw new Error("Saved messages are not a list.");
      savedMessages.push({
        id: `MSG-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        chef: chef.name,
        customer: sessionStorage.getItem("isla-paluto-name") || "Customer",
        customerAccountId: sessionStorage.getItem("isla-paluto-account-id") || "",
        customerEmail: (sessionStorage.getItem("isla-paluto-email") || "").toLowerCase(),
        text,
        replies: [],
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("isla-paluto-chef-messages", JSON.stringify(savedMessages));
      messageForm.reset();
      messageFeedback.textContent = `Your message to ${chef.name} was saved for this browser.`;
      renderCustomerMessages();
    } catch (error) {
      console.error("Could not save the customer's message to the Maglutuay.", error);
      messageFeedback.textContent = "Your message could not be saved. Check browser storage and try again.";
    }
  });

  settingsForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(settingsForm);
    form.set("action", "update_profile");

    try {
      const response = await fetch("api/account.php", {
        method: "POST",
        body: form,
        headers: { "Accept": "application/json" },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        settingsFeedback.textContent = result.message || "Profile could not be saved.";
        return;
      }
      sessionStorage.setItem("isla-paluto-name", form.get("name"));
      sessionStorage.setItem("isla-paluto-email", String(form.get("email") || "").toLowerCase());
      sessionStorage.setItem("isla-paluto-area", form.get("area"));
      dashboardNames.forEach((element) => { element.textContent = String(form.get("name") || "Island friend"); });
      settingsFeedback.textContent = "Settings saved to the database.";
    } catch (error) {
      settingsFeedback.textContent = "Database connection failed. Settings were not saved.";
    }
  });

  customerDashboard.querySelector("[data-checkout]").addEventListener("click", () => {
    sessionStorage.setItem("isla-paluto-checkout-cart", JSON.stringify([...cart.values()]));
    window.location.href = "checkout.php";
  });
}

const chefDashboard = document.querySelector(".chef-dashboard");

if (chefDashboard) {
  const chefOwnerName = sessionStorage.getItem("isla-paluto-name") || "Island cook";
  const defaultKitchenName = `${chefOwnerName}'s Kitchen`;
  const publicKitchenNames = {
    "marife angob": "Marife Angob's Kitchen",
    "arlene moreno": "Arlene Moreno's Gulay Corner",
    "kuya's jomar": "Kuya's Jomar Kitchen",
  };
  const chefProfileName = chefDashboard.querySelector("[data-chef-profile-name]");
  const chefGreeting = chefDashboard.querySelector("[data-chef-greeting]");
  const chefViews = [...chefDashboard.querySelectorAll("[data-chef-panel]")];
  const chefNavButtons = [...chefDashboard.querySelectorAll("[data-chef-view]")];
  const chefOrderList = chefDashboard.querySelector("[data-chef-order-list]");
  const chefRecentOrders = chefDashboard.querySelector("[data-chef-recent-orders]");
  const chefReviewList = chefDashboard.querySelector("[data-chef-review-list]");
  const chefReviewCount = chefDashboard.querySelector("[data-chef-review-count]");
  const chefMenuList = chefDashboard.querySelector("[data-chef-menu-list]");
  const chefMenuForm = chefDashboard.querySelector("[data-chef-menu-form]");
  const chefMessageList = chefDashboard.querySelector("[data-chef-message-list]");
  const chefCustomerList = chefDashboard.querySelector("[data-chef-customer-list]");
  const chefNotifications = chefDashboard.querySelector("[data-chef-notifications]");
  const chefMessageFeedback = chefDashboard.querySelector("[data-chef-message-feedback]");
  const chefSettingsForm = chefDashboard.querySelector("[data-chef-settings]");
  const kitchenName = sessionStorage.getItem("isla-paluto-kitchen-name") || defaultKitchenName;
  let chefKitchenNames = [...new Set([
    kitchenName,
    publicKitchenNames[chefOwnerName.toLowerCase()],
    ...(Array.isArray(signedInAccount?.profile?.previousKitchenNames) ? signedInAccount.profile.previousKitchenNames : []),
  ].filter(Boolean))];
  const sampleOrders = [
    { id: "IP-1042", chef: "Marife Angob's Kitchen", customer: "Rose Abadiez", items: [{ dish: { name: "Grahams Delight", price: 120 }, quantity: 1 }], total: 120, status: "New", isSample: true },
    { id: "IP-1038", chef: "Arlene Moreno's Gulay Corner", customer: "Ryza Malinao", items: [{ dish: { name: "Ginataang Langka", price: 35 }, quantity: 2 }], total: 70, status: "Preparing", isSample: true },
    { id: "IP-1031", chef: "Kuya's Jomar Kitchen", customer: "Dianna Gemparo", items: [{ dish: { name: "Sinigang na baboy", price: 120 }, quantity: 1 }], total: 120, status: "Completed", isSample: true },
  ];
  let placedOrders = [];
  try {
    const localOrders = localStorage.getItem("isla-paluto-chef-orders");
    const legacySessionOrders = sessionStorage.getItem("isla-paluto-chef-orders");
    const storedOrders = JSON.parse(localOrders ?? legacySessionOrders ?? JSON.stringify(sampleOrders));
    if (Array.isArray(storedOrders)) {
      placedOrders = storedOrders.filter((order) => (
        order
        && typeof order.id === "string"
        && typeof order.chef === "string"
        && typeof order.customer === "string"
        && typeof order.status === "string"
        && Number.isFinite(order.total)
        && Array.isArray(order.items)
        && order.items.every((item) => (
          item
          && typeof item.dish?.name === "string"
          && Number.isFinite(item.dish.price)
          && Number.isInteger(item.quantity)
          && item.quantity > 0
        ))
      ));
      if (!localOrders) {
        localStorage.setItem("isla-paluto-chef-orders", JSON.stringify(placedOrders));
      }
    }
  } catch (error) {
    console.error("Could not read saved orders.", error);
  }
  const orders = placedOrders.filter((order) => chefKitchenNames.includes(order.chef));
  let messages = [];
  try {
    const savedMessages = JSON.parse(localStorage.getItem("isla-paluto-chef-messages") || "[]");
    if (!Array.isArray(savedMessages)) throw new Error("Saved messages are not a list.");
    messages = savedMessages.filter((message) => (
      message
      && typeof message.id === "string"
      && typeof message.chef === "string"
      && typeof message.customer === "string"
      && typeof message.text === "string"
      && Array.isArray(message.replies)
      && chefKitchenNames.includes(message.chef)
    ));
  } catch (error) {
    console.error("Could not read the Maglutuay's saved messages.", error);
    chefMessageFeedback.textContent = "Messages could not be loaded from this browser.";
  }
  let reviews = [];
  try {
    const savedReviews = JSON.parse(localStorage.getItem("isla-paluto-chef-reviews") || "[]");
    if (!Array.isArray(savedReviews)) throw new Error("Saved reviews are not a list.");
    reviews = savedReviews.filter((review) => (
      review
      && typeof review.id === "string"
      && typeof review.chef === "string"
      && typeof review.customer === "string"
      && typeof review.text === "string"
      && chefKitchenNames.includes(review.chef)
    ));
  } catch (error) {
    console.error("Could not read the Maglutuay's saved reviews.", error);
    chefReviewList.innerHTML = `<p class="customer-empty-note" role="alert">Reviews could not be loaded from this browser.</p>`;
  }
  let menu = [];
  let acceptingOrders = true;

  chefProfileName.textContent = kitchenName;
  chefGreeting.textContent = chefOwnerName;
  chefSettingsForm.elements.kitchenName.value = chefProfileName.textContent;
  chefSettingsForm.elements.specialty.value = sessionStorage.getItem("isla-paluto-kitchen-specialty") || "Seafood & island favorites";
  acceptingOrders = sessionStorage.getItem("isla-paluto-accepting-orders") !== "false";
  chefSettingsForm.elements.acceptingOrders.checked = acceptingOrders;

  function showChefView(viewName) {
    chefViews.forEach((view) => {
      const isActive = view.dataset.chefPanel === viewName;
      view.hidden = !isActive;
      view.classList.toggle("is-active", isActive);
    });
    chefNavButtons.forEach((button) => {
      const isActive = button.dataset.chefView === viewName;
      button.classList.toggle("is-active", isActive);
      if (isActive) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderOrders() {
    const orderMarkup = (order) => `
      <article class="chef-order-card">
        <div class="chef-order-main">
          <span class="dashboard-card-label">${order.isSample ? "EXAMPLE DATA · " : ""}ORDER ${order.id}</span>
          <h2>${order.customer}</h2>
          <p>${order.items.map((item) => `${item.quantity} × ${item.dish.name}`).join("<br>")} <strong>· ₱${order.total.toLocaleString("en-PH")}</strong></p>
        </div>
        <label class="chef-order-status">Order status<select data-order-status="${order.id}" aria-label="Status for order ${order.id}">
          ${["New", "Preparing", "Ready", "Completed", "Cancelled"].map((status) => `<option${status === order.status ? " selected" : ""}>${status}</option>`).join("")}
        </select></label>
      </article>
    `;
    chefOrderList.innerHTML = orders.length
      ? orders.map(orderMarkup).join("")
      : `<p class="customer-empty-note">No orders have been placed for your menu yet.</p>`;
    chefRecentOrders.innerHTML = orders.length
      ? orders.slice(0, 2).map(orderMarkup).join("")
      : `<p class="customer-empty-note">Orders for your menu will appear here.</p>`;
    const openCount = orders.filter((order) => !["Completed", "Cancelled"].includes(order.status)).length;
    chefDashboard.querySelector("[data-chef-order-count]").textContent = String(openCount);
    chefDashboard.querySelector("[data-open-order-total]").textContent = String(openCount);
  }

  function renderMenu() {
    chefMenuList.innerHTML = menu.length
      ? menu.map((dish) => `
        <article class="chef-menu-item">
          <div><span class="dashboard-card-label">${dish.category}</span><h2>${dish.name}</h2><p>${dish.description}</p></div>
          <strong>₱${dish.price.toLocaleString("en-PH")}</strong>
          <button class="chef-remove-button" type="button" data-remove-dish="${dish.id}" aria-label="Remove ${dish.name}">Remove</button>
        </article>
      `).join("")
      : `<p class="customer-empty-note">Your menu is empty. Add a dish to get started.</p>`;
    chefDashboard.querySelector("[data-chef-menu-total]").textContent = String(menu.length);
  }

  function renderMessages() {
    chefMessageList.innerHTML = messages.length ? messages.map((message) => `
      <article class="chef-message-card">
        <div class="chef-message-copy"><span class="dashboard-card-label">${escapeChefText(message.customer)} · ${message.order ? `ORDER ${escapeChefText(message.order)}` : "MESSAGE TO YOUR KITCHEN"}</span><p>${escapeChefText(message.text)}</p>
          ${message.replies.map((reply) => `<p class="chef-message-reply"><strong>Your reply:</strong> ${escapeChefText(reply)}</p>`).join("")}
        </div>
        <form class="chef-reply-form" data-reply-form="${escapeChefText(message.id)}">
          <label>Reply to ${escapeChefText(message.customer)}<textarea name="reply" rows="2" maxlength="400" required placeholder="Write a reply..."></textarea></label>
          <button class="customer-add-button" type="submit">Send reply</button>
        </form>
      </article>
    `).join("") : `<p class="customer-empty-note">Customer messages for your kitchen will appear here.</p>`;
    chefDashboard.querySelector("[data-chef-message-total]").textContent = String(messages.length);
    chefDashboard.querySelector("[data-chef-message-count]").textContent = String(messages.length);
  }

  function renderReviews() {
    chefReviewList.innerHTML = reviews.length ? [...reviews]
      .sort((left, right) => (right.createdAt || "").localeCompare(left.createdAt || ""))
      .map((review) => `
        <article class="chef-review-card">
          <div class="chef-review-heading"><div><span class="dashboard-card-label">${escapeChefText(review.customer)} · ORDER ${escapeChefText(review.orderId)}</span><strong>${escapeChefText(review.overall)}/5 ★</strong></div><span>${review.recommend === "yes" ? "Would recommend" : "Would not recommend"}</span></div>
          <p>${escapeChefText(review.text)}</p>
          <div class="chef-review-breakdown"><span>Food quality <strong>${escapeChefText(review.foodQuality)}/5</strong></span><span>Maglutuay's service <strong>${escapeChefText(review.service)}/5</strong></span><span>Preparation &amp; delivery <strong>${escapeChefText(review.preparation)}/5</strong></span></div>
          <small>${review.createdAt ? escapeChefText(new Date(review.createdAt).toLocaleDateString("en-PH")) : "Date unavailable"}</small>
        </article>
      `).join("")
      : `<p class="customer-empty-note">Customer reviews for your kitchen will appear here.</p>`;
    chefReviewCount.textContent = String(reviews.length);
  }

  function renderCustomers() {
    const customerMap = new Map();
    const customerKey = (customer) => customer.customerAccountId
      ? `account:${customer.customerAccountId}`
      : customer.customerEmail
        ? `email:${customer.customerEmail.toLowerCase()}`
        : `name:${customer.customer.toLowerCase()}`;
    orders.forEach((order) => {
      const key = customerKey({
        customer: order.customer,
        customerAccountId: order.customerAccountId,
        customerEmail: order.customerEmail,
      });
      const customer = customerMap.get(key) || {
        name: order.customer,
        accountId: order.customerAccountId || "",
        email: order.customerEmail || "",
        orders: 0,
        messages: 0,
        total: 0,
        lastOrder: "",
        hasExampleOrders: false,
      };
      customer.orders += 1;
      customer.total += order.total;
      customer.lastOrder = order.id;
      customer.hasExampleOrders ||= Boolean(order.isSample);
      customerMap.set(key, customer);
    });
    messages.forEach((message) => {
      const key = customerKey({
        customer: message.customer,
        customerAccountId: message.customerAccountId,
        customerEmail: message.customerEmail,
      });
      const customer = customerMap.get(key) || {
        name: message.customer,
        accountId: message.customerAccountId || "",
        email: message.customerEmail || "",
        orders: 0,
        messages: 0,
        total: 0,
        lastOrder: "",
      };
      customer.messages += 1;
      customerMap.set(key, customer);
    });
    chefCustomerList.innerHTML = customerMap.size ? [...customerMap.values()].map((customer) => `
      <article class="chef-customer-card">
        <span class="customer-chef-avatar" aria-hidden="true">${escapeChefText(customer.name.charAt(0))}</span>
        <div><span class="dashboard-card-label">${customer.hasExampleOrders ? "EXAMPLE DATA · " : ""}YOUR CUSTOMER</span><h2>${escapeChefText(customer.name)}</h2><p>${customer.orders} order${customer.orders === 1 ? "" : "s"}${customer.lastOrder ? ` · Last order ${escapeChefText(customer.lastOrder)}` : ""} · ${customer.messages} message${customer.messages === 1 ? "" : "s"}</p></div>
        <strong>₱${customer.total.toLocaleString("en-PH")} total</strong>
        ${customer.messages ? `<button class="customer-inline-link" type="button" data-message-customer="${escapeChefText(customer.name)}">View messages</button>` : ""}
      </article>
    `).join("") : `<p class="customer-empty-note">Customers who order from your menu will appear here.</p>`;
    chefDashboard.querySelector("[data-chef-customer-count]").textContent = String(customerMap.size);
  }

  function renderNotifications() {
    const activity = [
      ...orders.map((order) => ({
        type: "order",
        createdAt: order.createdAt || "",
        markup: `<article class="chef-notification-item"><span aria-hidden="true">▤</span><div><strong>${order.isSample ? "Example order " : "Order "}${escapeChefText(order.id)} · ${escapeChefText(order.status)}</strong><p>${escapeChefText(order.customer)} ordered ${order.items.map((item) => `${item.quantity} × ${escapeChefText(item.dish.name)}`).join(", ")}.</p></div></article>`,
      })),
      ...messages.map((message) => ({
        type: "message",
        createdAt: message.createdAt || "",
        markup: `<article class="chef-notification-item"><span aria-hidden="true">✉</span><div><strong>New message from ${escapeChefText(message.customer)}</strong><p>${escapeChefText(message.text)}</p></div></article>`,
      })),
    ].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    chefNotifications.innerHTML = `
      ${activity.length ? activity.map((item) => item.markup).join("") : `<article class="chef-notification-item"><span aria-hidden="true">♧</span><div><strong>No customer activity yet</strong><p>Orders and messages for your kitchen will appear here.</p></div></article>`}
      <article class="chef-notification-item"><span aria-hidden="true">⚙</span><div><strong>Your kitchen is ${acceptingOrders ? "accepting" : "not accepting"} orders</strong><p>Update your availability in Settings.</p></div></article>
    `;
  }

  function escapeChefText(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character]));
  }

  renderOrders();
  renderReviews();
  renderMenu();
  renderMessages();
  renderCustomers();
  renderNotifications();

  window.addEventListener("storage", (event) => {
    if (event.key === "isla-paluto-chef-orders") {
      try {
        const updatedOrders = JSON.parse(event.newValue || "[]");
        if (!Array.isArray(updatedOrders)) throw new Error("Saved orders are not a list.");
        placedOrders = updatedOrders.filter((order) => (
          order
          && typeof order.id === "string"
          && typeof order.chef === "string"
          && typeof order.customer === "string"
          && typeof order.status === "string"
          && Number.isFinite(order.total)
          && Array.isArray(order.items)
          && order.items.every((item) => (
            item
            && typeof item.dish?.name === "string"
            && Number.isFinite(item.dish.price)
            && Number.isInteger(item.quantity)
            && item.quantity > 0
          ))
        ));
        orders.splice(0, orders.length, ...placedOrders.filter((order) => chefKitchenNames.includes(order.chef)));
        renderOrders();
        renderCustomers();
        renderNotifications();
      } catch (error) {
        console.error("Could not refresh the Maglutuay's orders.", error);
      }
    }
    if (event.key === "isla-paluto-chef-messages") {
      try {
        const updatedMessages = JSON.parse(event.newValue || "[]");
        if (!Array.isArray(updatedMessages)) throw new Error("Saved messages are not a list.");
        messages = updatedMessages.filter((message) => (
          message
          && typeof message.id === "string"
          && typeof message.chef === "string"
          && typeof message.customer === "string"
          && typeof message.text === "string"
          && Array.isArray(message.replies)
          && chefKitchenNames.includes(message.chef)
        ));
        renderMessages();
        renderCustomers();
        renderNotifications();
      } catch (error) {
        console.error("Could not refresh the Maglutuay's messages.", error);
        chefMessageFeedback.textContent = "Messages could not be refreshed from this browser.";
      }
    }
    if (event.key === "isla-paluto-chef-reviews") {
      try {
        const updatedReviews = JSON.parse(event.newValue || "[]");
        if (!Array.isArray(updatedReviews)) throw new Error("Saved reviews are not a list.");
        reviews = updatedReviews.filter((review) => (
          review
          && typeof review.id === "string"
          && typeof review.chef === "string"
          && typeof review.customer === "string"
          && typeof review.text === "string"
          && chefKitchenNames.includes(review.chef)
        ));
        renderReviews();
      } catch (error) {
        console.error("Could not refresh the Maglutuay's reviews.", error);
        chefReviewList.innerHTML = `<p class="customer-empty-note" role="alert">Reviews could not be refreshed from this browser.</p>`;
      }
    }
  });

  chefNavButtons.forEach((button) => button.addEventListener("click", () => showChefView(button.dataset.goChefView)));
  chefDashboard.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const viewButton = target.closest("[data-go-chef-view]");
    if (viewButton) {
      showChefView(viewButton.dataset.goChefView);
      return;
    }
    const removeButton = target.closest("[data-remove-dish]");
    if (removeButton) {
      menu = menu.filter((dish) => dish.id !== removeButton.dataset.removeDish);
      renderMenu();
      return;
    }
    const messageCustomerButton = target.closest("[data-message-customer]");
    if (messageCustomerButton) {
      showChefView("messages");
      const relatedMessage = messages.find((message) => message.customer === messageCustomerButton.dataset.messageCustomer);
      const replyForm = relatedMessage && [...chefMessageList.querySelectorAll("[data-reply-form]")]
        .find((form) => form.dataset.replyForm === relatedMessage.id);
      const replyField = replyForm?.querySelector("textarea");
      replyField?.focus();
    }
  });

  chefDashboard.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || !target.matches("[data-order-status]")) return;
    const order = orders.find((item) => item.id === target.dataset.orderStatus);
    if (!order) return;
    order.status = target.value;
    if (placedOrders.some((item) => item.id === order.id)) {
      try {
        const savedOrders = JSON.parse(localStorage.getItem("isla-paluto-chef-orders") || "[]");
        if (!Array.isArray(savedOrders)) throw new Error("Saved orders are not a list.");
        const savedOrder = savedOrders.find((item) => item.id === order.id);
        if (savedOrder) {
          savedOrder.status = order.status;
          localStorage.setItem("isla-paluto-chef-orders", JSON.stringify(savedOrders));
        }
      } catch (error) {
        console.error("Could not save the updated order status.", error);
      }
    }
    renderOrders();
    renderNotifications();
  });

  chefMenuForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = chefMenuForm.elements.name.value.trim();
    const description = chefMenuForm.elements.description.value.trim();
    const price = Number(chefMenuForm.elements.price.value);
    if (!name || !description || !Number.isFinite(price) || price <= 0) return;
    menu.push({
      id: `chef-dish-${Date.now()}`,
      name,
      category: chefMenuForm.elements.category.value,
      price,
      description,
    });
    chefMenuForm.reset();
    renderMenu();
  });

  chefDashboard.addEventListener("submit", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLFormElement) || !target.matches("[data-reply-form]")) return;
    event.preventDefault();
    const reply = target.elements.reply.value.trim();
    if (!reply) return;
    try {
      const savedMessages = JSON.parse(localStorage.getItem("isla-paluto-chef-messages") || "[]");
      if (!Array.isArray(savedMessages)) throw new Error("Saved messages are not a list.");
      const message = savedMessages.find((item) => (
        item
        && item.id === target.dataset.replyForm
        && chefKitchenNames.includes(item.chef)
      ));
      if (!message) {
        chefMessageFeedback.textContent = "This customer message is no longer available.";
        return;
      }
      if (!Array.isArray(message.replies)) message.replies = [];
      message.replies.push(reply);
      localStorage.setItem("isla-paluto-chef-messages", JSON.stringify(savedMessages));
      messages = savedMessages.filter((item) => (
        item
        && typeof item.id === "string"
        && typeof item.chef === "string"
        && typeof item.customer === "string"
        && typeof item.text === "string"
        && Array.isArray(item.replies)
        && chefKitchenNames.includes(item.chef)
      ));
      chefMessageFeedback.textContent = "Your reply was saved for this browser.";
      renderMessages();
      renderCustomers();
      renderNotifications();
    } catch (error) {
      console.error("Could not save the Maglutuay's message reply.", error);
      chefMessageFeedback.textContent = "Your reply could not be saved. Check browser storage and try again.";
    }
  });

  chefSettingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const kitchenName = chefSettingsForm.elements.kitchenName.value.trim();
    const specialty = chefSettingsForm.elements.specialty.value.trim();
    if (!kitchenName || !specialty) return;
    const priorKitchenNames = [...chefKitchenNames];
    acceptingOrders = chefSettingsForm.elements.acceptingOrders.checked;
    sessionStorage.setItem("isla-paluto-kitchen-name", kitchenName);
    sessionStorage.setItem("isla-paluto-kitchen-specialty", specialty);
    sessionStorage.setItem("isla-paluto-accepting-orders", String(acceptingOrders));
    const profileSaved = updateSignedInAccount((account) => {
      account.name = chefOwnerName;
      const savedPreviousNames = Array.isArray(account.profile?.previousKitchenNames)
        ? account.profile.previousKitchenNames
        : [];
      account.profile = {
        ...account.profile,
        previousKitchenNames: [...new Set([...savedPreviousNames, account.profile?.kitchenName || defaultKitchenName])],
        kitchenName,
        specialty,
      };
    });
    if (!profileSaved) {
      chefDashboard.querySelector("[data-chef-settings-feedback]").textContent = "Kitchen settings could not be saved to the local account record.";
      return;
    }
    chefKitchenNames = [...new Set([kitchenName, ...priorKitchenNames])];
    orders.splice(0, orders.length, ...placedOrders.filter((order) => chefKitchenNames.includes(order.chef)));
    chefProfileName.textContent = kitchenName;
    renderOrders();
    renderMessages();
    renderCustomers();
    renderNotifications();
    chefDashboard.querySelector("[data-chef-settings-feedback]").textContent = "Kitchen settings saved to your local account for this browser.";
  });
}
