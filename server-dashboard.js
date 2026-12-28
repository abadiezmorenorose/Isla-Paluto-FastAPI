const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
const ratingShells = (rating) => "🐚".repeat(Math.max(0, Math.min(5, Math.round(Number(rating) || 0))));
const productRatingMarkup = (product) => {
  const count = Number(product.rating_count) || 0;
  if (!count) return '<p class="product-rating-empty">No reviews yet.</p>';
  const average = Number(product.rating_average) || 0;
  return `
    <div class="product-rating-summary">
      <span class="product-rating-shells" aria-label="${average.toFixed(1)} out of 5 seashells">${ratingShells(average)}</span>
      <strong>${average.toFixed(1)} / 5</strong>
      <small>${count} customer ${count === 1 ? "review" : "reviews"}</small>
    </div>
    <button class="product-review-toggle" type="button" data-load-product-reviews="${Number(product.id)}" aria-expanded="false">Read reviews</button>
    <div class="product-review-list" data-product-reviews="${Number(product.id)}" hidden></div>`;
};
const publicReviewMarkup = (review) => `
  <article class="product-review">
    <div><strong>${escapeHtml(review.reviewer_name)}</strong><span>${Number(review.rating)} / 5 ${ratingShells(review.rating)}</span></div>
    <p>${escapeHtml(review.comment || "")}</p>
    <time>${escapeHtml(review.created_at || "")}</time>
  </article>`;
const chefOrderTransitions = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["Ready", "Cancelled"],
  Ready: ["Completed"],
  Completed: [],
  Cancelled: [],
};

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Accept: "application/json", ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({ success: false, message: "Invalid server response." }));
  if (!response.ok || data.success === false) throw new Error(data.message || `Request failed (${response.status}).`);
  return data;
}

(async () => {
  try {
    const session = await api("api/account.php?action=session");
    if (!session.authenticated) {
      window.location.replace("index.php");
      return;
    }
    const dashboardForRole = {
      customer: "customer-dashboard.php",
      chef: "maglutuay-dashboard.php",
      admin: "admin-dashboard.php",
    };
    const expectedRole = document.body.classList.contains("customer-dashboard") ? "customer" : "chef";
    if (session.role !== expectedRole) {
      window.location.replace(dashboardForRole[session.role] || "index.php");
      return;
    }

    $$('[data-dashboard-name]').forEach((node) => node.textContent = session.name);
    const signOut = $('[data-sign-out]');
    if (signOut) signOut.addEventListener("click", async () => {
      const form = new FormData();
      form.set("action", "logout");
      try {
        await api("api/account.php", { method: "POST", body: form });
        window.location.href = "index.php";
      } catch (error) {
        window.alert(error.message);
      }
    });

    const profileResult = await api("api/account.php?action=profile");
    const profile = profileResult.profile;

    if (document.body.classList.contains("customer-dashboard")) {
      await initCustomer(profile, session);
    } else if (document.body.classList.contains("chef-dashboard")) {
      await initChef(profile, session);
    }
    initUserFeedback();
  } catch (error) {
    document.body.insertAdjacentHTML("afterbegin", `<p style="padding:1rem;color:#a00">${escapeHtml(error.message)}</p>`);
  }
})();

function initUserFeedback() {
  const form = $("[data-user-feedback-form]");
  if (!form) return;
  const status = $("[data-user-feedback-status]", form);
  const message = form.elements.message;
  const submitButton = form.querySelector('[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = message.value.trim();
    if (!text) {
      status.textContent = "Enter your feedback before submitting.";
      message.focus();
      return;
    }

    const payload = new FormData();
    payload.set("action", "submit_feedback");
    payload.set("message", text);
    submitButton.disabled = true;
    status.textContent = "";
    try {
      await api("api/dashboard.php", { method: "POST", body: payload });
      form.reset();
      status.textContent = "Feedback sent to the admin team. Thank you.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      submitButton.disabled = false;
    }
  });
}

