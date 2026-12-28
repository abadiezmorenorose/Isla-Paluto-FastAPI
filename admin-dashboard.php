<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#fffaf0" />
    <meta name="description" content="Manage Isla Paluto customer and Maglutuay accounts, orders, and sales." />
    <title>Admin Dashboard — Isla Paluto</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css?v=admin-backup-restore-v2" />
    <script src="accessibility.js" defer></script>
    <script src="server-admin.js?v=admin-backup-restore-v2" defer></script>
  </head>
  <body class="dashboard-page admin-dashboard">
    <header class="dashboard-header">
      <a class="brand" href="index.php" aria-label="Isla Paluto home">
        <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="" />
        <span class="brand-copy"><strong>isla paluto</strong><small>SIARGAO, PHILIPPINES</small></span>
      </a>
      <div class="dashboard-header-actions">
        <span class="dashboard-user">ADMINISTRATION</span>
        <button class="dashboard-sign-out" type="button" data-admin-sign-out>Sign out</button>
      </div>
    </header>
    <div class="customer-layout">
      <nav class="customer-nav" aria-label="Admin dashboard">
        <button class="customer-nav-button is-active" type="button" data-admin-filter="all" aria-current="page"><span aria-hidden="true">⌂</span> Overview</button>
        <button class="customer-nav-button" type="button" data-admin-filter="customer"><span aria-hidden="true">♙</span> Customers <span class="admin-nav-count" data-admin-count="customer">0</span></button>
        <button class="customer-nav-button" type="button" data-admin-filter="chef"><span aria-hidden="true">♨</span> Maglutuay <span class="admin-nav-count" data-admin-count="chef">0</span></button>
        <button class="customer-nav-button" type="button" data-admin-filter="orders"><span aria-hidden="true">▤</span> Orders <span class="admin-nav-count" data-admin-count="orders">0</span></button>
        <button class="customer-nav-button" type="button" data-admin-filter="sales"><span aria-hidden="true">₱</span> Maglutuay Sales <span class="admin-nav-count" data-admin-count="sales">0</span></button>
        <button class="customer-nav-button" type="button" data-admin-filter="reports"><span aria-hidden="true">▧</span> Reports</button>
        <button class="customer-nav-button" type="button" data-admin-filter="reviews"><span aria-hidden="true">★</span> Reviews <span class="admin-nav-count" data-admin-count="reviews">0</span></button>
        <button class="customer-nav-button" type="button" data-admin-filter="feedback"><span aria-hidden="true">✉</span> User feedback <span class="admin-nav-count" data-admin-count="feedback">0</span></button>
        <button class="customer-nav-button" type="button" data-admin-filter="backup"><span aria-hidden="true">↻</span> Backup &amp; restore</button>
      </nav>
      <main class="customer-main">
        <section>
          <div data-admin-overview-section>
            <div class="customer-page-heading">
              <div class="eyebrow"><span class="eyebrow-line"></span> PLATFORM MANAGEMENT</div>
              <h1>Admin <em>dashboard.</em></h1>
              <p>Review orders and sales, inspect customer details, and manage Maglutuay and customer accounts.</p>
            </div>
            <p class="dashboard-preview" role="note">Account, order, and review records are loaded securely from the Isla Paluto database. Administrator actions require an active admin session.</p>
            <div class="admin-stat-grid" aria-live="polite">
              <article class="admin-stat-card"><span>TOTAL ACCOUNTS</span><strong data-account-total>0</strong></article>
              <article class="admin-stat-card"><span>MAGLUTUAY ACCOUNTS</span><strong data-chef-total>0</strong></article>
              <article class="admin-stat-card"><span>ACTIVE ACCOUNTS</span><strong data-active-total>0</strong></article>
              <article class="admin-stat-card"><span>SUSPENDED ACCOUNTS</span><strong data-suspended-total>0</strong></article>
              <article class="admin-stat-card"><span>TOTAL ORDERS</span><strong data-order-total>0</strong></article>
              <article class="admin-stat-card"><span>ORDER VALUE · NON-CANCELLED</span><strong data-sales-total>₱0</strong></article>
              <article class="admin-stat-card"><span>PAYMENTS CONFIRMED</span><strong data-paid-sales-total>₱0</strong></article>
              <article class="admin-stat-card"><span>CUSTOMER REVIEWS</span><strong data-review-total>0</strong></article>
            </div>
            <p class="admin-report-note">Order value is not paid revenue. Payments count only after delivery is completed and an admin confirms receipt.</p>
          </div>
          <section class="admin-account-section" data-admin-account-section>
            <div class="customer-section-heading admin-account-heading">
              <div><span class="dashboard-card-label">CUSTOMER AND MAGLUTUAY ACCESS</span><h2 data-account-heading>All accounts</h2></div>
              <label class="admin-search">Search accounts<input type="search" data-account-search placeholder="Name or email" /></label>
            </div>
            <div class="admin-account-list" data-account-list aria-live="polite"></div>
          </section>
          <section class="admin-reports-section" data-admin-orders-section hidden>
            <div class="customer-section-heading">
              <div><span class="dashboard-card-label">CUSTOMER AND DELIVERY DETAILS</span><h2>Checkout orders</h2></div>
            </div>
            <p class="admin-report-note">Mark Cash on Delivery as paid only after confirming that payment was received. Order value is separate from confirmed payments.</p>
            <div class="admin-order-list" data-admin-order-list></div>
          </section>
          <section class="admin-report-section" data-admin-report-section hidden>
            <div class="customer-section-heading admin-account-heading">
              <div><span class="dashboard-card-label">PRINT-READY REPORT DOCUMENT</span><h2>Sales and booking reports</h2></div>
              <div class="admin-report-actions">
                <button class="admin-action-button admin-action-secondary" type="button" data-print-report>Print report</button>
              </div>
            </div>
            <div class="admin-report-controls">
              <label>Report to print
                <select data-report-view>
                  <option value="all">All sales details</option>
                  <option value="top">Top-selling Maglutuay</option>
                  <option value="chef">Individual Maglutuay sales</option>
                  <option value="bookings">Celebration bookings</option>
                </select>
              </label>
              <label>Report period
                <select data-report-period>
                  <option value="day">Daily</option>
                  <option value="week">Weekly</option>
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </label>
              <label data-report-date-field hidden>Choose a date
                <input type="date" data-report-date />
              </label>
              <label data-report-week-field hidden>Choose a date in the week
                <input type="date" data-report-week-date />
              </label>
              <label data-report-month-field hidden>Choose a month
                <input type="month" data-report-month />
              </label>
              <label data-report-year-field hidden>Choose a year
                <input type="number" data-report-year min="2000" max="9999" step="1" />
              </label>
              <label data-report-chef-field hidden>Choose a Maglutuay
                <select data-report-chef>
                  <option value="">All Maglutuay</option>
                </select>
              </label>
            </div>
            <p class="admin-report-note">Choose a sales report or a celebration bookings report. Sales details include customer, product, Maglutuay, price, quantity, and date. Cancelled orders are identified and excluded from sales totals.</p>
            <p class="admin-feedback" data-report-feedback role="status" aria-live="polite"></p>
            <div class="admin-report-summary" data-report-summary aria-live="polite"></div>
            <div class="admin-report-document" data-report-document aria-live="polite"></div>
          </section>
          <section class="admin-sales-section" data-admin-sales-section hidden>
            <div class="admin-sales-overview" data-admin-sales-overview>
              <div class="customer-section-heading">
                <div><span class="dashboard-card-label">MONTHLY PERFORMANCE</span><h2>Top-selling Maglutuay</h2></div>
                <label class="admin-month-select">Month<select data-admin-sales-month aria-label="Select sales month"></select></label>
              </div>
              <p class="admin-report-note">Ranked by non-cancelled order value for the selected month. Tied Maglutuay accounts share the top spot.</p>
              <div class="admin-monthly-sales-list" data-admin-monthly-sales aria-live="polite"></div>
              <div class="customer-section-heading admin-chef-profiles-heading">
                <div><span class="dashboard-card-label">MAGLUTUAY PROFILES</span><h2>Sales by Maglutuay</h2></div>
              </div>
              <p class="admin-report-note">Select a Maglutuay to view their sales totals and order history.</p>
              <div class="admin-chef-sales-list" data-admin-chef-sales-list aria-live="polite"></div>
            </div>
            <div class="admin-chef-sales-profile" data-admin-chef-sales-profile hidden>
              <button class="customer-inline-link" type="button" data-admin-sales-back>← Back to all Maglutuay</button>
              <div data-admin-chef-sales-profile-content></div>
            </div>
          </section>
          <p class="admin-feedback" data-admin-feedback role="status" aria-live="polite"></p>
        </section>
        <section class="admin-reviews-section" data-admin-reviews-section hidden>
          <div class="customer-section-heading">
            <div><span class="dashboard-card-label">CUSTOMER AND KITCHEN FEEDBACK</span><h2>Customer reviews</h2></div>
          </div>
          <p class="admin-report-note">Reviews here are shared with customer and Maglutuay dashboards. Deleting a review removes it from both.</p>
          <div class="admin-review-list" data-admin-review-list aria-live="polite"></div>
        </section>
        <section class="admin-user-feedback-section" data-admin-feedback-section hidden>
          <div class="customer-section-heading">
            <div><span class="dashboard-card-label">FROM CUSTOMERS AND MAGLUTUAY</span><h2>User feedback</h2></div>
          </div>
          <p class="admin-report-note">Review feedback about the platform and mark items as reviewed when they have been handled.</p>
          <div class="admin-user-feedback-list" data-admin-feedback-list aria-live="polite"></div>
        </section>
        <section class="admin-backup-section" data-admin-backup-section hidden>
          <div class="customer-section-heading">
            <div><span class="dashboard-card-label">DATABASE SAFETY</span><h2>Backup &amp; restore</h2></div>
          </div>
          <article class="admin-backup-card">
            <div>
              <h3>Download a database backup</h3>
              <p>Save a JSON backup of all database records and uploaded images before making major changes. Backups must be under 30 MB; store the downloaded file somewhere private and secure.</p>
              <div class="admin-backup-action-row">
                <button class="admin-action-button" type="button" data-db-backup-download>Download backup</button>
                <p class="admin-backup-feedback" data-db-backup-download-feedback role="status" aria-live="polite"></p>
              </div>
            </div>
            <div>
              <h3>Restore from a backup</h3>
              <p class="admin-backup-warning">Restoring replaces all current database records and restores uploaded images from the selected backup. This cannot be undone. Use a backup from this database with a matching structure.</p>
              <label class="admin-backup-file">Choose a database backup (.json)
                <input type="file" data-db-backup-file accept=".json,application/json" />
              </label>
              <div class="admin-backup-action-row">
                <button class="admin-action-button admin-action-remove" type="button" data-db-backup-restore disabled>Restore backup</button>
                <p class="admin-backup-feedback" data-db-backup-restore-feedback role="status" aria-live="polite"></p>
              </div>
            </div>
          </article>
        </section>
      </main>
    </div>
    <footer class="dashboard-footer">Made with <span aria-label="love">♥</span> in Siargao &nbsp;·&nbsp; <a href="index.php">Back to Isla Paluto</a></footer>
  </body>
</html>
