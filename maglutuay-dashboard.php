<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#fffaf0" />
    <meta name="description" content="Your Isla Paluto Maglutuay dashboard." />
    <title>Maglutuay Dashboard — Isla Paluto</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css?v=maglutuay-bookings" />
    <script src="accessibility.js?v=chef-settings-overview" defer></script>
    <script src="server-dashboard.js?v=maglutuay-dashboard-route-v1" defer></script>
  </head>
  <body class="dashboard-page chef-dashboard">
    <header class="dashboard-header">
      <a class="brand" href="index.php" aria-label="Isla Paluto home">
        <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="" />
        <span class="brand-copy"><strong>isla paluto</strong><small>SIARGAO, PHILIPPINES</small></span>
      </a>
      <div class="dashboard-header-actions">
        <span class="dashboard-user">MAGLUTUAY SPACE · <strong data-chef-profile-name>My Kitchen</strong></span>
        <button class="chef-header-orders-link" type="button" data-go-chef-view="orders"><span aria-hidden="true">▤</span> Incoming orders <span class="chef-header-order-count" data-chef-header-order-count>0</span></button>
        <button class="dashboard-sign-out" type="button" data-sign-out>Sign out</button>
      </div>
    </header>
    <div class="customer-layout">
      <nav class="customer-nav" aria-label="Maglutuay dashboard">
        <button class="customer-nav-button is-active" type="button" data-chef-view="home" aria-current="page"><span aria-hidden="true">⌂</span> Home</button>
        <button class="customer-nav-button" type="button" data-chef-view="menu"><span aria-hidden="true">▦</span> My Menu</button>
        <button class="customer-nav-button" type="button" data-chef-view="orders"><span aria-hidden="true">▤</span> Orders <span class="chef-nav-count" data-chef-order-count>0</span></button>
        <button class="customer-nav-button" type="button" data-chef-view="celebrations"><span aria-hidden="true">♡</span> Celebration bookings <span class="chef-nav-count" data-maglutuay-booking-count>0</span></button>
        <button class="customer-nav-button" type="button" data-chef-view="reviews"><span aria-hidden="true">★</span> Reviews <span class="chef-nav-count" data-chef-review-count>0</span></button>
        <button class="customer-nav-button" type="button" data-chef-view="messages"><span aria-hidden="true">✉</span> Messages <span class="chef-nav-count" data-chef-message-count>0</span></button>
        <button class="customer-nav-button" type="button" data-chef-view="customers"><span class="customer-nav-person-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c.4-3.5 3.2-5.5 7-5.5s6.6 2 7 5.5"></path></svg></span> Customers <span class="chef-nav-count" data-chef-customer-count>0</span></button>
        <button class="customer-nav-button" type="button" data-chef-view="notifications"><span aria-hidden="true">♧</span> Notifications</button>
        <button class="customer-nav-button customer-settings-nav" type="button" data-chef-view="settings"><span aria-hidden="true">⚙</span> Settings</button>
      </nav>
      <main class="customer-main">
        <section class="chef-view is-active" data-chef-panel="home">
          <div class="customer-welcome-panel">
            <div>
              <div class="eyebrow"><span class="eyebrow-line"></span> YOUR LOCAL KITCHEN</div>
              <h1>Welcome, <em data-chef-greeting>Island cook</em>.</h1>
              <p>Manage your menu, orders, and conversations with customers.</p>
              <button class="button button-primary" type="button" data-go-chef-view="orders">View incoming orders <span aria-hidden="true">↗</span></button>
            </div>
            <span class="customer-welcome-decoration" aria-hidden="true">✳</span>
          </div>
          <p class="dashboard-preview" role="note">Orders, menus, and messages are stored in the Isla Paluto database and shared securely with connected customers.</p>
          <div class="customer-summary-grid">
            <button class="customer-summary-card" type="button" data-go-chef-view="orders"><span>OPEN ORDERS</span><strong><span data-open-order-total>0</span> to prepare</strong><small>Review and update orders →</small></button>
            <button class="customer-summary-card" type="button" data-go-chef-view="messages"><span>MESSAGES</span><strong><span data-chef-message-total>0</span> customer notes</strong><small>Reply to customers →</small></button>
            <button class="customer-summary-card" type="button" data-go-chef-view="menu"><span>YOUR MENU</span><strong><span data-chef-menu-total>0</span> dishes</strong><small>Manage your dishes →</small></button>
          </div>
          <div class="customer-section-heading"><div><span class="dashboard-card-label">CUSTOMER ACTIVITY</span><h2>Recent orders</h2></div><button class="customer-inline-link" type="button" data-go-chef-view="orders">See all orders <span aria-hidden="true">→</span></button></div>
          <div class="chef-recent-orders" data-chef-recent-orders></div>
        </section>

        <section class="chef-view" data-chef-panel="menu" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> WHAT'S COOKING?</div><h1>Manage your <em>menu.</em></h1><p>Set each dish as available or unavailable. Customers see the status, and unavailable dishes cannot be ordered.</p></div>
          <datalist id="chef-menu-category-options">
            <option value="Fish"></option>
            <option value="Seafood"></option>
            <option value="Grilled (Inihaw)"></option>
            <option value="Fried (Prito)"></option>
            <option value="Soups (Sabaw)"></option>
            <option value="Vegetables (Gulay)"></option>
            <option value="Meat Dishes (Ulam na Karne)"></option>
            <option value="Appetizers and Sides (Pang-ulam at Pica-pica)"></option>
            <option value="Desserts (Panghimagas)"></option>
          </datalist>
          <form class="chef-menu-form" data-chef-menu-form enctype="multipart/form-data">
            <label>Dish name<input name="name" type="text" maxlength="70" required placeholder="e.g. Fresh kinilaw" /></label>
            <label>Category<input name="category" type="text" list="chef-menu-category-options" maxlength="100" required placeholder="e.g. Seafood or a new category" /></label>
            <label>Price (₱)<input name="price" type="number" min="1" step="1" required placeholder="280" /></label>
            <label class="chef-menu-description">Description<input name="description" type="text" maxlength="150" required placeholder="Describe your dish" /></label>
            <label>Food availability<select name="status"><option value="available" selected>Available</option><option value="unavailable">Unavailable</option></select></label>
            <label>Food photo<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
            <button class="button button-primary" type="submit">Add dish <span aria-hidden="true">+</span></button>
          </form>
          <p class="customer-demo-note" data-menu-feedback role="status" aria-live="polite"></p>
          <div class="chef-menu-list" data-chef-menu-list></div>
        </section>

        <section class="chef-view" data-chef-panel="orders" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> FROM YOUR CUSTOMERS</div><h1>Incoming <em>orders.</em></h1><p>Review orders and update their preparation status.</p></div>
          <p class="customer-demo-note" data-chef-order-feedback role="status" aria-live="polite"></p>
          <div class="chef-order-list" data-chef-order-list></div>
        </section>

        <section class="chef-view" data-chef-panel="celebrations" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR CELEBRATION BOOKINGS</div><h1>Manage your <em>bookings.</em></h1><p>Review who booked your kitchen, see the celebration details and daily rate, then confirm or cancel requests.</p></div>
          <div class="maglutuay-booking-filters">
            <label>Filter by month<input type="month" data-maglutuay-booking-month /></label>
            <label>Filter by date<input type="date" data-maglutuay-booking-date /></label>
            <button class="customer-inline-link" type="button" data-clear-maglutuay-booking-date>Clear date filter</button>
          </div>
          <p class="customer-demo-note" data-maglutuay-booking-feedback role="status" aria-live="polite"></p>
          <div class="maglutuay-booking-list" data-maglutuay-booking-list aria-live="polite"></div>
        </section>

        <section class="chef-view" data-chef-panel="reviews" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> CUSTOMER FEEDBACK</div><h1>Maglutuay <em>reviews.</em></h1><p>Reviews customers have submitted for your kitchen.</p></div>
          <div class="chef-review-list" data-chef-review-list></div>
        </section>

        <section class="chef-view" data-chef-panel="messages" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> NOTES FROM THE TABLE</div><h1>Customer <em>messages.</em></h1><p>Choose a customer to read your conversation or send a message.</p></div>
          <div class="customer-messages-layout" data-chef-chat-layout>
            <aside class="message-contact-panel" aria-label="Choose a customer to message">
              <label class="customer-search-field">Search customers<input type="search" data-chef-chat-search placeholder="Find a customer" /></label>
              <div class="message-chef-list" data-chef-chat-contacts></div>
            </aside>
            <section class="customer-chat-panel" aria-label="Customer conversation">
              <div class="chat-empty-state" data-chef-chat-empty>
                <span aria-hidden="true">🐚</span><h2>Your kitchen conversations</h2>
                <p>Choose a customer to view messages or start a conversation.</p>
              </div>
              <div data-chef-chat-conversation hidden>
                <button class="customer-inline-link chat-directory-back" type="button" data-chef-chat-back>← Back to all customers</button>
                <header class="chat-profile-header" data-chef-chat-profile></header>
                <div class="chat-thread customer-chat-thread" data-chef-chat-thread aria-live="polite"></div>
                <form class="chat-composer" data-chef-chat-form>
                  <div class="chat-emoji-picker" aria-label="Add an ocean emoji">
                    <button type="button" data-chef-chat-emoji="🐟" aria-label="Add fish emoji">🐟</button>
                    <button type="button" data-chef-chat-emoji="🐠" aria-label="Add tropical fish emoji">🐠</button>
                    <button type="button" data-chef-chat-emoji="🐚" aria-label="Add seashell emoji">🐚</button>
                    <button type="button" data-chef-chat-emoji="🪸" aria-label="Add coral emoji">🪸</button>
                    <button type="button" data-chef-chat-emoji="🦀" aria-label="Add crab emoji">🦀</button>
                    <button type="button" data-chef-chat-emoji="🦐" aria-label="Add shrimp emoji">🦐</button>
                    <button type="button" data-chef-chat-emoji="🦑" aria-label="Add squid emoji">🦑</button>
                    <button type="button" data-chef-chat-emoji="🐙" aria-label="Add octopus emoji">🐙</button>
                    <button type="button" data-chef-chat-emoji="⭐" aria-label="Add starfish emoji">⭐</button>
                  </div>
                  <div class="chat-composer-row">
                    <textarea name="message" rows="2" maxlength="1000" required placeholder="Write a message..." aria-label="Write a message"></textarea>
                    <button class="button button-primary" type="submit">Send <span aria-hidden="true">→</span></button>
                  </div>
                  <p class="customer-demo-note" data-chef-chat-feedback role="status" aria-live="polite"></p>
                </form>
              </div>
            </section>
          </div>
        </section>

        <section class="chef-view" data-chef-panel="customers" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> PEOPLE WHO LOVE LOCAL</div><h1>Your <em>customers.</em></h1><p>See who has ordered from or messaged your kitchen, and manage their order status.</p></div>
          <p class="customer-demo-note" data-chef-customer-order-feedback role="status" aria-live="polite"></p>
          <div class="chef-customer-list" data-chef-customer-list></div>
        </section>

        <section class="chef-view" data-chef-panel="notifications" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> KITCHEN UPDATES</div><h1>Your <em>notifications.</em></h1><p>See orders and customer messages sent to your kitchen.</p></div>
          <div class="chef-notification-list" data-chef-notifications></div>
        </section>

        <section class="chef-view" data-chef-panel="settings" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR KITCHEN, YOUR WAY</div><h1>Maglutuay <em>settings.</em></h1><p>Manage the public details, daily celebration rate, and availability shown for your kitchen.</p></div>
          <div class="customer-settings-overview" data-chef-settings-overview>
            <article class="customer-settings-overview-card customer-settings-profile-overview">
              <span class="dashboard-card-label">KITCHEN PROFILE</span>
              <div class="customer-settings-profile-summary">
                <span class="customer-settings-profile-avatar">
                  <img data-chef-settings-overview-photo alt="" hidden />
                  <span data-chef-settings-overview-placeholder aria-hidden="true">♙</span>
                </span>
                <div><strong data-chef-settings-kitchen-name></strong><small data-chef-settings-specialty></small></div>
              </div>
              <button class="button button-primary" type="button" data-chef-settings-edit="profile">Set kitchen profile</button>
            </article>
            <article class="customer-settings-overview-card">
              <span class="dashboard-card-label">CONTACT & LOCATION</span>
              <h2>Where is your kitchen?</h2>
              <p data-chef-settings-location-summary></p>
              <button class="customer-inline-link" type="button" data-chef-settings-edit="location">Edit contact and location →</button>
            </article>
            <article class="customer-settings-overview-card">
              <span class="dashboard-card-label">ORDER AVAILABILITY</span>
              <h2>Accepting orders</h2>
              <p data-chef-settings-availability-summary></p>
              <button class="customer-inline-link" type="button" data-chef-settings-edit="availability">Change availability →</button>
            </article>
            <article class="customer-settings-overview-card">
              <span class="dashboard-card-label">ACCESSIBILITY</span>
              <h2>Make Isla Paluto easier to use</h2>
              <p data-chef-settings-accessibility-summary></p>
              <button class="customer-inline-link" type="button" data-chef-settings-edit="accessibility">Edit accessibility →</button>
            </article>
            <article class="customer-settings-overview-card user-feedback-card">
              <span class="dashboard-card-label">HELP US IMPROVE</span>
              <h2>Send feedback to Isla Paluto</h2>
              <p>Tell our admin team about your experience using the platform.</p>
              <form class="user-feedback-form" data-user-feedback-form>
                <label for="chef-platform-feedback">Your feedback<textarea id="chef-platform-feedback" name="message" rows="4" maxlength="2000" required placeholder="Share what worked well or what we could improve"></textarea></label>
                <div><p data-user-feedback-status role="status" aria-live="polite"></p><button class="button button-primary" type="submit">Send feedback <span aria-hidden="true">→</span></button></div>
              </form>
            </article>
            <p class="customer-demo-note customer-settings-overview-feedback" data-chef-settings-overview-feedback role="status" aria-live="polite"></p>
          </div>
          <form class="chef-settings-form" data-chef-settings enctype="multipart/form-data" hidden>
            <button class="customer-inline-link customer-settings-back" type="button" data-chef-settings-back>← Back to settings</button>
            <section class="customer-settings-card" data-chef-settings-panel="profile" hidden>
              <span class="dashboard-card-label">KITCHEN PROFILE</span>
              <h2>Your public kitchen profile</h2>
              <div class="chef-profile-image-field">
                <span>Profile picture</span>
                <div class="chef-profile-image-preview">
                  <img data-chef-profile-preview alt="Maglutuay profile picture" hidden />
                  <span data-chef-profile-placeholder>No profile picture</span>
                </div>
                <label>Choose a photo<input name="profile_image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
              </div>
              <label>Kitchen name<input name="kitchenName" type="text" maxlength="70" required /></label>
              <label>Specialty<input name="specialty" type="text" maxlength="100" required placeholder="e.g. Seafood & island favorites" /></label>
              <label>Celebration cooking rate per day (₱)<input name="dailyRate" type="number" min="0" max="99999999.99" step="0.01" required /><small>Set a rate above ₱0 to appear as bookable on the landing page.</small></label>
            </section>
            <section class="customer-settings-card" data-chef-settings-panel="location" hidden>
              <span class="dashboard-card-label">CONTACT & LOCATION</span>
              <h2>Where is your kitchen?</h2>
              <label>Phone number<input name="phone" type="tel" maxlength="30" autocomplete="tel" placeholder="+63 9XX XXX XXXX" /></label>
              <label>Area
                <select name="area">
                  <option value="">Choose your area</option>
                  <option value="Burgos">Burgos</option>
                  <option value="Dapa">Dapa</option>
                  <option value="Del Carmen">Del Carmen</option>
                  <option value="General Luna">General Luna</option>
                  <option value="Pilar">Pilar</option>
                  <option value="San Benito">San Benito</option>
                  <option value="San Isidro">San Isidro</option>
                  <option value="Santa Monica (Sapao)">Santa Monica (Sapao)</option>
                </select>
              </label>
              <label>Address<textarea name="address" rows="3" maxlength="500" placeholder="Street, barangay, or kitchen location"></textarea></label>
            </section>
            <section class="customer-settings-card" data-chef-settings-panel="availability" hidden>
              <span class="dashboard-card-label">ORDER AVAILABILITY</span>
              <h2>Can customers order from your kitchen?</h2>
              <label class="chef-setting-toggle"><span><strong>Accepting orders</strong><small>Show that your kitchen is available to customers.</small></span><input name="acceptingOrders" type="checkbox" checked /></label>
            </section>
            <section class="customer-settings-card" data-chef-settings-panel="accessibility" hidden>
              <span class="dashboard-card-label">ACCESSIBILITY</span>
              <h2>Make Isla Paluto easier to use</h2>
              <div class="accessibility-settings" data-accessibility-settings>
                <label>Text size
                  <select name="textSize">
                    <option value="normal">Default</option>
                    <option value="large">Larger text and controls</option>
                  </select>
                </label>
                <label class="chef-setting-toggle"><span><strong>High contrast</strong><small>Use stronger text, borders, and focus indicators.</small></span><input type="checkbox" name="highContrast" /></label>
                <label class="chef-setting-toggle"><span><strong>Reduce motion</strong><small>Turn off smooth scrolling and most animations.</small></span><input type="checkbox" name="reduceMotion" /></label>
                <p class="customer-demo-note" data-accessibility-feedback role="status" aria-live="polite">Preferences are saved in this browser.</p>
              </div>
            </section>
            <div class="customer-settings-actions"><p class="customer-demo-note" data-chef-settings-feedback role="status" aria-live="polite"></p><button class="button button-primary" type="submit">Save and return <span aria-hidden="true">→</span></button></div>
          </form>
        </section>
      </main>
    </div>
    <footer class="dashboard-footer">Made with <span aria-label="love">♥</span> in Siargao &nbsp;·&nbsp; <a href="index.php">Back to Isla Paluto</a></footer>
  </body>
</html>
