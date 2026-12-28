const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));

async function adminApi(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Accept: "application/json", ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({ success: false, message: "Invalid server response." }));
  if (!response.ok || data.success === false) throw new Error(data.message || `Request failed (${response.status}).`);
  return data;
}

(async () => {
  try {
    const session = await adminApi("api/account.php?action=session");
    if (!session.authenticated || session.role !== "admin") {
      window.location.replace("admin-sign-in.php");
      return;
    }

    const [usersResult, ordersResult, bookingsResult, reviewsResult, feedbackResult] = await Promise.all([
      adminApi("api/dashboard.php?action=admin_users"),
      adminApi("api/dashboard.php?action=orders"),
      adminApi("api/dashboard.php?action=bookings"),
      adminApi("api/dashboard.php?action=reviews"),
      adminApi("api/dashboard.php?action=admin_feedback"),
    ]);

    const users = usersResult.items || [];
    const orders = ordersResult.items || [];
    const bookings = bookingsResult.items || [];
    const reviews = reviewsResult.items || [];
    const userFeedback = feedbackResult.items || [];

    const signOutButton = document.querySelector("[data-admin-sign-out]");
    signOutButton?.addEventListener("click", async () => {
      const form = new FormData();
      form.set("action", "logout");
      signOutButton.disabled = true;
      try {
        await adminApi("api/account.php", { method: "POST", body: form });
        window.location.replace("index.php");
      } catch (error) {
        const feedback = document.querySelector("[data-admin-feedback]");
        if (feedback) feedback.textContent = error.message;
        signOutButton.disabled = false;
      }
    });

    const setText = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
    setText("[data-account-total]", users.length);
    setText("[data-chef-total]", users.filter((user) => user.role === "chef").length);
    setText("[data-active-total]", users.filter((user) => user.status === "active").length);
    setText("[data-suspended-total]", users.filter((user) => user.status === "suspended").length);
    setText("[data-order-total]", orders.length);
    setText("[data-sales-total]", `₱${orders.filter((order) => order.order_status !== "Cancelled").reduce((sum, order) => sum + Number(order.total_amount), 0).toLocaleString("en-PH")}`);
    setText("[data-paid-sales-total]", `₱${orders.filter((order) => order.payment_status === "paid").reduce((sum, order) => sum + Number(order.total_amount), 0).toLocaleString("en-PH")}`);
    setText("[data-review-total]", reviews.length);
    setText("[data-admin-count='customer']", users.filter((user) => user.role === "customer").length);
    setText("[data-admin-count='chef']", users.filter((user) => user.role === "chef").length);
    setText("[data-admin-count='orders']", orders.length);
    setText("[data-admin-count='sales']", users.filter((user) => user.role === "chef").length);
    setText("[data-admin-count='reviews']", reviews.length);
    setText("[data-admin-count='feedback']", userFeedback.filter((item) => item.status === "new").length);

    const accountList = document.querySelector("[data-account-list]");

    const renderAccounts = () => {
      const search = document.querySelector("[data-account-search]")?.value.toLowerCase().trim() || "";
      const activeFilter = document.querySelector("[data-admin-filter].is-active")?.dataset.adminFilter || "all";
      const filtered = users.filter((user) => {
        const matchesFilter = activeFilter === "all" || user.role === activeFilter;
        const matchesSearch = !search || `${user.name} ${user.email}`.toLowerCase().includes(search);
        return matchesFilter && matchesSearch;
      });
      if (accountList) accountList.innerHTML = filtered.length ? filtered.map((user) => {
        const isActive = user.status === "active";
        const status = isActive ? "Active" : "Suspended";
        const nextStatus = isActive ? "suspended" : "active";
        const action = isActive ? "Suspend access" : "Restore access";
        const initial = String(user.name || "?").trim().charAt(0).toUpperCase();
        const profilePhoto = user.profile_image
          ? `<img class="admin-account-profile-photo" src="${escapeHtml(user.profile_image)}" alt="Profile photo for ${escapeHtml(user.name)}" loading="lazy">`
          : `<span class="customer-chef-avatar" aria-hidden="true">${escapeHtml(initial)}</span>`;
        const salesButton = user.role === "chef"
          ? `<button class="admin-action-button admin-action-secondary" type="button" data-open-chef-sales="${escapeHtml(user.id)}" aria-label="View Maglutuay sales profile for ${escapeHtml(user.name)}">View Maglutuay sales profile</button>`
          : "";
        return `
          <article class="admin-account-card">
            <div class="admin-account-identity">
              ${profilePhoto}
              <div>
                <span class="dashboard-card-label">${escapeHtml(user.role)} account</span>
                <h3>${escapeHtml(user.name)}</h3>
                <p>${escapeHtml(user.email)}</p>
                <p>Last login: ${user.last_login_at ? escapeHtml(user.last_login_at) : "Never"}</p>
              </div>
            </div>
            <span class="admin-status admin-status-${isActive ? "active" : "suspended"}">${status}</span>
            <div class="admin-account-actions">
              ${salesButton}
              <button class="admin-action-button ${isActive ? "admin-action-secondary" : ""}" type="button" data-user-status="${escapeHtml(user.id)}" data-status="${nextStatus}" aria-label="${action} for ${escapeHtml(user.name)}">${action}</button>
            </div>
          </article>`;
      }).join("") : '<p class="customer-empty-note">No matching accounts. Try another search or section.</p>';

      accountList?.querySelectorAll("[data-user-status]").forEach((button) => button.addEventListener("click", async () => {
        if (button.dataset.status === "suspended" && !confirm("Suspend this account's access to its dashboard?")) return;
        const form = new FormData();
        form.set("action", "admin_update_user"); form.set("user_id", button.dataset.userStatus); form.set("status", button.dataset.status);
        button.disabled = true;
        try {
          await adminApi("api/dashboard.php", { method: "POST", body: form });
          window.location.reload();
        } catch (error) {
          const feedback = document.querySelector("[data-admin-feedback]");
          if (feedback) feedback.textContent = error.message;
          button.disabled = false;
        }
      }));
      accountList?.querySelectorAll("[data-open-chef-sales]").forEach((button) => button.addEventListener("click", () => {
        openChefSalesProfile(button.dataset.openChefSales);
      }));
    };

    renderAccounts();
    document.querySelector("[data-account-search]")?.addEventListener("input", renderAccounts);

    document.querySelectorAll("[data-admin-filter]").forEach((button) => button.addEventListener("click", () => {
      document.querySelectorAll("[data-admin-filter]").forEach((item) => {
        item.classList.remove("is-active");
        item.removeAttribute("aria-current");
      });
      button.classList.add("is-active");
      button.setAttribute("aria-current", "page");
      const view = button.dataset.adminFilter;
      const overviewSection = document.querySelector("[data-admin-overview-section]");
      const accountSection = document.querySelector("[data-admin-account-section]");
      const ordersSection = document.querySelector("[data-admin-orders-section]");
      const salesSection = document.querySelector("[data-admin-sales-section]");
      const salesOverview = document.querySelector("[data-admin-sales-overview]");
      const salesProfile = document.querySelector("[data-admin-chef-sales-profile]");
      const reviewsSection = document.querySelector("[data-admin-reviews-section]");
      const feedbackSection = document.querySelector("[data-admin-feedback-section]");
      const reportSection = document.querySelector("[data-admin-report-section]");
      const backupSection = document.querySelector("[data-admin-backup-section]");
      if (overviewSection) overviewSection.hidden = view !== "all";
      if (accountSection) accountSection.hidden = ["orders", "sales", "reviews", "feedback", "reports", "backup"].includes(view);
      if (ordersSection) ordersSection.hidden = view !== "orders";
      if (salesSection) salesSection.hidden = view !== "sales";
      if (reportSection) reportSection.hidden = view !== "reports";
      if (backupSection) backupSection.hidden = view !== "backup";
      if (view === "sales") {
        if (salesOverview) salesOverview.hidden = false;
        if (salesProfile) salesProfile.hidden = true;
      }
      if (reviewsSection) reviewsSection.hidden = view !== "reviews";
      if (feedbackSection) feedbackSection.hidden = view !== "feedback";
      setText("[data-account-heading]", view === "all" ? "All accounts" : view === "chef" ? "Maglutuay accounts" : view === "customer" ? "Customer accounts" : "Account records");
      renderAccounts();
      if (view === "reports") renderAdminReport();
    }));

    const backupFileInput = document.querySelector("[data-db-backup-file]");
    const restoreBackupButton = document.querySelector("[data-db-backup-restore]");
    const backupMessage = (selector, message) => {
      const feedback = document.querySelector(selector);
      if (feedback) feedback.textContent = message;
    };

    document.querySelector("[data-db-backup-download]")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      backupMessage("[data-db-backup-download-feedback]", "Preparing your database backup…");
      try {
        const response = await fetch("api/admin-backup.php?action=download", {
          headers: { Accept: "application/json" },
        });
        if (!response.ok) {
          const error = await response.json().catch(() => ({}));
          throw new Error(error.message || `Backup failed (${response.status}).`);
        }
        const blob = await response.blob();
        const disposition = response.headers.get("Content-Disposition") || "";
        const filename = disposition.match(/filename="([^"]+)"/)?.[1] || "isla-paluto-backup.json";
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        backupMessage("[data-db-backup-download-feedback]", "Backup downloaded. Keep it somewhere private and secure.");
      } catch (error) {
        backupMessage("[data-db-backup-download-feedback]", error.message || "The backup could not be downloaded.");
      } finally {
        button.disabled = false;
      }
    });

    backupFileInput?.addEventListener("change", () => {
      if (restoreBackupButton) restoreBackupButton.disabled = !backupFileInput.files?.length;
      backupMessage("[data-db-backup-restore-feedback]", "");
    });

    restoreBackupButton?.addEventListener("click", async () => {
      const file = backupFileInput?.files?.[0];
      if (!file) return;
      if (!confirm("Restore this backup? All current database records will be replaced. This cannot be undone.")) return;

      restoreBackupButton.disabled = true;
      backupMessage("[data-db-backup-restore-feedback]", "Validating and restoring the database…");
      try {
        const tokenResponse = await fetch("api/admin-backup.php?action=token", {
          headers: { Accept: "application/json" },
        });
        const tokenResult = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenResult.success) {
          throw new Error(tokenResult.message || `Could not prepare restore (${tokenResponse.status}).`);
        }
        const form = new FormData();
        form.set("action", "restore");
        form.set("csrf_token", tokenResult.csrf_token);
        form.set("backup_file", file);
        const response = await fetch("api/admin-backup.php", {
          method: "POST",
          body: form,
          headers: { Accept: "application/json" },
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || `Restore failed (${response.status}).`);
        }
        backupMessage("[data-db-backup-restore-feedback]", result.message);
        backupFileInput.value = "";
      } catch (error) {
        backupMessage("[data-db-backup-restore-feedback]", error.message || "The backup could not be restored.");
      } finally {
        restoreBackupButton.disabled = !backupFileInput?.files?.length;
      }
    });

    const orderList = document.querySelector("[data-admin-order-list]");
    if (orderList) orderList.innerHTML = orders.length ? orders.map((order) => {
      const isPaid = order.payment_status === "paid";
      const paymentAction = order.order_status === "Completed"
        ? `<button class="admin-action-button admin-action-secondary" type="button" data-payment-order="${escapeHtml(order.id)}" data-payment-status="${isPaid ? "unpaid" : "paid"}">Mark ${isPaid ? "unpaid" : "paid"}</button>`
        : `<span class="admin-report-note">Complete delivery before confirming payment.</span>`;
      return `
        <article class="admin-order-card">
          <div class="admin-order-details">
            <h3>Order #${escapeHtml(order.id)} · ${escapeHtml(order.customer_name)} → ${escapeHtml(order.chef_name)}</h3>
            <p>${escapeHtml(order.order_status)} · Delivery: ${escapeHtml(order.delivery_area || "Area unavailable")} · ${escapeHtml(order.delivery_address)}</p>
            <p>Payment: ${escapeHtml(order.payment_method || "Cash on Delivery")} · ${isPaid ? `Paid ${escapeHtml(order.paid_at || "")}` : "Unpaid"}</p>
          </div>
          <div class="admin-order-controls"><strong>₱${Number(order.total_amount).toLocaleString("en-PH")}</strong>${paymentAction}</div>
        </article>`;
    }).join("") : '<p>No orders.</p>';
    orderList?.querySelectorAll("[data-payment-order]").forEach((button) => button.addEventListener("click", async () => {
      const form = new FormData();
      form.set("action", "admin_update_payment");
      form.set("order_id", button.dataset.paymentOrder);
      form.set("payment_status", button.dataset.paymentStatus);
      button.disabled = true;
      try {
        await adminApi("api/dashboard.php", { method: "POST", body: form });
        window.location.reload();
      } catch (error) {
        const feedback = document.querySelector("[data-admin-feedback]");
        if (feedback) feedback.textContent = error.message;
        button.disabled = false;
      }
    }));

    const monthSelect = document.querySelector("[data-admin-sales-month]");
    const monthlySalesList = document.querySelector("[data-admin-monthly-sales]");
    const chefSalesList = document.querySelector("[data-admin-chef-sales-list]");
    const salesOverview = document.querySelector("[data-admin-sales-overview]");
    const salesProfile = document.querySelector("[data-admin-chef-sales-profile]");
    const salesProfileContent = document.querySelector("[data-admin-chef-sales-profile-content]");
    const formatCurrency = (cents) => `₱${(cents / 100).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const reportSection = document.querySelector("[data-admin-report-section]");
    const reportType = document.querySelector("[data-report-period]");
    const reportDateField = document.querySelector("[data-report-date-field]");
    const reportDate = document.querySelector("[data-report-date]");
    const reportWeekField = document.querySelector("[data-report-week-field]");
    const reportWeekDate = document.querySelector("[data-report-week-date]");
    const reportMonthField = document.querySelector("[data-report-month-field]");
    const reportMonth = document.querySelector("[data-report-month]");
    const reportYearField = document.querySelector("[data-report-year-field]");
    const reportYear = document.querySelector("[data-report-year]");
    const reportView = document.querySelector("[data-report-view]");
    const reportChefField = document.querySelector("[data-report-chef-field]");
    const reportChef = document.querySelector("[data-report-chef]");
    const reportSummary = document.querySelector("[data-report-summary]");
    const reportDocument = document.querySelector("[data-report-document]");
    const reportFeedback = document.querySelector("[data-report-feedback]");
    const isoDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const reportMoney = (cents) => `₱${(cents / 100).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (reportDate && reportWeekDate && reportMonth && reportYear) {
      const currentDate = new Date();
      reportDate.value = isoDate(currentDate);
      reportWeekDate.value = isoDate(currentDate);
      reportMonth.value = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
      reportYear.value = String(currentDate.getFullYear());
    }
    if (reportChef) {
      users.filter((user) => user.role === "chef")
        .sort((first, second) => String(first.name).localeCompare(String(second.name)))
        .forEach((chef) => {
          const option = document.createElement("option");
          option.value = String(chef.id);
          option.textContent = `${chef.name} (ID ${chef.id})`;
          reportChef.append(option);
        });
    }

    const renderAdminReport = () => {
      if (!reportSection || !reportType || !reportSummary || !reportDocument) return;
      const periodType = reportType.value;
      const reportMode = reportView?.value || "all";
      if (reportDateField) reportDateField.hidden = periodType !== "day";
      if (reportWeekField) reportWeekField.hidden = periodType !== "week";
      if (reportMonthField) reportMonthField.hidden = periodType !== "month";
      if (reportYearField) reportYearField.hidden = periodType !== "year";
      if (reportChefField) reportChefField.hidden = reportMode !== "chef";

      let startDate;
      let endDate;
      let periodLabel;
      if (periodType === "day") {
        const selectedDateText = reportDate?.value || "";
        const selectedDate = new Date(`${selectedDateText}T00:00:00`);
        if (Number.isNaN(selectedDate.getTime()) || isoDate(selectedDate) !== selectedDateText) {
          if (reportFeedback) reportFeedback.textContent = "Choose a valid date for the report.";
          return;
        }
        startDate = selectedDateText;
        endDate = selectedDateText;
        periodLabel = selectedDate.toLocaleDateString("en-PH", { dateStyle: "long" });
      } else if (periodType === "month") {
        const match = /^(\d{4})-(\d{2})$/.exec(reportMonth?.value || "");
        if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) {
          if (reportFeedback) reportFeedback.textContent = "Choose a valid month for the report.";
          return;
        }
        const year = Number(match[1]);
        const monthNumber = Number(match[2]);
        startDate = `${match[1]}-${match[2]}-01`;
        endDate = isoDate(new Date(year, monthNumber, 0));
        periodLabel = new Date(year, monthNumber - 1, 1).toLocaleDateString("en-PH", { month: "long", year: "numeric" });
      } else if (periodType === "year") {
        const year = Number(reportYear?.value);
        if (!Number.isInteger(year) || year < 2000 || year > 9999) {
          if (reportFeedback) reportFeedback.textContent = "Choose a valid year between 2000 and 9999.";
          return;
        }
        startDate = `${year}-01-01`;
        endDate = `${year}-12-31`;
        periodLabel = String(year);
      } else if (periodType === "week") {
        const selectedDate = new Date(`${reportWeekDate?.value || ""}T00:00:00`);
        if (Number.isNaN(selectedDate.getTime()) || isoDate(selectedDate) !== reportWeekDate?.value) {
          if (reportFeedback) reportFeedback.textContent = "Choose a valid date for the report week.";
          return;
        }
        const monday = new Date(selectedDate);
        monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
        const sunday = new Date(monday);
        sunday.setDate(sunday.getDate() + 6);
        startDate = isoDate(monday);
        endDate = isoDate(sunday);
        periodLabel = `${monday.toLocaleDateString("en-PH", { dateStyle: "medium" })} – ${sunday.toLocaleDateString("en-PH", { dateStyle: "medium" })}`;
      } else {
        if (reportFeedback) reportFeedback.textContent = "Choose a valid report period.";
        return;
      }

      if (reportMode === "bookings") {
        const periodBookings = bookings.filter((booking) => {
          const bookingDate = String(booking.booking_date || "").slice(0, 10);
          return bookingDate >= startDate && bookingDate <= endDate;
        });
        const pendingCount = periodBookings.filter((booking) => booking.status === "Pending").length;
        const confirmedCount = periodBookings.filter((booking) => booking.status === "Confirmed").length;
        const cancelledCount = periodBookings.filter((booking) => booking.status === "Cancelled").length;
        reportSummary.innerHTML = `
          <article class="admin-report-summary-card"><span>BOOKINGS IN PERIOD</span><strong>${periodBookings.length}</strong></article>
          <article class="admin-report-summary-card"><span>PENDING</span><strong>${pendingCount}</strong></article>
          <article class="admin-report-summary-card"><span>CONFIRMED</span><strong>${confirmedCount}</strong></article>
          <article class="admin-report-summary-card"><span>CANCELLED</span><strong>${cancelledCount}</strong></article>`;
        if (reportFeedback) {
          reportFeedback.textContent = periodBookings.length
            ? `${periodBookings.length} celebration ${periodBookings.length === 1 ? "booking" : "bookings"} for this period.`
            : "No celebration bookings were made for this period.";
        }
        const bookingRows = periodBookings.map((booking) => `
          <tr>
            <td>${escapeHtml(String(booking.booking_date || "").slice(0, 10))}</td>
            <td>${escapeHtml(booking.customer_name || "Customer unavailable")}<small>User ID: ${escapeHtml(booking.customer_id)}</small></td>
            <td>${escapeHtml(booking.kitchen_name || booking.chef_name || "Maglutuay unavailable")}<small>User ID: ${escapeHtml(booking.chef_id)}</small></td>
            <td>${escapeHtml(booking.celebration_details || "")}</td>
            <td class="admin-print-number">${reportMoney(Math.round(Number(booking.daily_rate) * 100))}</td>
            <td>${escapeHtml(booking.status || "Unknown")}</td>
            <td>${escapeHtml(String(booking.created_at || "").slice(0, 10))}</td>
          </tr>`).join("");
        reportDocument.innerHTML = `
          <header class="admin-report-letterhead">
            <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="Isla Paluto logo" />
            <div><h2>Isla Paluto</h2><p>Address: Siargao Island, Surigao del Norte, Philippines</p><p>Celebration bookings report</p></div>
          </header>
          <h2 class="admin-report-title">Celebration bookings report</h2>
          <p class="admin-report-period">Period: ${escapeHtml(periodLabel)} (${escapeHtml(startDate)} to ${escapeHtml(endDate)}) · Generated ${escapeHtml(new Date().toLocaleString("en-PH"))}</p>
          <section class="admin-report-sales">
            <table class="admin-sales-detail-table">
              <thead><tr><th>Booking date</th><th>Customer</th><th>Maglutuay</th><th>Celebration details</th><th class="admin-print-number">Daily rate</th><th>Status</th><th>Requested</th></tr></thead>
              <tbody>${bookingRows || '<tr><td colspan="7">No celebration bookings were recorded for this period.</td></tr>'}</tbody>
            </table>
          </section>`;
        return;
      }

      const periodOrders = orders.filter((order) => {
        const orderDate = String(order.created_at || "").slice(0, 10);
        return orderDate >= startDate && orderDate <= endDate;
      });
      const activeOrders = periodOrders.filter((order) => order.order_status !== "Cancelled");
      const chefSales = new Map();
      users.filter((user) => user.role === "chef").forEach((chef) => {
        chefSales.set(String(chef.id), {
          chefId: String(chef.id),
          name: chef.name || "Maglutuay unavailable",
          orders: 0,
          salesCents: 0,
        });
      });
      activeOrders.forEach((order) => {
        const key = String(order.chef_id);
        const sales = chefSales.get(key) || {
          chefId: key,
          name: order.kitchen_name || order.chef_name || "Maglutuay unavailable",
          orders: 0,
          salesCents: 0,
        };
        sales.name = order.kitchen_name || order.chef_name || sales.name;
        sales.orders += 1;
        sales.salesCents += Math.round(Number(order.total_amount) * 100);
        chefSales.set(key, sales);
      });
      const salesRanking = [...chefSales.values()].sort((first, second) =>
        second.salesCents - first.salesCents || first.name.localeCompare(second.name)
      );
      const selectedChefId = reportMode === "chef" ? reportChef?.value || "" : "";
      if (reportMode === "chef" && !selectedChefId) {
        if (reportFeedback) reportFeedback.textContent = "Choose a Maglutuay to create an individual sales report.";
        reportSummary.innerHTML = "";
        reportDocument.innerHTML = "";
        return;
      }
      const visibleOrders = selectedChefId
        ? periodOrders.filter((order) => String(order.chef_id) === selectedChefId)
        : periodOrders;
      const visibleActiveOrders = visibleOrders.filter((order) => order.order_status !== "Cancelled");
      const orderValueCents = visibleActiveOrders.reduce((sum, order) => sum + Math.round(Number(order.total_amount) * 100), 0);
      const paidCents = visibleActiveOrders.filter((order) => order.payment_status === "paid")
        .reduce((sum, order) => sum + Math.round(Number(order.total_amount) * 100), 0);
      const topChef = salesRanking[0];
      reportSummary.innerHTML = `
        <article class="admin-report-summary-card"><span>ORDERS IN PERIOD${selectedChefId ? " · SELECTED MAGLUTUAY" : ""}</span><strong>${visibleOrders.length}</strong></article>
        <article class="admin-report-summary-card"><span>ORDER VALUE · EXCLUDING CANCELLED</span><strong>${reportMoney(orderValueCents)}</strong></article>
        <article class="admin-report-summary-card"><span>PAYMENTS CONFIRMED</span><strong>${reportMoney(paidCents)}</strong></article>`;

      const rankingMarkup = salesRanking.map((sales) => `
        <tr${topChef && topChef.salesCents > 0 && sales.salesCents === topChef.salesCents ? ' class="admin-report-top-seller"' : ""}>
          <td><button class="admin-report-chef-link" type="button" data-report-select-chef="${escapeHtml(sales.chefId)}">${topChef && topChef.salesCents > 0 && sales.salesCents === topChef.salesCents ? "Top seller · " : ""}${escapeHtml(sales.name)}</button></td>
          <td class="admin-print-number">${escapeHtml(sales.chefId)}</td>
          <td class="admin-print-number">${sales.orders}</td>
          <td class="admin-print-number">${reportMoney(sales.salesCents)}</td>
        </tr>`).join("");
      const detailRows = visibleOrders.flatMap((order) => {
        const items = Array.isArray(order.items) ? order.items : [];
        const dateText = String(order.created_at || "").slice(0, 10);
        const customer = `${escapeHtml(order.customer_name || "Customer unavailable")}<small>User ID: ${escapeHtml(order.customer_id)}</small>`;
        const maglutuay = `${escapeHtml(order.kitchen_name || order.chef_name || "Maglutuay unavailable")}<small>User ID: ${escapeHtml(order.chef_id)}</small>`;
        if (!items.length) {
          return [`<tr>
            <td>${escapeHtml(dateText)}</td><td>${customer}</td><td>Item details unavailable</td><td>${maglutuay}</td>
            <td class="admin-print-number">—</td><td class="admin-print-number">—</td>
            <td class="admin-print-number">${reportMoney(Math.round(Number(order.total_amount) * 100))}</td>
            <td>${escapeHtml(order.order_status || "Unknown")}</td>
          </tr>`];
        }
        return items.map((item) => {
          const quantity = Number(item.quantity) || 0;
          const unitPriceCents = Math.round(Number(item.price) * 100);
          return `<tr>
            <td>${escapeHtml(dateText)}</td>
            <td>${customer}</td>
            <td>${escapeHtml(item.product_name || "Food item unavailable")}</td>
            <td>${maglutuay}</td>
            <td class="admin-print-number">${quantity}</td>
            <td class="admin-print-number">${reportMoney(unitPriceCents)}</td>
            <td class="admin-print-number">${reportMoney(unitPriceCents * quantity)}</td>
            <td>${escapeHtml(order.order_status || "Unknown")}</td>
          </tr>`;
        });
      }).join("");

      if (reportFeedback) {
        const visibleCancelledCount = visibleOrders.filter((order) => order.order_status === "Cancelled").length;
        reportFeedback.textContent = visibleOrders.length
          ? `${visibleCancelledCount} cancelled ${visibleCancelledCount === 1 ? "order" : "orders"} included in the details.${selectedChefId && topChef && topChef.salesCents > 0 ? ` Top seller for the full period: ${topChef.name}.` : ""}`
          : "No orders were placed during this period.";
      }
      reportDocument.innerHTML = `
        <header class="admin-report-letterhead">
          <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="Isla Paluto logo" />
          <div><h2>Isla Paluto</h2><p>Address: Siargao Island, Surigao del Norte, Philippines</p><p>Order and food sales report</p></div>
        </header>
        <h2 class="admin-report-title">${reportMode === "top" ? "Top-selling Maglutuay report" : reportMode === "chef" ? "Individual Maglutuay sales report" : "All sales detail report"}</h2>
        <p class="admin-report-period">Period: ${escapeHtml(periodLabel)} (${escapeHtml(startDate)} to ${escapeHtml(endDate)}) · Generated ${escapeHtml(new Date().toLocaleString("en-PH"))}</p>
        ${selectedChefId && reportChef?.selectedOptions[0] ? `<p class="admin-report-period">Maglutuay filter: ${escapeHtml(reportChef.selectedOptions[0].textContent)}</p>` : ""}
        ${reportMode === "top" ? `
          <section class="admin-report-sales">
            <h3>Maglutuay sales ranking</h3>
            <p>Ranked by non-cancelled order value. Select a Maglutuay to open their individual sales report.</p>
            <table>
              <thead><tr><th>Maglutuay</th><th class="admin-print-number">User ID</th><th class="admin-print-number">Orders</th><th class="admin-print-number">Individual sales</th></tr></thead>
              <tbody>${rankingMarkup || '<tr><td colspan="4">No sales for this period.</td></tr>'}</tbody>
            </table>
          </section>` : `
          <section class="admin-report-sales">
            <h3>${reportMode === "chef" ? "Individual sales details" : "All sales details"}</h3>
            <table class="admin-sales-detail-table">
              <thead><tr><th>Date</th><th>Customer</th><th>Product</th><th>Maglutuay</th><th class="admin-print-number">Qty</th><th class="admin-print-number">Unit price</th><th class="admin-print-number">Amount</th><th>Status</th></tr></thead>
              <tbody>${detailRows || '<tr><td colspan="8">No sales were recorded for this period and selection.</td></tr>'}</tbody>
            </table>
          </section>`}`;
    };

    reportView?.addEventListener("change", renderAdminReport);
    reportType?.addEventListener("change", renderAdminReport);
    document.querySelector("[data-print-report]")?.addEventListener("click", () => window.print());
    reportDate?.addEventListener("change", renderAdminReport);
    reportWeekDate?.addEventListener("change", renderAdminReport);
    reportMonth?.addEventListener("change", renderAdminReport);
    reportYear?.addEventListener("change", renderAdminReport);
    reportChef?.addEventListener("change", renderAdminReport);
    reportDocument?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-report-select-chef]");
      if (!button || !reportChef) return;
      if (reportView) reportView.value = "chef";
      reportChef.value = button.dataset.reportSelectChef;
      renderAdminReport();
    });
    renderAdminReport();
    const getChefOrders = (chefId) => orders.filter((order) => String(order.chef_id) === String(chefId));
    const getChefMetrics = (chefOrders) => chefOrders.reduce((totals, order) => {
      totals.orders += 1;
      if (order.order_status !== "Cancelled") totals.salesCents += Math.round(Number(order.total_amount) * 100);
      if (order.payment_status === "paid") totals.paidCents += Math.round(Number(order.total_amount) * 100);
      return totals;
    }, { orders: 0, salesCents: 0, paidCents: 0 });

    const openChefSalesProfile = (chefId) => {
      const chef = users.find((user) => user.role === "chef" && String(user.id) === String(chefId));
      if (!chef || !salesOverview || !salesProfile || !salesProfileContent) return;

      const salesNav = document.querySelector('[data-admin-filter="sales"]');
      if (salesNav) salesNav.click();

      const chefOrders = getChefOrders(chef.id);
      const metrics = getChefMetrics(chefOrders);
      const selectedMonth = monthSelect?.value || "";
      const monthlyOrders = chefOrders.filter((order) =>
        String(order.created_at || "").slice(0, 7) === selectedMonth && order.order_status !== "Cancelled"
      );
      const monthlySalesCents = monthlyOrders.reduce((sum, order) => sum + Math.round(Number(order.total_amount) * 100), 0);
      const initial = String(chef.name || "?").trim().charAt(0).toUpperCase();
      const profilePhoto = chef.profile_image
        ? `<img class="admin-sales-profile-photo" src="${escapeHtml(chef.profile_image)}" alt="Profile photo for ${escapeHtml(chef.name)}">`
        : `<span class="admin-sales-profile-placeholder" aria-hidden="true">${escapeHtml(initial)}</span>`;

      salesProfileContent.innerHTML = `
        <div class="admin-sales-profile-heading">
          ${profilePhoto}
          <div><span class="dashboard-card-label">MAGLUTUAY SALES PROFILE</span><h2>${escapeHtml(chef.name)}</h2><p>${escapeHtml(chef.email)} · ${chef.status === "active" ? "Active" : "Suspended"}</p></div>
        </div>
        <div class="admin-sales-profile-stats">
          <article><span>ALL ORDERS</span><strong>${metrics.orders}</strong></article>
          <article><span>ALL-TIME ORDER VALUE · NON-CANCELLED</span><strong>${formatCurrency(metrics.salesCents)}</strong></article>
          <article><span>PAYMENTS CONFIRMED</span><strong>${formatCurrency(metrics.paidCents)}</strong></article>
          <article><span>SELECTED MONTH · ${escapeHtml(selectedMonth || "No month")}</span><strong>${formatCurrency(monthlySalesCents)}</strong><small>${monthlyOrders.length} non-cancelled orders</small></article>
        </div>
        <p class="admin-report-note">Order value excludes cancelled orders; cancelled orders remain listed in the history below.</p>
        <div class="customer-section-heading"><div><span class="dashboard-card-label">ORDER HISTORY</span><h3>${escapeHtml(chef.name)}’s orders</h3></div></div>
        <div class="admin-chef-order-list">${chefOrders.length ? chefOrders.map((order) => `
          <article class="admin-order-card">
            <div class="admin-order-details">
              <h3>Order #${escapeHtml(order.id)} · ${escapeHtml(order.customer_name)}</h3>
              <p>${escapeHtml(order.created_at)} · ${escapeHtml(order.order_status)} · ${escapeHtml(order.delivery_area || "Area unavailable")}</p>
              <p>Payment: ${escapeHtml(order.payment_method || "Cash on Delivery")} · ${escapeHtml(order.payment_status === "paid" ? "Paid" : "Unpaid")}</p>
            </div>
            <div class="admin-order-controls"><strong>${formatCurrency(Math.round(Number(order.total_amount) * 100))}</strong></div>
          </article>`).join("") : '<p class="customer-empty-note">This Maglutuay has no orders yet.</p>'}</div>`;

      salesOverview.hidden = true;
      salesProfile.hidden = false;
    };

    const bindChefSalesLinks = (container) => {
      container?.querySelectorAll("[data-open-chef-sales]").forEach((button) => button.addEventListener("click", () => {
        openChefSalesProfile(button.dataset.openChefSales);
      }));
    };

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const salesMonths = new Set([currentMonth]);
    orders.forEach((order) => {
      const month = String(order.created_at || "").slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(month)) salesMonths.add(month);
    });
    const formatMonth = (month) => {
      const [year, monthNumber] = month.split("-").map(Number);
      return new Date(year, monthNumber - 1, 1).toLocaleDateString("en-PH", { month: "long", year: "numeric" });
    };
    if (monthSelect) {
      monthSelect.innerHTML = [...salesMonths].sort().reverse().map((month) =>
        `<option value="${month}">${escapeHtml(formatMonth(month))}</option>`
      ).join("");
    }

    const renderMonthlySales = () => {
      if (!monthlySalesList || !monthSelect) return;
      const selectedMonth = monthSelect.value;
      const reports = new Map();
      orders.forEach((order) => {
        if (String(order.created_at || "").slice(0, 7) !== selectedMonth || order.order_status === "Cancelled") return;
        const key = String(order.chef_id);
        const report = reports.get(key) || { chefId: key, name: order.chef_name, orders: 0, salesCents: 0 };
        report.orders += 1;
        report.salesCents += Math.round(Number(order.total_amount) * 100);
        reports.set(key, report);
      });

      const rankings = [...reports.values()].sort((first, second) => second.salesCents - first.salesCents);
      if (!rankings.length) {
        monthlySalesList.innerHTML = '<p class="customer-empty-note">No non-cancelled orders for this month.</p>';
        return;
      }

      const highestSales = rankings[0].salesCents;
      monthlySalesList.innerHTML = rankings.map((report, index) => {
        const isTopChef = report.salesCents === highestSales;
        return `
          <article class="admin-monthly-sales-card${isTopChef ? " is-top-chef" : ""}">
            <div><span>${isTopChef ? "TOP MAGLUTUAY" : `RANK ${index + 1}`}</span><h3>${escapeHtml(report.name)}</h3></div>
            <div><span>ORDERS</span><strong>${report.orders}</strong></div>
            <div><span>ORDER VALUE</span><strong>${formatCurrency(report.salesCents)}</strong></div>
            <button class="admin-action-button admin-action-secondary" type="button" data-open-chef-sales="${escapeHtml(report.chefId)}" aria-label="View Maglutuay sales profile for ${escapeHtml(report.name)}">View Maglutuay profile</button>
          </article>`;
      }).join("");
      bindChefSalesLinks(monthlySalesList);
    };

    const chefProfiles = users.filter((user) => user.role === "chef").map((chef) => ({
      chef,
      metrics: getChefMetrics(getChefOrders(chef.id)),
    })).sort((first, second) => second.metrics.salesCents - first.metrics.salesCents || first.chef.name.localeCompare(second.chef.name));
    if (chefSalesList) chefSalesList.innerHTML = chefProfiles.length ? chefProfiles.map(({ chef, metrics }) => {
      const initial = String(chef.name || "?").trim().charAt(0).toUpperCase();
      const profilePhoto = chef.profile_image
        ? `<img class="admin-sales-profile-photo" src="${escapeHtml(chef.profile_image)}" alt="Profile photo for ${escapeHtml(chef.name)}" loading="lazy">`
        : `<span class="admin-sales-profile-placeholder" aria-hidden="true">${escapeHtml(initial)}</span>`;
      return `
        <article class="admin-chef-sales-card">
          <div class="admin-chef-sales-identity">${profilePhoto}<div><span class="dashboard-card-label">${chef.status === "active" ? "ACTIVE MAGLUTUAY" : "SUSPENDED MAGLUTUAY"}</span><h3>${escapeHtml(chef.name)}</h3><p>${escapeHtml(chef.email)}</p></div></div>
          <div><span>ORDERS</span><strong>${metrics.orders}</strong></div>
          <div><span>ORDER VALUE</span><strong>${formatCurrency(metrics.salesCents)}</strong></div>
          <button class="admin-action-button admin-action-secondary" type="button" data-open-chef-sales="${escapeHtml(chef.id)}" aria-label="View Maglutuay sales and orders for ${escapeHtml(chef.name)}">View Maglutuay sales &amp; orders</button>
        </article>`;
    }).join("") : '<p class="customer-empty-note">No Maglutuay accounts found.</p>';
    bindChefSalesLinks(chefSalesList);

    monthSelect?.addEventListener("change", renderMonthlySales);
    renderMonthlySales();
    document.querySelector("[data-admin-sales-back]")?.addEventListener("click", () => {
      if (salesOverview) salesOverview.hidden = false;
      if (salesProfile) salesProfile.hidden = true;
    });

    const reviewList = document.querySelector("[data-admin-review-list]");
    if (reviewList) reviewList.innerHTML = reviews.length ? reviews.map((review) => `
      <article class="admin-review-card"><h3>${escapeHtml(review.customer_name)} → ${escapeHtml(review.chef_name)}</h3>${review.product_name ? `<p>Dish: ${escapeHtml(review.product_name)}</p>` : ""}<p>${"🐚".repeat(Number(review.rating))} (${Number(review.rating)} / 5)</p><p>${escapeHtml(review.comment)}</p>
      <button type="button" data-delete-review="${review.id}">Delete review</button></article>`).join("") : '<p>No reviews.</p>';
    reviewList?.querySelectorAll("[data-delete-review]").forEach((button) => button.addEventListener("click", async () => {
      if (!confirm("Delete this review?")) return;
      const form = new FormData(); form.set("action", "admin_delete_review"); form.set("review_id", button.dataset.deleteReview);
      try {
        await adminApi("api/dashboard.php", { method: "POST", body: form });
        window.location.reload();
      } catch (error) {
        const feedback = document.querySelector("[data-admin-feedback]");
        if (feedback) feedback.textContent = error.message;
      }
    }));

    const feedbackList = document.querySelector("[data-admin-feedback-list]");
    const renderFeedback = () => {
      if (!feedbackList) return;
      feedbackList.innerHTML = userFeedback.length ? userFeedback.map((item) => {
        const isNew = item.status === "new";
        return `
          <article class="admin-user-feedback-card${isNew ? " is-new" : ""}">
            <div class="admin-user-feedback-heading">
              <div><span class="dashboard-card-label">${escapeHtml(item.user_role)} · ${isNew ? "NEW" : "REVIEWED"}</span><h3>${escapeHtml(item.user_name)}</h3></div>
              <time>${escapeHtml(item.created_at)}</time>
            </div>
            <p class="admin-user-feedback-message">${escapeHtml(item.message)}</p>
            <p class="admin-user-feedback-contact">${escapeHtml(item.user_email)}</p>
            <button class="admin-action-button ${isNew ? "" : "admin-action-secondary"}" type="button" data-feedback-id="${escapeHtml(item.id)}" data-feedback-status="${isNew ? "reviewed" : "new"}">${isNew ? "Mark reviewed" : "Mark unread"}</button>
          </article>`;
      }).join("") : '<p class="customer-empty-note">No user feedback received yet.</p>';

      setText("[data-admin-count='feedback']", userFeedback.filter((item) => item.status === "new").length);
      feedbackList.querySelectorAll("[data-feedback-id]").forEach((button) => button.addEventListener("click", async () => {
        const form = new FormData();
        form.set("action", "admin_update_feedback");
        form.set("feedback_id", button.dataset.feedbackId);
        form.set("status", button.dataset.feedbackStatus);
        button.disabled = true;
        try {
          await adminApi("api/dashboard.php", { method: "POST", body: form });
          const item = userFeedback.find((feedback) => String(feedback.id) === button.dataset.feedbackId);
          if (item) item.status = button.dataset.feedbackStatus;
          renderFeedback();
        } catch (error) {
          const feedback = document.querySelector("[data-admin-feedback]");
          if (feedback) feedback.textContent = error.message;
          button.disabled = false;
        }
      }));
    };
    renderFeedback();

  } catch (error) {
    document.body.innerHTML = `<main class="admin-access-error"><h1>Admin dashboard unavailable</h1><p>${escapeHtml(error.message)}</p><a href="admin-sign-in.php">Admin sign-in</a><a href="index.php">Return to Isla Paluto</a></main>`;
  }
})();