async function initCustomer(profile, session) {
  const navButtons = $$('[data-dashboard-view]');
  const views = $$('[data-view]');
  const settingsOverview = $('[data-settings-overview]');
  const settingsForm = $('[data-settings-form]');
  const settingsPanels = $$('[data-settings-panel]', settingsForm);
  const settingsFeedback = $('[data-settings-feedback]', settingsForm);
  const settingsOverviewFeedback = $('[data-settings-overview-feedback]');
  const profileImageInput = settingsForm?.elements.profile_image;
  const profileImagePreview = settingsForm?.querySelector("[data-customer-profile-preview]");
  const profileImagePlaceholder = settingsForm?.querySelector("[data-customer-profile-placeholder]");
  const overviewPhoto = $('[data-settings-overview-photo]');
  const overviewPhotoPlaceholder = $('[data-settings-overview-placeholder]');
  let activeSettingsPanel = "";
  let previewUrl = null;

  const showProfileImage = (src) => {
    if (profileImagePreview) {
      profileImagePreview.hidden = !src;
      profileImagePreview.removeAttribute("src");
      if (src) profileImagePreview.src = src;
    }
    if (profileImagePlaceholder) profileImagePlaceholder.hidden = Boolean(src);
    if (overviewPhoto) {
      overviewPhoto.hidden = !src;
      overviewPhoto.removeAttribute("src");
      if (src) overviewPhoto.src = src;
    }
    if (overviewPhotoPlaceholder) overviewPhotoPlaceholder.hidden = Boolean(src);
  };
  const updateSettingsOverview = () => {
    $('[data-settings-profile-name]').textContent = profile.name || session.name;
    $('[data-settings-profile-email]').textContent = profile.email || "";
    const delivery = [profile.area, profile.address].filter(Boolean).join(" · ");
    const phone = profile.phone || "No phone number set";
    $('[data-settings-delivery-summary]').textContent = `${phone} · ${delivery || "No delivery address set"}`;
    const orderUpdatesEnabled = profile.order_updates == null || Boolean(Number(profile.order_updates));
    const chefMessagesEnabled = profile.chef_messages == null || Boolean(Number(profile.chef_messages));
    $('[data-settings-updates-summary]').textContent =
      `Order updates: ${orderUpdatesEnabled ? "On" : "Off"} · Messages from Maglutuay: ${chefMessagesEnabled ? "On" : "Off"}`;
    const textSize = settingsForm?.elements.textSize.value === "large" ? "Larger" : "Default";
    const highContrast = Boolean(settingsForm?.elements.highContrast.checked);
    const reduceMotion = Boolean(settingsForm?.elements.reduceMotion.checked);
    $('[data-settings-accessibility-summary]').textContent =
      `Text: ${textSize} · High contrast: ${highContrast ? "On" : "Off"} · Reduce motion: ${reduceMotion ? "On" : "Off"}`;
  };
  const populateSettingsForm = () => {
    if (!settingsForm) return;
    settingsForm.elements.name.value = profile.name || session.name;
    settingsForm.elements.email.value = profile.email || "";
    settingsForm.elements.phone.value = profile.phone || "";
    settingsForm.elements.address.value = profile.address || "";
    settingsForm.elements.area.value = profile.area || "General Luna";
    settingsForm.elements.orderUpdates.checked = profile.order_updates == null || Boolean(Number(profile.order_updates));
    settingsForm.elements.chefMessages.checked = profile.chef_messages == null || Boolean(Number(profile.chef_messages));
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    if (profileImageInput) profileImageInput.value = "";
    showProfileImage(profile.profile_image || "");
  };
  const showSettingsOverview = (resetForm = false) => {
    if (!settingsForm || !settingsOverview) return;
    if (resetForm) populateSettingsForm();
    activeSettingsPanel = "";
    settingsPanels.forEach((panel) => panel.hidden = true);
    settingsForm.hidden = true;
    settingsOverview.hidden = false;
    updateSettingsOverview();
  };
  const openSettingsPanel = (panelName) => {
    if (!settingsForm || !settingsOverview || !settingsPanels.some((panel) => panel.dataset.settingsPanel === panelName)) return;
    populateSettingsForm();
    activeSettingsPanel = panelName;
    settingsPanels.forEach((panel) => panel.hidden = panel.dataset.settingsPanel !== panelName);
    settingsOverview.hidden = true;
    settingsForm.hidden = false;
    if (settingsFeedback) settingsFeedback.textContent = "";
  };
  if (settingsForm) {
    populateSettingsForm();
    updateSettingsOverview();
    $$("[data-settings-edit]", settingsOverview).forEach((button) => {
      button.addEventListener("click", () => openSettingsPanel(button.dataset.settingsEdit));
    });
    $('[data-settings-back]', settingsForm)?.addEventListener("click", () => showSettingsOverview(true));
    $('[data-dashboard-view="settings"]')?.addEventListener("click", () => showSettingsOverview(true));
    profileImageInput?.addEventListener("change", () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = profileImageInput.files[0] ? URL.createObjectURL(profileImageInput.files[0]) : null;
      showProfileImage(previewUrl || profile.profile_image || "");
    });
    settingsForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (activeSettingsPanel === "accessibility") {
        const accessibilitySettings = settingsForm.querySelector("[data-accessibility-settings]");
        accessibilitySettings.dispatchEvent(new Event("change"));
        if (accessibilitySettings.dataset.saveStatus !== "saved") return;
        if (settingsOverviewFeedback) settingsOverviewFeedback.textContent = "Accessibility settings saved in this browser.";
        showSettingsOverview();
        return;
      }

      const saveButton = settingsForm.querySelector('[type="submit"]');
      const form = new FormData(settingsForm);
      form.set("action", "update_profile");
      form.set("order_updates", settingsForm.elements.orderUpdates.checked ? "1" : "0");
      form.set("chef_messages", settingsForm.elements.chefMessages.checked ? "1" : "0");
      saveButton.disabled = true;
      if (settingsFeedback) settingsFeedback.textContent = "";
      try {
        const result = await api("api/account.php", { method: "POST", body: form });
        profile.name = settingsForm.elements.name.value.trim();
        profile.email = settingsForm.elements.email.value.trim();
        profile.phone = settingsForm.elements.phone.value.trim();
        profile.area = settingsForm.elements.area.value;
        profile.address = settingsForm.elements.address.value.trim();
        profile.order_updates = settingsForm.elements.orderUpdates.checked ? 1 : 0;
        profile.chef_messages = settingsForm.elements.chefMessages.checked ? 1 : 0;
        profile.profile_image = result.profile_image;
        session.name = profile.name;
        $$("[data-dashboard-name]").forEach((node) => node.textContent = profile.name);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = null;
        profileImageInput.value = "";
        showProfileImage(profile.profile_image || "");
        if (settingsOverviewFeedback) settingsOverviewFeedback.textContent = "Settings saved.";
        showSettingsOverview();
      } catch (error) {
        if (settingsFeedback) settingsFeedback.textContent = error.message;
      } finally {
        saveButton.disabled = false;
      }
    });
  }

  navButtons.forEach((button) => button.addEventListener("click", () => {
    navButtons.forEach((item) => {
      item.classList.toggle("is-active", item === button);
      if (item === button) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    views.forEach((view) => view.hidden = view.dataset.view !== button.dataset.dashboardView);
  }));
  $$('[data-go-view]').forEach((button) => button.addEventListener("click", () => {
    const target = $(`[data-dashboard-view="${button.dataset.goView}"]`);
    if (target) target.click();
  }));

  const productResult = await api("api/products.php");
  const products = productResult.items || [];
  const chefResult = await api("api/products.php?action=chefs");
  const chefs = chefResult.items || [];
  const maglutuayResult = await api("api/maglutuay.php", { cache: "no-store" });
  let maglutuays = maglutuayResult.items || [];

  const cartResult = await api("api/dashboard.php?action=cart");
  const cart = new Map((cartResult.items || []).map((item) => [
    String(item.product_id),
    {
      ...item,
      product_id: String(item.product_id),
      price: Number(item.price),
      quantity: Number(item.quantity),
      available: item.product_status === "available" && item.chef_status === "active" && Number(item.accepting_orders) === 1,
    },
  ]));
  const selectedCartProductIds = new Set(
    [...cart.values()].filter((item) => item.available).map((item) => String(item.product_id))
  );
  const saveCartQuantity = async (productId, quantity) => {
    const form = new FormData();
    form.set("action", "cart_update");
    form.set("product_id", productId);
    form.set("quantity", String(quantity));
    await api("api/dashboard.php", { method: "POST", body: form });
  };
  const updateCartCount = () => {
    const count = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
    $$('[data-cart-count]').forEach((node) => node.textContent = count);
  };

  const chefList = $('[data-chef-list]');
  const homeChefs = $('[data-home-chefs]');
  const chefDirectory = $('[data-view="chefs"]');
  const chefSearchField = $('[data-chef-search-field]');
  const maglutuayDirectory = $('[data-maglutuay-directory]');
  const customerBookingsList = $('[data-customer-maglutuay-bookings]');
  const customerBookingHistoryList = $('[data-customer-maglutuay-booking-history]');
  const bookingDialog = $('[data-customer-booking-dialog]');
  const bookingForm = $('[data-customer-booking-form]');
  let selectedMaglutuay = null;
  let bookingAvailabilityRequest = 0;
  const formatBookingPrice = (amount) => `₱${Number(amount).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formatBookingDate = (date) => new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date(`${date}T00:00:00`));
  const renderMaglutuayDirectory = () => {
    if (!maglutuayDirectory) return;
    maglutuayDirectory.innerHTML = maglutuays.length ? maglutuays.map((maglutuay) => {
      const bookedDates = Array.isArray(maglutuay.booked_dates) ? maglutuay.booked_dates : [];
      const name = maglutuay.kitchen_name || maglutuay.name;
      const dailyRate = Number(maglutuay.daily_rate);
      return `<article class="maglutuay-card">
        <div class="maglutuay-card-head">
          ${maglutuay.profile_image
            ? `<img class="maglutuay-photo" src="${escapeHtml(maglutuay.profile_image)}" alt="Profile photo for ${escapeHtml(name)}" loading="lazy">`
            : `<span class="maglutuay-avatar" aria-hidden="true">${escapeHtml(name.charAt(0).toUpperCase())}</span>`}
          <div><h3>${escapeHtml(name)}</h3><p>Maglutuay · ${escapeHtml(maglutuay.name)}</p></div>
        </div>
        <p>${escapeHtml(maglutuay.specialty || "Local island cooking")}${maglutuay.area ? ` · ${escapeHtml(maglutuay.area)}` : ""}</p>
        <strong class="maglutuay-rate">${dailyRate > 0 ? `${formatBookingPrice(dailyRate)} / day` : "Daily rate not set"}</strong>
        <p class="maglutuay-booked-dates">${bookedDates.length
          ? `Unavailable (already booked): ${bookedDates.map(formatBookingDate).join(", ")}`
          : "No upcoming bookings. Choose a date to request a booking."}</p>
        <button class="button button-primary" type="button" data-book-chef="${Number(maglutuay.id)}"${dailyRate <= 0 ? " disabled" : ""}>Book for a celebration <span aria-hidden="true">→</span></button>
      </article>`;
    }).join("") : '<p class="customer-empty-note">No Maglutuay are listed yet.</p>';
  };
  const renderCustomerBookings = (bookings) => {
    if (!customerBookingsList || !customerBookingHistoryList) return;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const isUpcoming = (booking) => booking.booking_date >= today && ["Pending", "Confirmed"].includes(booking.status);
    const renderBooking = (booking, allowHide = false) => `
      <article class="customer-maglutuay-booking-card">
        <div><strong>${escapeHtml(formatBookingDate(booking.booking_date))}</strong><span>${escapeHtml(booking.kitchen_name || booking.chef_name)}</span></div>
        <p>${escapeHtml(booking.celebration_details)}</p>
        <div class="customer-maglutuay-booking-meta"><span>${formatBookingPrice(booking.daily_rate)} / day</span><span class="maglutuay-booking-status" data-status="${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span></div>
        ${allowHide && booking.status === "Cancelled" ? `<button class="customer-order-cancel" type="button" data-hide-cancelled-booking="${escapeHtml(booking.id)}">Delete from my history</button>` : ""}
      </article>`;
    const upcoming = bookings.filter(isUpcoming);
    const history = bookings.filter((booking) => !isUpcoming(booking));
    customerBookingsList.innerHTML = upcoming.length
      ? upcoming.map((booking) => renderBooking(booking)).join("")
      : '<p class="customer-empty-note">You have no upcoming celebration bookings.</p>';
    customerBookingHistoryList.innerHTML = history.length
      ? history.map((booking) => renderBooking(booking, true)).join("")
      : '<p class="customer-empty-note">Your booking history is empty.</p>';
  };
  const refreshMaglutuayDirectory = async () => {
    const result = await api("api/maglutuay.php", { cache: "no-store" });
    maglutuays = result.items || [];
    if (selectedMaglutuay) {
      selectedMaglutuay = maglutuays.find((item) => Number(item.id) === Number(selectedMaglutuay.id)) || selectedMaglutuay;
    }
    renderMaglutuayDirectory();
    if (bookingDialog?.open) updateCustomerBookingAvailability();
  };
  const refreshCustomerBookings = async () => {
    const result = await api("api/maglutuay.php?action=bookings");
    renderCustomerBookings(result.items || []);
  };
  renderMaglutuayDirectory();
  refreshCustomerBookings().catch((error) => {
    if (customerBookingsList) customerBookingsList.innerHTML = `<p class="customer-empty-note" role="alert">${escapeHtml(error.message)}</p>`;
  });
  customerBookingHistoryList?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-hide-cancelled-booking]");
    if (!button || !window.confirm("Remove this cancelled booking from your history? The Maglutuay will still be able to view the record.")) return;
    const form = new FormData();
    form.set("action", "hide_cancelled_booking");
    form.set("booking_id", button.dataset.hideCancelledBooking);
    button.disabled = true;
    button.textContent = "Removing…";
    try {
      await api("api/maglutuay.php", { method: "POST", body: form });
      await refreshCustomerBookings();
    } catch (error) {
      button.disabled = false;
      button.textContent = "Delete from my history";
      window.alert(error.message);
    }
  });

  const showCustomerBookingDialog = (chefId) => {
    selectedMaglutuay = maglutuays.find((item) => Number(item.id) === Number(chefId));
    if (!selectedMaglutuay || !bookingDialog || !bookingForm) return;
    const dateField = bookingForm.elements.booking_date;
    const today = new Date();
    dateField.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    dateField.value = "";
    bookingForm.elements.chef_id.value = String(selectedMaglutuay.id);
    bookingForm.elements.celebration_details.value = "";
    bookingDialog.querySelector("#customer-booking-title").textContent = `Book ${selectedMaglutuay.kitchen_name || selectedMaglutuay.name}`;
    bookingDialog.querySelector("[data-customer-booking-rate]").textContent = `${formatBookingPrice(selectedMaglutuay.daily_rate)} per day`;
    const feedback = bookingDialog.querySelector("[data-customer-booking-feedback]");
    feedback.textContent = "";
    feedback.dataset.state = "";
    updateCustomerBookingAvailability();
    bookingDialog.showModal();
  };
  async function updateCustomerBookingAvailability() {
    if (!selectedMaglutuay || !bookingForm || !bookingDialog) return;
    const requestId = ++bookingAvailabilityRequest;
    const date = bookingForm.elements.booking_date.value;
    const availability = bookingDialog.querySelector("[data-customer-booking-availability]");
    const total = bookingDialog.querySelector("[data-customer-booking-total]");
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
      const result = await api(
        `api/maglutuay.php?action=availability&chef_id=${encodeURIComponent(chefId)}&booking_date=${encodeURIComponent(date)}`,
        { cache: "no-store" }
      );
      if (requestId !== bookingAvailabilityRequest
        || Number(selectedMaglutuay?.id) !== chefId
        || bookingForm.elements.booking_date.value !== date) return;
      availability.dataset.state = result.available ? "available" : "unavailable";
      availability.textContent = result.available
        ? "This date is available with this Maglutuay."
        : "This date is already booked with this Maglutuay and is not available.";
      total.textContent = result.available
        ? `Total for 1 day: ${formatBookingPrice(selectedMaglutuay.daily_rate)}`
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
  maglutuayDirectory?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-book-chef]");
    if (button && !button.disabled) showCustomerBookingDialog(button.dataset.bookChef);
  });
  bookingDialog?.querySelector(".booking-close")?.addEventListener("click", () => bookingDialog.close());
  bookingForm?.elements.booking_date.addEventListener("input", updateCustomerBookingAvailability);
  bookingForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!selectedMaglutuay || bookingDialog.querySelector(".booking-submit").disabled) return;
    const feedback = bookingDialog.querySelector("[data-customer-booking-feedback]");
    const submit = bookingDialog.querySelector(".booking-submit");
    const form = new FormData(bookingForm);
    form.set("action", "book");
    submit.disabled = true;
    feedback.textContent = "Sending your booking request…";
    feedback.dataset.state = "";
    try {
      const result = await api("api/maglutuay.php", { method: "POST", body: form });
      feedback.textContent = `${result.message} Daily rate: ${formatBookingPrice(result.daily_rate)}.`;
      feedback.dataset.state = "success";
      await refreshMaglutuayDirectory();
      await refreshCustomerBookings();
    } catch (error) {
      feedback.textContent = error.message;
      feedback.dataset.state = "error";
      try {
        await refreshMaglutuayDirectory();
      } catch (refreshError) {
        console.error("Could not refresh celebration availability.", refreshError);
      }
    } finally {
      updateCustomerBookingAvailability();
    }
  });

  const chefCardMarkup = (chef) => `
    <article class="customer-chef-card">
      ${chef.profile_image ? `<img class="customer-chef-photo" src="${escapeHtml(chef.profile_image)}" alt="Profile photo for ${escapeHtml(chef.kitchen_name || chef.name)}" loading="lazy">` : ""}
      <span class="dashboard-card-label">MAGLUTUAY</span>
      <h2>${escapeHtml(chef.kitchen_name || chef.name)}</h2>
      <p>${escapeHtml(chef.specialty || "Local island cooking")}</p>
      ${chef.area ? `<p class="customer-chef-location">${escapeHtml(chef.area)}</p>` : ""}
      <p>${chef.accepting_orders ? "Accepting orders" : "Not accepting orders"}</p>
      <button class="customer-chef-button" type="button" data-chef-profile-id="${chef.id}">View kitchen profile <span aria-hidden="true">→</span></button>
    </article>`;
  const renderChefCards = (container, list) => {
    if (container) container.innerHTML = list.length
      ? list.map(chefCardMarkup).join("")
      : '<p class="customer-empty-note">No matching Maglutuay found.</p>';
  };
  renderChefCards(chefList, chefs);
  renderChefCards(homeChefs, chefs.slice(0, 3));
  const chefSearch = $('[data-chef-search]');
  if (chefSearch) chefSearch.addEventListener("input", () => {
    const query = chefSearch.value.trim().toLocaleLowerCase();
    renderChefCards(chefList, chefs.filter((chef) =>
      [chef.name, chef.kitchen_name, chef.specialty, chef.area]
        .some((value) => String(value || "").toLocaleLowerCase().includes(query))
    ));
  });

  const categoryMenu = $('[data-category-menu]');
  const categoryList = $('[data-category-list]');
  const chefMenu = $('[data-chef-menu]');
  const categorySearch = $('[data-category-search]');
  const bindProductReviewButtons = (container) => {
    if (!container || container.dataset.productReviewsBound === "true") return;
    container.dataset.productReviewsBound = "true";
    container.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-load-product-reviews]");
      if (!button || !container.contains(button)) return;
      const productId = button.dataset.loadProductReviews;
      const reviewList = container.querySelector(`[data-product-reviews="${productId}"]`);
      if (!reviewList) return;
      if (!reviewList.hidden) {
        reviewList.hidden = true;
        button.textContent = "Read reviews";
        button.setAttribute("aria-expanded", "false");
        return;
      }
      reviewList.hidden = false;
      button.setAttribute("aria-expanded", "true");
      if (reviewList.dataset.loaded === "true") {
        button.textContent = "Hide reviews";
        return;
      }
      button.disabled = true;
      button.textContent = "Loading reviews...";
      reviewList.innerHTML = '<p class="customer-empty-note">Loading reviews...</p>';
      try {
        const result = await api(`api/products.php?action=product_reviews&product_id=${encodeURIComponent(productId)}`);
        reviewList.innerHTML = result.items.length
          ? result.items.map(publicReviewMarkup).join("")
          : '<p class="customer-empty-note">No reviews yet.</p>';
        reviewList.dataset.loaded = "true";
        button.textContent = "Hide reviews";
      } catch (error) {
        reviewList.innerHTML = `<p class="customer-empty-note" role="status">${escapeHtml(error.message)}</p>`;
        button.textContent = "Try again";
      } finally {
        button.disabled = false;
      }
    });
  };
  const dishMarkup = (product) => {
    const canOrder = product.status === "available"
      && product.chef_status === "active"
      && Number(product.accepting_orders) === 1;
    const statusText = product.status !== "available" ? "Unavailable" : canOrder ? "Available" : "Orders paused";
    return `
      <article class="customer-food-card">
        ${product.image ? `<div class="customer-food-image-wrap"><img class="customer-food-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.product_name)}" loading="lazy"></div>` : ""}
        <div class="customer-food-copy">
          <span class="food-status ${canOrder ? "is-available" : "is-unavailable"}">${statusText}</span>
          <span class="dashboard-card-label">${escapeHtml(product.category || "Island food")}</span>
          <h3>${escapeHtml(product.product_name)}</h3>
          <p>${escapeHtml(product.description || "")}</p>
          ${productRatingMarkup(product)}
          <div class="customer-food-footer"><strong>₱${Number(product.price).toLocaleString("en-PH")}</strong>
            <button class="customer-add-button" type="button" data-server-add="${product.id}" ${canOrder ? "" : "disabled"}>${canOrder ? "Add to cart +" : statusText}</button>
          </div>
        </div>
      </article>`;
  };
  bindProductReviewButtons(categoryMenu);
  bindProductReviewButtons(chefMenu);

  let selectedChefProfileId = null;
  const renderChefProfile = async (chefId) => {
    const chef = chefs.find((item) => Number(item.id) === Number(chefId));
    if (!chef || !chefMenu) return;
    selectedChefProfileId = Number(chef.id);
    chefMenu.hidden = false;
    chefMenu.innerHTML = '<p class="customer-empty-note">Loading kitchen menu...</p>';
    chefMenu.scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      const result = await api(`api/products.php?action=chef_menu&chef_id=${encodeURIComponent(chef.id)}`);
      if (selectedChefProfileId !== Number(chef.id)) return;
      const acceptingOrders = Boolean(chef.accepting_orders);
      chefMenu.innerHTML = `
        <button class="customer-inline-link chef-profile-back" type="button" data-back-to-chefs>← Back to all Maglutuay</button>
        <div class="chef-public-profile">
          ${chef.profile_image
            ? `<img class="customer-chef-photo" src="${escapeHtml(chef.profile_image)}" alt="Profile photo for ${escapeHtml(chef.kitchen_name || chef.name)}">`
            : `<span class="customer-chef-avatar" aria-hidden="true">${escapeHtml((chef.kitchen_name || chef.name).charAt(0).toUpperCase())}</span>`}
          <div class="chef-public-profile-copy">
            <span class="dashboard-card-label">MAGLUTUAY</span>
            <h2>${escapeHtml(chef.kitchen_name || chef.name)}</h2>
            <p>${escapeHtml(chef.specialty || "Local island cooking")}${chef.area ? ` · ${escapeHtml(chef.area)}` : ""}</p>
            <span class="food-status ${acceptingOrders ? "is-available" : "is-unavailable"}">${acceptingOrders ? "Accepting orders" : "Not accepting orders"}</span>
          </div>
          <button class="button button-primary" type="button" data-message-chef-id="${chef.id}">Message this Maglutuay <span aria-hidden="true">→</span></button>
        </div>
        <div class="customer-section-heading"><div><span class="dashboard-card-label">FROM THIS KITCHEN</span><h2>${escapeHtml(chef.kitchen_name || chef.name)}'s menu</h2></div></div>
        <div class="customer-menu-grid">
          ${result.items.length ? result.items.map((product) => {
            const isAvailable = product.status === "available";
            const canOrder = isAvailable && acceptingOrders;
            const statusText = !isAvailable ? "Unavailable" : canOrder ? "Available" : "Orders paused";
            return `<article class="customer-food-card">
              ${product.image ? `<div class="customer-food-image-wrap"><img class="customer-food-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.product_name)}" loading="lazy"></div>` : ""}
              <div class="customer-food-copy">
                <span class="dashboard-card-label">${escapeHtml(product.category || "Island food")}</span>
                <h3>${escapeHtml(product.product_name)}</h3>
                <p>${escapeHtml(product.description || "")}</p>
                ${productRatingMarkup(product)}
                <div class="chef-public-food-meta">
                  <strong>₱${Number(product.price).toLocaleString("en-PH")}</strong>
                  <span class="food-status ${canOrder ? "is-available" : "is-unavailable"}">${statusText}</span>
                </div>
                <div class="customer-food-footer">
                  <span></span>
                  <button class="customer-add-button" type="button" data-server-add="${product.id}" ${canOrder ? "" : "disabled"}>${canOrder ? "Add to cart +" : statusText}</button>
                </div>
              </div>
            </article>`;
          }).join("") : '<p class="customer-empty-note">This kitchen has not added any dishes yet.</p>'}
        </div>`;
      bindServerAddButtons(chefMenu);
    } catch (error) {
      if (selectedChefProfileId === Number(chef.id)) {
        chefMenu.innerHTML = `<p class="customer-empty-note" role="status">${escapeHtml(error.message)}</p>`;
      }
    }
  };

  const categories = [...new Set(products.map((product) => String(product.category || "").trim()).filter(Boolean))].sort();
  let selectedCategory = "";
  if (categoryList) categoryList.innerHTML = [
    '<button class="customer-category-button is-active" type="button" data-category-filter="">All dishes</button>',
    ...categories.map((category) => `<button class="customer-category-button" type="button" data-category-filter="${escapeHtml(category)}">${escapeHtml(category)}</button>`),
  ].join("");
  const renderCategoryMenu = () => {
    const query = categorySearch?.value.trim().toLocaleLowerCase() || "";
    const filtered = products.filter((product) => {
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      const searchable = [product.product_name, product.category, product.description, product.chef_name, product.kitchen_name]
        .join(" ").toLocaleLowerCase();
      return matchesCategory && searchable.includes(query);
    });
    if (categoryMenu) categoryMenu.innerHTML = filtered.length
      ? filtered.map(dishMarkup).join("")
      : '<p class="customer-empty-note">No dishes match your search.</p>';
    bindServerAddButtons(categoryMenu);
  };
  if (categoryList) categoryList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category-filter]");
    if (!button) return;
    selectedCategory = button.dataset.categoryFilter;
    $$("[data-category-filter]", categoryList).forEach((item) => item.classList.toggle("is-active", item === button));
    renderCategoryMenu();
  });
  if (categorySearch) categorySearch.addEventListener("input", renderCategoryMenu);
  renderCategoryMenu();

  async function addProductToCart(button) {
    const product = products.find((item) => String(item.id) === button.dataset.serverAdd);
    if (!product) return;
    const key = String(product.id);
    const existing = cart.get(key);
    const quantity = existing ? existing.quantity + 1 : 1;
    try {
      await saveCartQuantity(key, quantity);
      cart.set(key, {
        product_id: key,
        quantity,
        name: product.product_name,
        description: product.description || "",
        category: product.category || "",
        image: product.image || "",
        price: Number(product.price),
        chef_id: product.chef_id,
        chef_name: product.chef_name || "",
        kitchen_name: product.kitchen_name || "",
        available: true,
      });
      selectedCartProductIds.add(key);
      renderCart();
      updateCartCount();
      $('[data-dashboard-view="cart"]')?.click();
    } catch (error) {
      window.alert(error.message);
    }
  }
  function bindServerAddButtons(container) {
    if (!container) return;
    $$("[data-server-add]", container).forEach((button) => {
      button.addEventListener("click", () => addProductToCart(button));
    });
  }
  bindServerAddButtons(chefMenu);

  updateCartCount();

  const cartContainer = $('[data-cart-items]');
  const cartTotal = $('[data-cart-total]');
  const renderCart = () => {
    const items = [...cart.values()];
    if (cartContainer) cartContainer.innerHTML = items.length ? items.map((item) => `
      <article class="customer-cart-row">
        <div class="customer-cart-item">
          ${item.image
            ? `<img class="customer-cart-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">`
            : '<span class="customer-cart-image-placeholder" aria-hidden="true">🍲</span>'}
          <div class="customer-cart-copy">
            <label class="customer-cart-select">
              <input type="checkbox" data-cart-select="${escapeHtml(item.product_id)}" ${selectedCartProductIds.has(String(item.product_id)) ? "checked" : ""} ${item.available ? "" : "disabled"} />
              <span>Order this dish</span>
            </label>
            <span class="customer-cart-chef">${escapeHtml(item.kitchen_name || item.chef_name || "Local Maglutuay")}</span>
            <h2>${escapeHtml(item.name)}</h2>
            <p>${escapeHtml(item.description || "No description provided.")}</p>
            <span class="customer-cart-category">${escapeHtml(item.category || "Menu item")}</span>
            <span class="customer-cart-price">₱${item.price.toLocaleString("en-PH")} each</span>
            ${item.available ? "" : '<span class="customer-cart-unavailable">Currently unavailable</span>'}
          </div>
        </div>
        <div class="customer-cart-actions">
          <strong>₱${(item.price * item.quantity).toLocaleString("en-PH")}</strong>
          <div class="customer-cart-controls">
            <div class="customer-quantity-controls">
              <button type="button" data-cart-minus="${escapeHtml(item.product_id)}" aria-label="Remove one ${escapeHtml(item.name)}">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-cart-plus="${escapeHtml(item.product_id)}" aria-label="Add one ${escapeHtml(item.name)}">+</button>
            </div>
          </div>
        </div>
      </article>`).join("") : '<p class="customer-empty-note">Your cart is empty.</p>';
    const selectedItems = items.filter((item) => selectedCartProductIds.has(String(item.product_id)));
    const selectedSubtotal = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const selectedCount = $('[data-cart-selected-count]');
    if (selectedCount) selectedCount.textContent = String(selectedItems.length);
    const selectedSubtotalElement = $('[data-cart-subtotal]');
    if (selectedSubtotalElement) selectedSubtotalElement.textContent = `₱${selectedSubtotal.toLocaleString("en-PH")}`;
    if (cartTotal) cartTotal.hidden = items.length === 0;
    const unavailable = items.some((item) => !item.available);
    const feedback = $('[data-cart-feedback]');
    if (feedback) feedback.textContent = unavailable ? "Unavailable dishes cannot be selected for checkout." : "";
    const checkoutButton = $('[data-checkout]');
    if (checkoutButton) checkoutButton.disabled = selectedItems.length === 0 || selectedItems.some((item) => !item.available);

    $$('[data-cart-select]', cartContainer).forEach((checkbox) => checkbox.addEventListener("change", () => {
      if (checkbox.checked) selectedCartProductIds.add(checkbox.dataset.cartSelect);
      else selectedCartProductIds.delete(checkbox.dataset.cartSelect);
      renderCart();
    }));
    $$('[data-cart-minus]', cartContainer).forEach((button) => button.addEventListener("click", async () => {
      const item = cart.get(button.dataset.cartMinus); if (!item) return;
      const quantity = item.quantity - 1;
      try {
        await saveCartQuantity(button.dataset.cartMinus, Math.max(0, quantity));
        if (quantity <= 0) {
          cart.delete(button.dataset.cartMinus);
          selectedCartProductIds.delete(button.dataset.cartMinus);
        }
        else item.quantity = quantity;
        renderCart();
        updateCartCount();
      } catch (error) {
        window.alert(error.message);
      }
    }));
    $$('[data-cart-plus]', cartContainer).forEach((button) => button.addEventListener("click", async () => {
      const item = cart.get(button.dataset.cartPlus); if (!item) return; item.quantity += 1;
      try {
        await saveCartQuantity(button.dataset.cartPlus, item.quantity);
        renderCart();
        updateCartCount();
      } catch (error) {
        item.quantity -= 1;
        window.alert(error.message);
      }
    }));
  };
  renderCart();

  const checkoutButton = $('[data-checkout]');
  if (checkoutButton) checkoutButton.addEventListener("click", () => {
    const selectedProductIds = [...selectedCartProductIds].filter((productId) => cart.has(productId));
    if (!selectedProductIds.length) return;
    window.location.href = `checkout.php?product_ids=${encodeURIComponent(selectedProductIds.join(","))}`;
  });

  const ordersResult = await api("api/dashboard.php?action=orders");
  const orders = ordersResult.items || [];
  const orderContainer = $('[data-customer-orders]');
  const orderFilters = $('[data-customer-order-filters]');
  const orderFilterLabels = { all: "orders", pending: "pending", accepted: "accepted", cancelled: "cancelled", delivery: "to be delivered" };
  let selectedOrderFilter = "all";
  const matchingOrderFilter = (order, filter) => {
    if (filter === "pending") return order.order_status === "Pending";
    if (filter === "accepted") return order.order_status === "Confirmed";
    if (filter === "cancelled") return order.order_status === "Cancelled";
    if (filter === "delivery") return ["Confirmed", "Preparing", "Ready"].includes(order.order_status);
    return true;
  };
  const renderCustomerOrders = () => {
    if (!orderContainer) return;
    $$("[data-order-filter]", orderFilters).forEach((button) => {
      const filter = button.dataset.orderFilter;
      const count = orders.filter((order) => matchingOrderFilter(order, filter)).length;
      const countElement = button.querySelector("[data-order-filter-count]");
      if (countElement) countElement.textContent = String(count);
      button.classList.toggle("is-active", filter === selectedOrderFilter);
      button.setAttribute("aria-pressed", String(filter === selectedOrderFilter));
    });
    const filteredOrders = orders.filter((order) => matchingOrderFilter(order, selectedOrderFilter));
    if (!filteredOrders.length) {
      orderContainer.innerHTML = orders.length
        ? `<p class="customer-empty-note">No ${orderFilterLabels[selectedOrderFilter]} orders right now.</p>`
        : '<p class="customer-empty-note">No orders yet.</p>';
    } else {
      orderContainer.innerHTML = filteredOrders.map((order) => {
        const deliveryLocation = [order.delivery_area, order.delivery_address].filter(Boolean).join(" · ");
        const mapQuery = [order.delivery_address, order.delivery_area].filter(Boolean).join(", ");
        const mapUrl = selectedOrderFilter === "delivery" && mapQuery
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
          : "";
        const mapEmbedUrl = mapUrl
          ? `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`
          : "";
        const displayedStatus = order.order_status === "Confirmed" ? "Accepted by Maglutuay" : order.order_status;
        return `
          <article class="customer-order-card">
            <div class="customer-order-heading">
              <div><span class="dashboard-card-label">ORDER #${escapeHtml(order.id)}</span><h2>${escapeHtml(order.chef_name)}</h2></div>
              <span class="customer-order-status">${escapeHtml(displayedStatus)}</span>
            </div>
            <p>${(order.items || []).map((item) => `${escapeHtml(item.product_name)} × ${Number(item.quantity)}`).join(", ")}</p>
            <div class="customer-order-location">
              <strong>Delivery location</strong>
              <p>${escapeHtml(deliveryLocation || "Location unavailable")}</p>
              ${mapUrl ? `<a class="customer-order-map-link" href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener noreferrer">Open delivery location in Maps ↗</a>` : ""}
              ${mapEmbedUrl ? `<iframe class="customer-order-map" src="${escapeHtml(mapEmbedUrl)}" title="Google Maps showing the delivery destination" loading="lazy" referrerpolicy="no-referrer" allowfullscreen></iframe><small class="customer-order-map-note">This map shows the saved delivery destination, not live food or courier tracking.</small>` : ""}
            </div>
            <div class="customer-order-footer">
              <span>${escapeHtml(order.payment_method || "Cash on Delivery")} · ${order.payment_status === "paid" ? "Paid" : "Due on delivery"}</span>
              <strong>₱${Number(order.total_amount).toLocaleString("en-PH")}</strong>
            </div>
            ${order.order_status === "Pending"
              ? `<button class="customer-order-cancel" type="button" data-cancel-order="${escapeHtml(order.id)}">Cancel order</button>`
              : order.order_status === "Cancelled"
                ? `<button class="customer-order-cancel" type="button" data-hide-cancelled-order="${escapeHtml(order.id)}">Delete from my history</button>`
                : ""}
          </article>`;
      }).join("");
    }
    const openOrderCount = orders.filter((order) => !["Completed", "Cancelled"].includes(order.order_status)).length;
    if ($('[data-customer-order-count]')) $('[data-customer-order-count]').textContent = String(openOrderCount);
  };
  renderCustomerOrders();
  orderFilters?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-order-filter]");
    if (!button) return;
    selectedOrderFilter = button.dataset.orderFilter;
    renderCustomerOrders();
  });
  orderContainer?.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest("[data-hide-cancelled-order]");
    if (deleteButton) {
      const order = orders.find((item) => String(item.id) === deleteButton.dataset.hideCancelledOrder);
      if (!order || order.order_status !== "Cancelled"
        || !window.confirm("Remove this cancelled order from your history? The Maglutuay will still be able to view the record.")) return;
      const feedback = $('[data-order-feedback]');
      const form = new FormData();
      form.set("action", "hide_cancelled_order");
      form.set("order_id", deleteButton.dataset.hideCancelledOrder);
      deleteButton.disabled = true;
      deleteButton.textContent = "Removing…";
      if (feedback) feedback.textContent = "";
      try {
        await api("api/dashboard.php", { method: "POST", body: form });
        orders.splice(orders.indexOf(order), 1);
        if (feedback) feedback.textContent = `Cancelled order #${order.id} was removed from your history.`;
        renderCustomerOrders();
      } catch (error) {
        if (feedback) feedback.textContent = error.message;
        deleteButton.disabled = false;
        deleteButton.textContent = "Delete from my history";
      }
      return;
    }
    const button = event.target.closest("[data-cancel-order]");
    if (!button) return;
    const order = orders.find((item) => String(item.id) === button.dataset.cancelOrder);
    if (!order) return;
    const feedback = $('[data-order-feedback]');
    const form = new FormData();
    form.set("action", "cancel_order");
    form.set("order_id", button.dataset.cancelOrder);
    button.disabled = true;
    button.textContent = "Cancelling...";
    if (feedback) feedback.textContent = "";
    try {
      await api("api/dashboard.php", { method: "POST", body: form });
      order.order_status = "Cancelled";
      if (feedback) feedback.textContent = `Order #${order.id} was cancelled.`;
      renderCustomerOrders();
    } catch (error) {
      if (feedback) feedback.textContent = error.message;
      button.disabled = false;
      button.textContent = "Cancel order";
    }
  });

  const reviewsResult = await api("api/dashboard.php?action=reviews");
  const reviews = reviewsResult.items || [];
  const reviewOrders = $('[data-customer-review-orders]');
  const reviewHistory = $('[data-customer-review-history]');
  if (reviewOrders) {
    const completedOrders = orders.filter((order) => order.order_status === "Completed");
    const reviewable = completedOrders.flatMap((order) => (order.items || [])
      .filter((item) => Number(item.product_id) > 0 && !reviews.some((review) =>
        Number(review.order_id) === Number(order.id) && Number(review.product_id) === Number(item.product_id)
      ))
      .map((item) => ({ order, item })));
    reviewOrders.innerHTML = reviewable.length ? reviewable.map(({ order, item }) => `
      <article class="customer-order-card">
        <h3>Order #${order.id} · ${escapeHtml(item.product_name)}</h3>
        <form class="customer-review-form" data-review-order="${order.id}" data-review-product="${Number(item.product_id)}">
          <label>Seashell rating (1-5)<select name="rating" required>
            <option value="">Choose a rating</option>
            ${[1, 2, 3, 4, 5].map((rating) => `<option value="${rating}">${rating} ${ratingShells(rating)}</option>`).join("")}
          </select></label>
          <label>Your food review<textarea name="comment" rows="3" maxlength="700" required placeholder="Share what you thought of this dish..."></textarea></label>
          <button class="button button-primary" type="submit">Review this dish</button>
        </form>
      </article>`).join("") : '<p class="customer-empty-note">No completed orders need a review.</p>';
  }
  if (reviewHistory) {
    reviewHistory.innerHTML = reviews.length ? reviews.map((review) => `
      <article class="customer-review-card">
        <h3>${escapeHtml(review.product_name || review.chef_name)}</h3>
        <strong>${Number(review.rating)} / 5 ${ratingShells(review.rating)}</strong>
        <p>${escapeHtml(review.chef_name)}</p>
        <p>${escapeHtml(review.comment || "")}</p>
      </article>`).join("") : '<p class="customer-empty-note">Reviews you share will appear here.</p>';
  }
  $$('[data-review-order]', reviewOrders).forEach((form) => form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const submitButton = form.querySelector('[type="submit"]');
    data.set("action", "add_review");
    data.set("order_id", form.dataset.reviewOrder);
    data.set("product_id", form.dataset.reviewProduct);
    data.set("rating", data.get("rating"));
    data.set("comment", data.get("comment"));
    submitButton.disabled = true;
    try {
      await api("api/dashboard.php", { method: "POST", body: data });
      $('[data-review-page-feedback]').textContent = "Your review was saved to the database.";
      window.location.reload();
    } catch (error) {
      $('[data-review-page-feedback]').textContent = error.message;
      submitButton.disabled = false;
    }
  }));

  const messageResult = await api("api/dashboard.php?action=messages");
  let conversationMessages = messageResult.items || [];
  const messageChefList = $('[data-message-chef-list]');
  const messageSearch = $('[data-message-search]');
  const chatLayout = $('[data-chat-layout]');
  const chatEmpty = $('[data-chat-empty]');
  const chatConversation = $('[data-chat-conversation]');
  const chatProfile = $('[data-chat-profile]');
  const chatThread = $('[data-chat-thread]');
  const chatForm = $('[data-chat-form]');
  let selectedMessageChef = null;
  const messagesForChef = (chefId) => conversationMessages.filter((message) => Number(message.chef_id) === Number(chefId));
  const renderMessageContacts = () => {
    const query = messageSearch?.value.trim().toLocaleLowerCase() || "";
    const matches = chefs.filter((chef) => {
      const recentMessages = messagesForChef(chef.id).map((message) => message.message).join(" ");
      return [chef.name, chef.kitchen_name, chef.specialty, chef.area, recentMessages]
        .some((value) => String(value || "").toLocaleLowerCase().includes(query));
    });
    if (messageChefList) messageChefList.innerHTML = matches.length ? matches.map((chef) => {
      const recent = messagesForChef(chef.id).slice(-1)[0];
      return `<button class="message-chef-contact${selectedMessageChef?.id === chef.id ? " is-active" : ""}" type="button" data-open-chat-chef="${chef.id}" aria-pressed="${selectedMessageChef?.id === chef.id}">
        ${chef.profile_image
          ? `<img src="${escapeHtml(chef.profile_image)}" alt="" loading="lazy">`
          : `<span class="message-chef-avatar" aria-hidden="true">${escapeHtml((chef.kitchen_name || chef.name).charAt(0).toUpperCase())}</span>`}
        <span class="message-chef-contact-copy"><strong>${escapeHtml(chef.kitchen_name || chef.name)}</strong><small>${escapeHtml(recent?.message || chef.specialty || "Start a conversation")}</small></span>
      </button>`;
    }).join("") : '<p class="customer-empty-note">No Maglutuay match your search.</p>';
  };
  const renderChatThread = () => {
    if (!selectedMessageChef || !chatThread) return;
    const name = selectedMessageChef.kitchen_name || selectedMessageChef.name;
    const messages = messagesForChef(selectedMessageChef.id);
    chatThread.innerHTML = messages.length ? messages.map((message) => {
      const outgoing = Number(message.sender_id) === Number(session.id);
      const time = new Date(message.created_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" });
      return `<div class="chat-message-row ${outgoing ? "is-outgoing" : "is-incoming"}">
        <span>${outgoing ? "You" : escapeHtml(name)}</span>
        <p class="chat-bubble">${escapeHtml(message.message)}</p>
        <time class="chat-message-time" datetime="${escapeHtml(message.created_at)}">${escapeHtml(time)}</time>
      </div>`;
    }).join("") : `<p class="chat-first-message">No messages with ${escapeHtml(name)} yet. Say hello!</p>`;
    chatThread.scrollTop = chatThread.scrollHeight;
  };
  const openMessageConversation = (chefId) => {
    selectedMessageChef = chefs.find((chef) => Number(chef.id) === Number(chefId)) || null;
    if (!selectedMessageChef) return;
    const name = selectedMessageChef.kitchen_name || selectedMessageChef.name;
    chatLayout?.classList.add("is-conversation-open");
    chatEmpty.hidden = true;
    chatConversation.hidden = false;
    chatProfile.innerHTML = `${selectedMessageChef.profile_image
      ? `<img src="${escapeHtml(selectedMessageChef.profile_image)}" alt="">`
      : `<span class="message-chef-avatar" aria-hidden="true">${escapeHtml(name.charAt(0).toUpperCase())}</span>`}
      <div><h2>${escapeHtml(name)}</h2><p>${escapeHtml(selectedMessageChef.specialty || "Local island cooking")}${selectedMessageChef.area ? ` · ${escapeHtml(selectedMessageChef.area)}` : ""}</p></div>`;
    renderChatThread();
    renderMessageContacts();
  };
  if (messageSearch) messageSearch.addEventListener("input", renderMessageContacts);
  if (messageChefList) messageChefList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-open-chat-chef]");
    if (button) openMessageConversation(button.dataset.openChatChef);
  });
  const chatBackButton = $('[data-chat-back]');
  if (chatBackButton) chatBackButton.addEventListener("click", () => {
    selectedMessageChef = null;
    chatConversation.hidden = true;
    chatLayout?.classList.remove("is-conversation-open");
    chatForm?.reset();
    $('[data-chat-feedback]').textContent = "";
    renderMessageContacts();
  });
  [chefList, homeChefs].filter(Boolean).forEach((list) => list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-chef-profile-id]");
    if (!button) return;
    const chefsTab = $('[data-dashboard-view="chefs"]');
    if (chefsTab && !chefsTab.classList.contains("is-active")) chefsTab.click();
    chefDirectory?.classList.add("is-profile-open");
    if (chefList) chefList.hidden = true;
    if (chefSearchField) chefSearchField.hidden = true;
    renderChefProfile(button.dataset.chefProfileId);
  }));
  if (chefMenu) chefMenu.addEventListener("click", (event) => {
    const backButton = event.target.closest("[data-back-to-chefs]");
    if (backButton) {
      selectedChefProfileId = null;
      chefMenu.hidden = true;
      chefDirectory?.classList.remove("is-profile-open");
      if (chefList) {
        chefList.hidden = false;
        renderChefCards(chefList, chefs);
      }
      if (chefSearchField) chefSearchField.hidden = false;
      if (chefSearch) chefSearch.value = "";
      return;
    }
    const button = event.target.closest("[data-message-chef-id]");
    if (!button) return;
    openMessageConversation(button.dataset.messageChefId);
    $('[data-dashboard-view="messages"]')?.click();
  });
  if (chatForm) chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!selectedMessageChef) return;
    const input = chatForm.elements.message;
    const message = input.value.trim();
    if (!message) return;
    const data = new FormData();
    data.set("action", "send_message");
    data.set("recipient_id", String(selectedMessageChef.id));
    data.set("message", message);
    const submit = chatForm.querySelector('[type="submit"]');
    submit.disabled = true;
    $('[data-chat-feedback]').textContent = "";
    try {
      const result = await api("api/dashboard.php", { method: "POST", body: data });
      conversationMessages.push({
        id: result.id,
        customer_id: session.id,
        chef_id: selectedMessageChef.id,
        sender_id: session.id,
        sender_name: session.name,
        sender_role: "customer",
        message,
        created_at: new Date().toISOString(),
      });
      input.value = "";
      renderChatThread();
      renderMessageContacts();
    } catch (error) {
      $('[data-chat-feedback]').textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });
  $$(".chat-emoji-picker [data-chat-emoji]").forEach((button) => button.addEventListener("click", () => {
    const input = chatForm?.elements.message;
    if (!input) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    input.setRangeText(button.dataset.chatEmoji, start, end, "end");
    input.focus();
  }));
  renderMessageContacts();
  const notifications = [
    ...orders.map((order) => ({
      date: order.created_at,
      text: `Order #${order.id} from ${order.chef_name}: ${order.order_status}`,
    })),
    ...conversationMessages.filter((message) => message.sender_role === "chef").map((message) => ({
      date: message.created_at,
      text: `${message.kitchen_name || message.chef_name} sent you a message.`,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));
  const notificationPanel = $('[data-customer-notifications]');
  if (notificationPanel && notifications.length) {
    notificationPanel.innerHTML = `
      <span aria-hidden="true">♧</span>
      <h2>Your latest updates</h2>
      ${notifications.map((notification) => `<p>${escapeHtml(notification.text)} · ${escapeHtml(notification.date)}</p>`).join("")}`;
  }

}

async function initChef(profile, session) {
  const settingsOverview = $('[data-chef-settings-overview]');
  const settingsForm = $('[data-chef-settings]');
  const settingsPanels = $$('[data-chef-settings-panel]', settingsForm);
  const settingsFeedback = $('[data-chef-settings-feedback]', settingsForm);
  const settingsOverviewFeedback = $('[data-chef-settings-overview-feedback]');
  const profileImageInput = settingsForm?.elements.profile_image;
  const profileImagePreview = settingsForm?.querySelector("[data-chef-profile-preview]");
  const profileImagePlaceholder = settingsForm?.querySelector("[data-chef-profile-placeholder]");
  const overviewPhoto = $('[data-chef-settings-overview-photo]');
  const overviewPhotoPlaceholder = $('[data-chef-settings-overview-placeholder]');
  let activeSettingsPanel = "";
  let previewUrl = null;

  const showProfileImage = (src) => {
    if (profileImagePreview) {
      profileImagePreview.hidden = !src;
      profileImagePreview.removeAttribute("src");
      if (src) profileImagePreview.src = src;
    }
    if (profileImagePlaceholder) profileImagePlaceholder.hidden = Boolean(src);
    if (overviewPhoto) {
      overviewPhoto.hidden = !src;
      overviewPhoto.removeAttribute("src");
      if (src) overviewPhoto.src = src;
    }
    if (overviewPhotoPlaceholder) overviewPhotoPlaceholder.hidden = Boolean(src);
  };
  const updateSettingsOverview = () => {
    $('[data-chef-settings-kitchen-name]').textContent = profile.kitchen_name || `${profile.name}'s Kitchen`;
    $('[data-chef-settings-specialty]').textContent = profile.specialty || "Add a kitchen specialty";
    const location = [profile.area, profile.address].filter(Boolean).join(" · ");
    const phone = profile.phone || "No phone number set";
    $('[data-chef-settings-location-summary]').textContent = `${phone} · ${location || "No kitchen location set"}`;
    const acceptingOrders = profile.accepting_orders == null || Boolean(Number(profile.accepting_orders));
    $('[data-chef-settings-availability-summary]').textContent =
      acceptingOrders ? "Your kitchen is visible as accepting orders." : "Your kitchen is currently not accepting orders.";
    const textSize = settingsForm?.elements.textSize.value === "large" ? "Larger" : "Default";
    const highContrast = Boolean(settingsForm?.elements.highContrast.checked);
    const reduceMotion = Boolean(settingsForm?.elements.reduceMotion.checked);
    $('[data-chef-settings-accessibility-summary]').textContent =
      `Text: ${textSize} · High contrast: ${highContrast ? "On" : "Off"} · Reduce motion: ${reduceMotion ? "On" : "Off"}`;
  };
  const populateSettingsForm = () => {
    if (!settingsForm) return;
    settingsForm.elements.kitchenName.value = profile.kitchen_name || `${profile.name}'s Kitchen`;
    settingsForm.elements.specialty.value = profile.specialty || "";
    settingsForm.elements.dailyRate.value = Number(profile.daily_rate) || 0;
    settingsForm.elements.phone.value = profile.phone || "";
    settingsForm.elements.area.value = profile.area || "";
    settingsForm.elements.address.value = profile.address || "";
    settingsForm.elements.acceptingOrders.checked =
      profile.accepting_orders == null || Boolean(Number(profile.accepting_orders));
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    if (profileImageInput) profileImageInput.value = "";
    showProfileImage(profile.profile_image || "");
  };
  const showSettingsOverview = (resetForm = false) => {
    if (!settingsForm || !settingsOverview) return;
    if (resetForm) populateSettingsForm();
    activeSettingsPanel = "";
    settingsPanels.forEach((panel) => panel.hidden = true);
    settingsForm.hidden = true;
    settingsOverview.hidden = false;
    updateSettingsOverview();
  };
  const openSettingsPanel = (panelName) => {
    if (!settingsForm || !settingsOverview || !settingsPanels.some((panel) => panel.dataset.chefSettingsPanel === panelName)) return;
    populateSettingsForm();
    activeSettingsPanel = panelName;
    settingsPanels.forEach((panel) => panel.hidden = panel.dataset.chefSettingsPanel !== panelName);
    settingsOverview.hidden = true;
    settingsForm.hidden = false;
    if (settingsFeedback) settingsFeedback.textContent = "";
  };
  if (settingsForm) {
    populateSettingsForm();
    updateSettingsOverview();
    $$("[data-chef-settings-edit]", settingsOverview).forEach((button) => {
      button.addEventListener("click", () => openSettingsPanel(button.dataset.chefSettingsEdit));
    });
    $('[data-chef-settings-back]', settingsForm)?.addEventListener("click", () => showSettingsOverview(true));
    $('[data-chef-view="settings"]')?.addEventListener("click", () => showSettingsOverview(true));
    profileImageInput?.addEventListener("change", () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = profileImageInput.files[0] ? URL.createObjectURL(profileImageInput.files[0]) : null;
      showProfileImage(previewUrl || profile.profile_image || "");
    });
    settingsForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (activeSettingsPanel === "accessibility") {
        const accessibilitySettings = settingsForm.querySelector("[data-accessibility-settings]");
        accessibilitySettings.dispatchEvent(new Event("change"));
        if (accessibilitySettings.dataset.saveStatus !== "saved") return;
        if (settingsOverviewFeedback) settingsOverviewFeedback.textContent = "Accessibility settings saved in this browser.";
        showSettingsOverview();
        return;
      }

      const saveButton = settingsForm.querySelector('[type="submit"]');
      const form = new FormData(settingsForm);
      form.set("action", "update_profile");
      form.set("name", profile.name);
      form.set("email", profile.email);
      form.set("kitchen_name", settingsForm.elements.kitchenName.value);
      form.set("specialty", settingsForm.elements.specialty.value);
      form.set("daily_rate", settingsForm.elements.dailyRate.value);
      form.set("accepting_orders", settingsForm.elements.acceptingOrders.checked ? "1" : "0");
      saveButton.disabled = true;
      if (settingsFeedback) settingsFeedback.textContent = "";
      try {
        const result = await api("api/account.php", { method: "POST", body: form });
        profile.kitchen_name = settingsForm.elements.kitchenName.value.trim();
        profile.specialty = settingsForm.elements.specialty.value.trim();
        profile.daily_rate = Number(settingsForm.elements.dailyRate.value);
        profile.phone = settingsForm.elements.phone.value.trim();
        profile.area = settingsForm.elements.area.value;
        profile.address = settingsForm.elements.address.value.trim();
        profile.accepting_orders = settingsForm.elements.acceptingOrders.checked ? 1 : 0;
        profile.profile_image = result.profile_image;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = null;
        profileImageInput.value = "";
        showProfileImage(profile.profile_image || "");
        const greeting = $('[data-chef-greeting]');
        if (greeting) greeting.textContent = profile.kitchen_name || `${profile.name}'s Kitchen`;
        if (settingsOverviewFeedback) settingsOverviewFeedback.textContent = "Kitchen settings saved.";
        showSettingsOverview();
      } catch (error) {
        if (settingsFeedback) settingsFeedback.textContent = error.message;
      } finally {
        saveButton.disabled = false;
      }
    });
  }

  const chefNavButtons = $$('[data-chef-view]');
  chefNavButtons.forEach((button) => button.addEventListener("click", () => {
    chefNavButtons.forEach((item) => {
      item.classList.toggle("is-active", item === button);
      if (item === button) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    $$('[data-chef-panel]').forEach((panel) => panel.hidden = panel.dataset.chefPanel !== button.dataset.chefView);
  }));
  $$('[data-go-chef-view]').forEach((button) => button.addEventListener("click", () => $(`[data-chef-view="${button.dataset.goChefView}"]`)?.click()));

  const productsResult = await api("api/dashboard.php?action=products");
  const products = productsResult.items || [];
  const categoryOptions = $("#chef-menu-category-options");
  if (categoryOptions) {
    const categories = [...new Set([
      ...[...categoryOptions.options].map((option) => option.value),
      ...products.map((product) => String(product.category || "").trim()),
    ])].filter(Boolean).sort((left, right) => left.localeCompare(right));
    categoryOptions.innerHTML = categories.map((category) => `<option value="${escapeHtml(category)}"></option>`).join("");
  }
  const productList = $('[data-chef-menu-list]');
  if (productList) productList.innerHTML = products.length ? products.map((product) => `
    <article class="chef-menu-card">
      ${product.image
        ? `<img class="chef-menu-image-preview" src="${escapeHtml(product.image)}" alt="Photo of ${escapeHtml(product.product_name)}">`
        : `<div class="chef-menu-image-empty">No photo uploaded</div>`}
      <form data-edit-product="${product.id}" enctype="multipart/form-data">
        <label>Dish name<input name="name" maxlength="150" required value="${escapeHtml(product.product_name)}"></label>
        <label>Category<input name="category" list="chef-menu-category-options" maxlength="100" required value="${escapeHtml(product.category || "")}"></label>
        <label>Description<input name="description" maxlength="500" value="${escapeHtml(product.description || "")}"></label>
        <label>Price (₱)<input name="price" type="number" min="1" step="0.01" required value="${Number(product.price)}"></label>
        <label>Food availability<select name="status"><option value="available" ${product.status === "available" ? "selected" : ""}>Available</option><option value="unavailable" ${product.status === "unavailable" ? "selected" : ""}>Unavailable</option></select></label>
        <label>Replace photo<input name="image" type="file" accept="image/jpeg,image/png,image/webp"></label>
        <button type="submit">Save changes</button>
      </form>
      <button class="chef-menu-delete" type="button" data-delete-product="${product.id}">Delete</button>
    </article>`).join("") : '<p>No dishes yet.</p>';
  $$('[data-edit-product]').forEach((form) => form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    data.set("action", "update_product");
    data.set("product_id", form.dataset.editProduct);
    try {
      await api("api/dashboard.php", { method: "POST", body: data });
      window.location.reload();
    } catch (error) {
      window.alert(error.message);
    }
  }));
  $$('[data-delete-product]').forEach((button) => button.addEventListener("click", async () => {
    if (!confirm("Delete this dish?")) return;
    const form = new FormData(); form.set("action", "delete_product"); form.set("product_id", button.dataset.deleteProduct);
    await api("api/dashboard.php", { method: "POST", body: form }); window.location.reload();
  }));

  const menuForm = $('[data-chef-menu-form]');
  if (menuForm) menuForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(menuForm); form.set("action", "add_product");
    try { await api("api/dashboard.php", { method: "POST", body: form }); window.location.reload(); }
    catch (error) {
      const feedback = $('[data-menu-feedback]');
      if (feedback) feedback.textContent = error.message;
      else window.alert(error.message);
    }
  });

  const ordersResult = await api("api/dashboard.php?action=orders");
  const orders = ordersResult.items || [];
  const orderList = $('[data-chef-order-list]');
  const chefOrderCardMarkup = (order, includeCustomerName = true) => {
    const availableStatuses = [order.order_status, ...(chefOrderTransitions[order.order_status] || [])];
    const heading = includeCustomerName
      ? `Order #${escapeHtml(order.id)} · ${escapeHtml(order.customer_name)}`
      : `Order #${escapeHtml(order.id)}`;
    return `<article class="chef-order-card"><h3>${heading}</h3><p>${escapeHtml(order.order_status)} · ₱${Number(order.total_amount).toLocaleString("en-PH")}</p>
        <p>${(order.items || []).map((item) => `${escapeHtml(item.product_name)} × ${Number(item.quantity)}`).join(", ")}</p>
        <p>Delivery: ${escapeHtml(order.delivery_area || "Area unavailable")} · ${escapeHtml(order.delivery_address)}</p>
        <p>Payment: ${escapeHtml(order.payment_method || "Cash on Delivery")} · ${order.payment_status === "paid" ? "Paid" : "Due on delivery"}</p>
        <select data-order-status="${order.id}" aria-label="Status for order ${order.id}">${availableStatuses.map((status) => `<option value="${escapeHtml(status)}" ${status === order.order_status ? "selected" : ""}>${escapeHtml(status)}</option>`).join("")}</select>
        <button class="button button-primary" type="button" data-save-order-status="${order.id}" ${availableStatuses.length === 1 ? "disabled" : ""}>Update</button></article>`;
  };
  if (orderList) orderList.innerHTML = orders.length ? orders.map((order) => chefOrderCardMarkup(order)).join("") : '<p>No incoming orders.</p>';
  $(".chef-dashboard")?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-save-order-status]");
    if (!button) return;
    const orderCard = button.closest(".chef-order-card");
    const statusSelect = orderCard?.querySelector("[data-order-status]");
    if (!statusSelect) return;
    const feedback = button.closest('[data-chef-panel="customers"]')
      ? $('[data-chef-customer-order-feedback]')
      : $('[data-chef-order-feedback]');
    const form = new FormData();
    form.set("action", "update_order");
    form.set("order_id", button.dataset.saveOrderStatus);
    form.set("status", statusSelect.value);
    button.disabled = true;
    if (feedback) feedback.textContent = "";
    try {
      await api("api/dashboard.php", { method: "POST", body: form });
      window.location.reload();
    } catch (error) {
      if (feedback) feedback.textContent = error.message;
      button.disabled = false;
    }
  });

  const maglutuayBookingsResult = await api("api/maglutuay.php?action=bookings");
  const maglutuayBookings = maglutuayBookingsResult.items || [];
  const maglutuayBookingList = $('[data-maglutuay-booking-list]');
  const bookingMonthFilter = $('[data-maglutuay-booking-month]');
  const bookingDateFilter = $('[data-maglutuay-booking-date]');
  const bookingFeedback = $('[data-maglutuay-booking-feedback]');
  const bookingCount = $('[data-maglutuay-booking-count]');
  const formatMaglutuayDate = (date) => new Intl.DateTimeFormat("en-PH", { dateStyle: "full" }).format(new Date(`${date}T00:00:00`));
  const formatMaglutuayPrice = (amount) => `₱${Number(amount).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (bookingMonthFilter) {
    const now = new Date();
    bookingMonthFilter.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }
  const renderMaglutuayBookings = () => {
    const activeCount = maglutuayBookings.filter((booking) => ["Pending", "Confirmed"].includes(booking.status)).length;
    if (bookingCount) bookingCount.textContent = String(activeCount);
    if (!maglutuayBookingList) return;
    const selectedDate = bookingDateFilter?.value || "";
    const selectedMonth = bookingMonthFilter?.value || "";
    const filteredBookings = [...maglutuayBookings]
      .filter((booking) => selectedDate
        ? booking.booking_date === selectedDate
        : !selectedMonth || booking.booking_date.slice(0, 7) === selectedMonth)
      .sort((first, second) => first.booking_date.localeCompare(second.booking_date)
        || String(first.created_at).localeCompare(String(second.created_at)));
    if (!filteredBookings.length) {
      maglutuayBookingList.innerHTML = maglutuayBookings.length
        ? '<p class="customer-empty-note">No celebration bookings match this date or month.</p>'
        : '<p class="customer-empty-note">No customers have booked your kitchen yet.</p>';
      return;
    }
    maglutuayBookingList.innerHTML = filteredBookings.map((booking) => {
      const actions = booking.status === "Pending"
        ? `<button class="admin-action-button" type="button" data-update-maglutuay-booking="${booking.id}" data-next-status="Confirmed">Confirm booking</button>
           <button class="admin-action-button admin-action-remove" type="button" data-update-maglutuay-booking="${booking.id}" data-next-status="Cancelled">Cancel booking</button>`
        : booking.status === "Confirmed"
          ? `<button class="admin-action-button admin-action-remove" type="button" data-update-maglutuay-booking="${booking.id}" data-next-status="Cancelled">Cancel booking</button>`
          : "";
      return `<article class="maglutuay-booking-card">
        <div class="maglutuay-booking-card-heading">
          <div><span class="dashboard-card-label">CELEBRATION DATE</span><h2>${escapeHtml(formatMaglutuayDate(booking.booking_date))}</h2></div>
          <span class="maglutuay-booking-status" data-status="${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
        </div>
        <div class="maglutuay-booking-customer"><strong>${escapeHtml(booking.customer_name)}</strong><a href="mailto:${escapeHtml(booking.customer_email)}">${escapeHtml(booking.customer_email)}</a></div>
        <p class="maglutuay-booking-details">${escapeHtml(booking.celebration_details)}</p>
        <div class="maglutuay-booking-card-footer"><strong>${formatMaglutuayPrice(booking.daily_rate)} / day</strong><div>${actions}</div></div>
      </article>`;
    }).join("");
  };
  bookingMonthFilter?.addEventListener("change", renderMaglutuayBookings);
  bookingDateFilter?.addEventListener("change", renderMaglutuayBookings);
  $('[data-clear-maglutuay-booking-date]')?.addEventListener("click", () => {
    if (bookingDateFilter) bookingDateFilter.value = "";
    renderMaglutuayBookings();
  });
  maglutuayBookingList?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-update-maglutuay-booking]");
    if (!button) return;
    const form = new FormData();
    form.set("action", "update_booking");
    form.set("booking_id", button.dataset.updateMaglutuayBooking);
    form.set("status", button.dataset.nextStatus);
    button.disabled = true;
    if (bookingFeedback) bookingFeedback.textContent = "";
    try {
      await api("api/maglutuay.php", { method: "POST", body: form });
      const booking = maglutuayBookings.find((item) => String(item.id) === button.dataset.updateMaglutuayBooking);
      if (booking) booking.status = button.dataset.nextStatus;
      if (bookingFeedback) bookingFeedback.textContent = `Booking marked ${button.dataset.nextStatus.toLowerCase()}.`;
      renderMaglutuayBookings();
    } catch (error) {
      if (bookingFeedback) bookingFeedback.textContent = error.message;
      button.disabled = false;
    }
  });
  renderMaglutuayBookings();

  const [messagesResult, contactsResult] = await Promise.all([
    api("api/dashboard.php?action=messages"),
    api("api/dashboard.php?action=message_contacts"),
  ]);
  let messages = messagesResult.items || [];
  const messageList = $('[data-chef-chat-contacts]');
  const chefConversations = new Map();
  const customers = new Map((contactsResult.items || []).map((customer) => [
    String(customer.id),
    { id: Number(customer.id), name: customer.name },
  ]));
  const ordersByCustomer = new Map();
  orders.forEach((order) => {
    const key = String(order.customer_id);
    if (!customers.has(key)) {
      customers.set(key, { id: Number(order.customer_id), name: order.customer_name });
    }
    if (!ordersByCustomer.has(key)) ordersByCustomer.set(key, []);
    ordersByCustomer.get(key).push(order);
  });
  messages.forEach((message) => {
    const key = String(message.customer_id);
    if (!customers.has(key)) return;
    if (!chefConversations.has(key)) chefConversations.set(key, []);
    chefConversations.get(key).push(message);
  });
  const chefChatSearch = $('[data-chef-chat-search]');
  const chefChatLayout = $('[data-chef-chat-layout]');
  const chefChatEmpty = $('[data-chef-chat-empty]');
  const chefChatConversation = $('[data-chef-chat-conversation]');
  const chefChatProfile = $('[data-chef-chat-profile]');
  const chefChatThread = $('[data-chef-chat-thread]');
  const chefChatForm = $('[data-chef-chat-form]');
  let selectedCustomer = null;
  const messagesForCustomer = (customerId) => chefConversations.get(String(customerId)) || [];
  const renderChefContacts = () => {
    const query = chefChatSearch?.value.trim().toLocaleLowerCase() || "";
    const matches = [...customers.values()].filter((customer) => {
      const recent = messagesForCustomer(customer.id).slice(-1)[0]?.message || "";
      return `${customer.name} ${recent}`.toLocaleLowerCase().includes(query);
    }).sort((left, right) => {
      const leftDate = messagesForCustomer(left.id).slice(-1)[0]?.created_at || "";
      const rightDate = messagesForCustomer(right.id).slice(-1)[0]?.created_at || "";
      return rightDate.localeCompare(leftDate);
    });
    if (messageList) messageList.innerHTML = matches.length ? matches.map((customer) => {
      const recent = messagesForCustomer(customer.id).slice(-1)[0];
      return `<button class="message-chef-contact${selectedCustomer?.id === customer.id ? " is-active" : ""}" type="button" data-open-customer-chat="${customer.id}" aria-pressed="${selectedCustomer?.id === customer.id}">
        <span class="message-chef-avatar" aria-hidden="true">${escapeHtml(customer.name.charAt(0).toUpperCase())}</span>
        <span class="message-chef-contact-copy"><strong>${escapeHtml(customer.name)}</strong><small>${escapeHtml(recent?.message || "Start a conversation")}</small></span>
      </button>`;
    }).join("") : `<p class="customer-empty-note">${query ? "No customers match your search." : "No customers have ordered from or messaged your kitchen yet."}</p>`;
  };
  const renderChefThread = () => {
    if (!selectedCustomer || !chefChatThread) return;
    const conversation = messagesForCustomer(selectedCustomer.id);
    chefChatThread.innerHTML = conversation.length ? conversation.map((message) => {
      const outgoing = Number(message.sender_id) === Number(session.id);
      const time = new Date(message.created_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" });
      return `<div class="chat-message-row ${outgoing ? "is-outgoing" : "is-incoming"}">
        <span>${outgoing ? "You" : escapeHtml(selectedCustomer.name)}</span>
        <p class="chat-bubble">${escapeHtml(message.message)}</p>
        <time class="chat-message-time" datetime="${escapeHtml(message.created_at)}">${escapeHtml(time)}</time>
      </div>`;
    }).join("") : `<p class="chat-first-message">No messages with ${escapeHtml(selectedCustomer.name)} yet. Send the first note.</p>`;
    chefChatThread.scrollTop = chefChatThread.scrollHeight;
  };
  const openChefConversation = (customerId) => {
    selectedCustomer = customers.get(String(customerId)) || null;
    if (!selectedCustomer) return;
    chefChatLayout?.classList.add("is-conversation-open");
    chefChatEmpty.hidden = true;
    chefChatConversation.hidden = false;
    chefChatProfile.innerHTML = `<span class="message-chef-avatar" aria-hidden="true">${escapeHtml(selectedCustomer.name.charAt(0).toUpperCase())}</span>
      <div><h2>${escapeHtml(selectedCustomer.name)}</h2><p>Customer conversation</p></div>`;
    renderChefThread();
    renderChefContacts();
  };
  if (chefChatSearch) chefChatSearch.addEventListener("input", renderChefContacts);
  if (messageList) messageList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-open-customer-chat]");
    if (button) openChefConversation(button.dataset.openCustomerChat);
  });
  const chefChatBackButton = $('[data-chef-chat-back]');
  if (chefChatBackButton) chefChatBackButton.addEventListener("click", () => {
    selectedCustomer = null;
    chefChatConversation.hidden = true;
    chefChatLayout?.classList.remove("is-conversation-open");
    chefChatForm?.reset();
    $('[data-chef-chat-feedback]').textContent = "";
    renderChefContacts();
  });
  if (chefChatForm) chefChatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!selectedCustomer) return;
    const input = chefChatForm.elements.message;
    const message = input.value.trim();
    if (!message) return;
    const data = new FormData();
    data.set("action", "send_message");
    data.set("recipient_id", String(selectedCustomer.id));
    data.set("message", message);
    const submit = chefChatForm.querySelector('[type="submit"]');
    submit.disabled = true;
    $('[data-chef-chat-feedback]').textContent = "";
    try {
      const result = await api("api/dashboard.php", { method: "POST", body: data });
      const updated = {
        id: result.id,
        customer_id: selectedCustomer.id,
        chef_id: session.id,
        sender_id: session.id,
        sender_name: session.name,
        sender_role: "chef",
        customer_name: selectedCustomer.name,
        message,
        created_at: new Date().toISOString(),
      };
      const updatedConversation = messagesForCustomer(selectedCustomer.id).concat(updated);
      messages.push(updated);
      chefConversations.set(String(selectedCustomer.id), updatedConversation);
      input.value = "";
      renderChefThread();
      renderChefContacts();
    } catch (error) {
      $('[data-chef-chat-feedback]').textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });
  $$(".chef-dashboard [data-chef-chat-emoji]").forEach((button) => button.addEventListener("click", () => {
    const input = chefChatForm?.elements.message;
    if (!input) return;
    input.setRangeText(button.dataset.chefChatEmoji, input.selectionStart, input.selectionEnd, "end");
    input.focus();
  }));
  renderChefContacts();

  const reviewsResult = await api("api/dashboard.php?action=reviews");
  const reviews = reviewsResult.items || [];
  const reviewList = $('[data-chef-review-list]');
  if (reviewList) reviewList.innerHTML = reviews.length ? reviews.map((review) => `
    <article class="customer-review-card">
      <h3>${escapeHtml(review.customer_name)}</h3>
      ${review.product_name ? `<p>${escapeHtml(review.product_name)}</p>` : ""}
      <strong>${Number(review.rating)} / 5 ${ratingShells(review.rating)}</strong>
      <p>${escapeHtml(review.comment || "")}</p>
    </article>`).join("") : '<p>No customer reviews yet.</p>';
  const customerList = $('[data-chef-customer-list]');
  if (customerList) customerList.innerHTML = customers.size
    ? [...customers.values()].map((customer) => {
      const customerOrders = ordersByCustomer.get(String(customer.id)) || [];
      const orderSummary = customerOrders.length
        ? `${customerOrders.length} order${customerOrders.length === 1 ? "" : "s"} with your kitchen`
        : "Has a conversation with your kitchen";
      const orderCards = customerOrders.length
        ? customerOrders.map((order) => chefOrderCardMarkup(order, false)).join("")
        : '<p class="customer-empty-note">No orders from this customer yet.</p>';
      return `<article class="chef-customer-card">
        <span class="customer-chef-avatar" aria-hidden="true">${escapeHtml(customer.name.charAt(0).toUpperCase())}</span>
        <div class="chef-customer-summary"><h2>${escapeHtml(customer.name)}</h2><p>${orderSummary}</p></div>
        <div class="chef-customer-orders">${orderCards}</div>
      </article>`;
    }).join("")
    : '<p>No customers have ordered or messaged yet.</p>';
  const notificationList = $('[data-chef-notifications]');
  const chefNotifications = [
    ...orders.map((order) => ({ date: order.created_at, text: `Order #${order.id} from ${order.customer_name}: ${order.order_status}` })),
    ...messages.map((message) => ({ date: message.created_at, text: `Message from ${message.customer_name}` })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (notificationList) notificationList.innerHTML = chefNotifications.length
    ? chefNotifications.map((notification) => `<article class="customer-message-card"><p>${escapeHtml(notification.text)}</p><small>${escapeHtml(notification.date)}</small></article>`).join("")
    : '<p>No kitchen updates yet.</p>';

  if ($('[data-chef-review-count]')) $('[data-chef-review-count]').textContent = reviews.length;
  if ($('[data-chef-message-count]')) $('[data-chef-message-count]').textContent = messages.length;
  if ($('[data-chef-customer-count]')) $('[data-chef-customer-count]').textContent = customers.size;
  if ($('[data-chef-message-total]')) $('[data-chef-message-total]').textContent = messages.length;
  $$('[data-chef-order-count], [data-chef-header-order-count]').forEach((node) => node.textContent = orders.length);
  if ($('[data-chef-menu-total]')) $('[data-chef-menu-total]').textContent = products.length;
  if ($('[data-open-order-total]')) $('[data-open-order-total]').textContent = orders.filter((order) => !["Completed", "Cancelled"].includes(order.order_status)).length;
  if ($('[data-chef-greeting]')) $('[data-chef-greeting]').textContent = profile.kitchen_name || profile.name || session.name;

}
