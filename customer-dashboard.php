<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#fffaf0" />
    <meta name="description" content="Your Isla Paluto customer dashboard." />
    <title>Customer Dashboard — Isla Paluto</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css?v=customer-booking-history-v1" />
    <script src="accessibility.js?v=customer-settings-flow" defer></script>
    <script src="server-dashboard.js?v=customer-booking-history-v1" defer></script>
  </head>
  <body class="dashboard-page customer-dashboard">
    <header class="dashboard-header">
      <a class="brand" href="index.php" aria-label="Isla Paluto home">
        <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="" />
        <span class="brand-copy"><strong>isla paluto</strong><small>SIARGAO, PHILIPPINES</small></span>
      </a>
      <div class="dashboard-header-actions">
        <span class="dashboard-user">Hi, <strong data-dashboard-name>Island friend</strong></span>
        <button class="dashboard-sign-out" type="button" data-sign-out>Sign out</button>
      </div>
    </header>
    <div class="customer-layout">
      <nav class="customer-nav" aria-label="Customer dashboard">
        <button class="customer-nav-button is-active" type="button" data-dashboard-view="home" aria-current="page"><span aria-hidden="true">⌂</span> Home</button>
        <button class="customer-nav-button" type="button" data-dashboard-view="categories"><span aria-hidden="true">▦</span> Categories</button>
        <button class="customer-nav-button" type="button" data-dashboard-view="book-maglutuay"><span class="customer-nav-chef-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 9.5a3 3 0 0 1 .5-5.8A4.1 4.1 0 0 1 12 2a4.1 4.1 0 0 1 6.5 1.7 3 3 0 0 1 .5 5.8v1H5z"></path><path d="M9 14a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM4.5 22c.4-3.4 3.2-5.5 7.5-5.5s7.1 2.1 7.5 5.5"></path></svg></span> Book a Maglutuay</button>
        <button class="customer-nav-button" type="button" data-dashboard-view="chefs"><span aria-hidden="true">▦</span> Menus</button>
        <button class="customer-nav-button" type="button" data-dashboard-view="messages"><span aria-hidden="true">✉</span> Messages</button>
        <button class="customer-nav-button" type="button" data-dashboard-view="notifications"><span aria-hidden="true">♧</span> Notifications</button>
        <button class="customer-nav-button" type="button" data-dashboard-view="orders"><span aria-hidden="true">▤</span> My Orders</button>
        <button class="customer-nav-button" type="button" data-dashboard-view="reviews"><span aria-hidden="true">★</span> Reviews</button>
        <button class="customer-nav-button customer-cart-nav" type="button" data-dashboard-view="cart"><span aria-hidden="true">🛒</span> My Cart <span class="customer-cart-count" data-cart-count>0</span></button>
        <button class="customer-nav-button customer-settings-nav" type="button" data-dashboard-view="settings"><span aria-hidden="true">⚙</span> Settings</button>
      </nav>

      <main class="customer-main">
        <section class="customer-view is-active" data-view="home">
          <div class="customer-welcome-panel">
            <div>
              <div class="eyebrow"><span class="eyebrow-line"></span> YOUR ISLAND TABLE</div>
              <h1>Welcome, <em data-dashboard-name>Island friend</em>.</h1>
              <p>Discover local kitchens and find your next favorite Siargao meal.</p>
              <button class="button button-primary" type="button" data-go-view="book-maglutuay">Book a Maglutuay <span aria-hidden="true">↗</span></button>
            </div>
            <span class="customer-welcome-decoration" aria-hidden="true">✳</span>
          </div>
          <p class="dashboard-preview" role="note">Orders and messages are saved to the Isla Paluto database and shared securely with the selected Maglutuay.</p>
          <div class="customer-summary-grid">
            <button class="customer-summary-card" type="button" data-go-view="orders"><span>MY ORDERS</span><strong><span data-customer-order-count>0</span> active orders</strong><small>View your order activity →</small></button>
            <button class="customer-summary-card" type="button" data-go-view="cart"><span>MY CART</span><strong><span data-cart-count>0</span> items</strong><small>Review your cart →</small></button>
            <button class="customer-summary-card" type="button" data-go-view="messages"><span>MESSAGES</span><strong>Talk to a Maglutuay</strong><small>Ask about a dish or order →</small></button>
          </div>
          <div class="customer-section-heading"><div><span class="dashboard-card-label">COOKED HERE ON THE ISLAND</span><h2>Menus from local Maglutuay</h2></div><button class="customer-inline-link" type="button" data-go-view="chefs">See all menus <span aria-hidden="true">→</span></button></div>
          <div class="customer-chef-grid" data-home-chefs></div>
        </section>

        <section class="customer-view" data-view="categories" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> FIND YOUR CRAVING</div><h1>Food <em>categories.</em></h1><p>Choose a category to find local dishes on the island.</p></div>
          <label class="customer-search-field">Search dishes or categories<input type="search" data-category-search placeholder="Try seafood, kinilaw, or grilled fish" /></label>
          <div class="customer-category-list" data-category-list></div>
          <div class="customer-menu-grid" data-category-menu></div>
        </section>

        <section class="customer-view" data-view="book-maglutuay" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR CELEBRATION, OUR LOCAL KITCHENS</div><h1>Book a Maglutuay<br /><em>for a celebration.</em></h1><p>View each Maglutuay's daily rate and upcoming availability, then request the date you need.</p></div>
          <div class="customer-section-heading"><div><span class="dashboard-card-label">COOKING FOR YOUR SPECIAL DAY</span><h2>Choose a Maglutuay</h2></div></div>
          <div class="maglutuay-grid" data-maglutuay-directory aria-live="polite"></div>
          <div class="customer-section-heading"><div><span class="dashboard-card-label">YOUR RESERVATIONS</span><h2>Upcoming bookings</h2></div></div>
          <div class="customer-maglutuay-bookings" data-customer-maglutuay-bookings aria-live="polite"></div>
          <details class="customer-booking-history">
            <summary>Booking history</summary>
            <div class="customer-maglutuay-bookings" data-customer-maglutuay-booking-history aria-live="polite"></div>
          </details>
        </section>

        <section class="customer-view" data-view="chefs" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> FROM OUR LOCAL KITCHENS</div><h1>Browse Maglutuay<br /><em>menus.</em></h1><p>Choose a Maglutuay to explore their dishes, prices, and availability for food orders.</p></div>
          <div class="customer-section-heading"><div><span class="dashboard-card-label">ORDER SOMETHING DELICIOUS</span><h2>Explore kitchen menus</h2></div></div>
          <label class="customer-search-field" data-chef-search-field>Find a Maglutuay or kitchen<input type="search" data-chef-search placeholder="Search by Maglutuay, kitchen, specialty, or area" /></label>
          <div class="customer-chef-grid customer-chef-grid-all" data-chef-list></div>
          <div class="customer-chef-menu" data-chef-menu hidden></div>
        </section>

        <section class="customer-view" data-view="messages" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> A NOTE TO THE KITCHEN</div><h1>Your <em>messages.</em></h1><p>Choose a Maglutuay to open your conversation or start a new one.</p></div>
          <div class="customer-messages-layout" data-chat-layout>
            <aside class="message-contact-panel" aria-label="Choose a Maglutuay to message">
              <label class="customer-search-field">Search Maglutuay<input type="search" data-message-search placeholder="Find a Maglutuay or kitchen" /></label>
              <div class="message-chef-list" data-message-chef-list></div>
            </aside>
            <section class="customer-chat-panel" aria-label="Conversation">
              <div class="chat-empty-state" data-chat-empty>
                <span aria-hidden="true">🐚</span><h2>Your island conversations</h2>
                <p>Choose a Maglutuay to see your previous messages or start a chat.</p>
              </div>
              <div data-chat-conversation hidden>
                <button class="customer-inline-link chat-directory-back" type="button" data-chat-back>← Back to all Maglutuay</button>
                <header class="chat-profile-header" data-chat-profile></header>
                <div class="chat-thread customer-chat-thread" data-chat-thread aria-live="polite"></div>
                <form class="chat-composer" data-chat-form>
                  <div class="chat-emoji-picker" aria-label="Add an ocean emoji">
                    <button type="button" data-chat-emoji="🐟" aria-label="Add fish emoji">🐟</button>
                    <button type="button" data-chat-emoji="🐠" aria-label="Add tropical fish emoji">🐠</button>
                    <button type="button" data-chat-emoji="🐚" aria-label="Add seashell emoji">🐚</button>
                    <button type="button" data-chat-emoji="🪸" aria-label="Add coral emoji">🪸</button>
                    <button type="button" data-chat-emoji="🦀" aria-label="Add crab emoji">🦀</button>
                    <button type="button" data-chat-emoji="🦐" aria-label="Add shrimp emoji">🦐</button>
                    <button type="button" data-chat-emoji="🦑" aria-label="Add squid emoji">🦑</button>
                    <button type="button" data-chat-emoji="🐙" aria-label="Add octopus emoji">🐙</button>
                    <button type="button" data-chat-emoji="⭐" aria-label="Add starfish emoji">⭐</button>
                  </div>
                  <div class="chat-composer-row">
                    <textarea name="message" rows="2" maxlength="1000" required placeholder="Write a message..." aria-label="Write a message"></textarea>
                    <button class="button button-primary" type="submit">Send <span aria-hidden="true">→</span></button>
                  </div>
                  <p class="customer-demo-note" data-chat-feedback role="status" aria-live="polite"></p>
                </form>
              </div>
            </section>
          </div>
        </section>

        <section class="customer-view" data-view="notifications" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> STAY IN THE LOOP</div><h1>Your <em>notifications.</em></h1><p>Updates about orders and messages will show here.</p></div>
          <div class="customer-empty-panel" data-customer-notifications><span aria-hidden="true">♧</span><h2>You're all caught up.</h2><p>Order and message updates will appear here when available.</p></div>
        </section>

        <section class="customer-view" data-view="orders" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR ISLAND ORDERS</div><h1>My <em>orders.</em></h1><p>Keep track of the meals you've ordered from local kitchens.</p></div>
          <p class="customer-demo-note" data-order-feedback role="status" aria-live="polite"></p>
          <div class="customer-order-filters" data-customer-order-filters role="group" aria-label="Filter your orders">
            <button class="customer-order-filter is-active" type="button" data-order-filter="all" aria-pressed="true">Orders <span data-order-filter-count="all">0</span></button>
            <button class="customer-order-filter" type="button" data-order-filter="pending" aria-pressed="false">Pending <span data-order-filter-count="pending">0</span></button>
            <button class="customer-order-filter" type="button" data-order-filter="accepted" aria-pressed="false">Accepted <span data-order-filter-count="accepted">0</span></button>
            <button class="customer-order-filter" type="button" data-order-filter="cancelled" aria-pressed="false">Cancelled <span data-order-filter-count="cancelled">0</span></button>
            <button class="customer-order-filter" type="button" data-order-filter="delivery" aria-pressed="false">To be delivered <span data-order-filter-count="delivery">0</span></button>
          </div>
          <div class="customer-order-list" data-customer-orders aria-live="polite"></div>
        </section>

        <section class="customer-view" data-view="reviews" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR FEEDBACK MATTERS</div><h1>Food <em>reviews.</em></h1><p>Rate dishes from completed orders and revisit feedback you have shared.</p></div>
          <div class="customer-order-list" data-customer-review-orders></div>
          <div class="customer-review-history">
            <div class="customer-section-heading"><div><span class="dashboard-card-label">YOUR PUBLISHED FEEDBACK</span><h2>Reviews you've shared</h2></div></div>
            <div class="customer-review-history-list" data-customer-review-history></div>
          </div>
          <p class="customer-demo-note" data-review-page-feedback role="status" aria-live="polite">Reviews are saved to the database.</p>
        </section>

        <section class="customer-view" data-view="cart" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR ISLAND ORDER</div><h1>My <em>cart.</em></h1><p>Review dishes you've added from a Maglutuay's menu.</p></div>
          <div class="customer-cart-panel" data-cart-items></div>
          <div class="customer-cart-checkout-all" data-cart-total hidden>
            <div class="customer-cart-selection-summary"><span><strong data-cart-selected-count>0</strong> dishes selected</span><strong>Subtotal: <span data-cart-subtotal>₱0</span></strong></div>
            <button class="button button-primary" type="button" data-checkout>Checkout selected dishes <span aria-hidden="true">→</span></button>
          </div>
          <p class="customer-demo-note" data-cart-feedback role="status" aria-live="polite"></p>
        </section>

        <section class="customer-view" data-view="settings" hidden>
          <div class="customer-page-heading"><div class="eyebrow"><span class="eyebrow-line"></span> YOUR ACCOUNT, YOUR WAY</div><h1>Account <em>settings.</em></h1><p>Update your profile, delivery area, and notification preferences.</p></div>
          <div class="customer-settings-overview" data-settings-overview>
            <article class="customer-settings-overview-card customer-settings-profile-overview">
              <span class="dashboard-card-label">PROFILE DETAILS</span>
              <div class="customer-settings-profile-summary">
                <span class="customer-settings-profile-avatar">
                  <img data-settings-overview-photo alt="" hidden />
                  <span data-settings-overview-placeholder aria-hidden="true">♙</span>
                </span>
                <div><strong data-settings-profile-name></strong><small data-settings-profile-email></small></div>
              </div>
              <button class="button button-primary" type="button" data-settings-edit="profile">Set profile</button>
            </article>
            <article class="customer-settings-overview-card">
              <span class="dashboard-card-label">DELIVERY PREFERENCES</span>
              <h2>Where should we deliver?</h2>
              <p data-settings-delivery-summary></p>
              <button class="customer-inline-link" type="button" data-settings-edit="delivery">Edit delivery details →</button>
            </article>
            <article class="customer-settings-overview-card">
              <span class="dashboard-card-label">NOTIFICATIONS</span>
              <h2>Choose your updates</h2>
              <p data-settings-updates-summary></p>
              <button class="customer-inline-link" type="button" data-settings-edit="updates">Choose updates →</button>
            </article>
            <article class="customer-settings-overview-card">
              <span class="dashboard-card-label">ACCESSIBILITY</span>
              <h2>Make Isla Paluto easier to use</h2>
              <p data-settings-accessibility-summary></p>
              <button class="customer-inline-link" type="button" data-settings-edit="accessibility">Edit accessibility →</button>
            </article>
            <article class="customer-settings-overview-card user-feedback-card">
              <span class="dashboard-card-label">HELP US IMPROVE</span>
              <h2>Send feedback to Isla Paluto</h2>
              <p>Tell our admin team about your experience using the platform.</p>
              <form class="user-feedback-form" data-user-feedback-form>
                <label for="customer-platform-feedback">Your feedback<textarea id="customer-platform-feedback" name="message" rows="4" maxlength="2000" required placeholder="Share what worked well or what we could improve"></textarea></label>
                <div><p data-user-feedback-status role="status" aria-live="polite"></p><button class="button button-primary" type="submit">Send feedback <span aria-hidden="true">→</span></button></div>
              </form>
            </article>
            <p class="customer-demo-note customer-settings-overview-feedback" data-settings-overview-feedback role="status" aria-live="polite"></p>
          </div>
          <form class="customer-settings-form" data-settings-form enctype="multipart/form-data" hidden>
            <button class="customer-inline-link customer-settings-back" type="button" data-settings-back>← Back to settings</button>
            <section class="customer-settings-card" data-settings-panel="profile" hidden>
              <span class="dashboard-card-label">PROFILE DETAILS</span>
              <h2>Your information</h2>
              <div class="chef-profile-image-field">
                <span>Profile picture</span>
                <div class="chef-profile-image-preview">
                  <img data-customer-profile-preview alt="Customer profile picture" hidden />
                  <span data-customer-profile-placeholder>No profile picture</span>
                </div>
                <label>Choose a photo<input name="profile_image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
              </div>
              <label>Full name<input type="text" name="name" autocomplete="name" required /></label>
              <label>Email address<input type="email" name="email" autocomplete="email" required placeholder="you@example.com" /></label>
            </section>
            <section class="customer-settings-card" data-settings-panel="delivery" hidden>
              <span class="dashboard-card-label">DELIVERY PREFERENCES</span>
              <h2>Where should we deliver?</h2>
              <label>Phone number<input type="tel" name="phone" autocomplete="tel" maxlength="30" placeholder="+63 9XX XXX XXXX" /></label>
              <label>Preferred area
                <select name="area">
                  <option>Dapa</option>
                  <option>General Luna</option>
                  <option>Del Carmen</option>
                  <option>Pilar</option>
                  <option>San Isidro</option>
                  <option>San Benito</option>
                  <option>Sta. Monica</option>
                  <option>Burgos</option>
                  <option>Socorro</option>
                </select>
              </label>
              <label>Delivery address<textarea name="address" rows="3" maxlength="180" placeholder="Street, barangay, and delivery instructions"></textarea></label>
            </section>
            <section class="customer-settings-card" data-settings-panel="updates" hidden>
              <span class="dashboard-card-label">NOTIFICATIONS</span>
              <h2>Choose your updates</h2>
              <label class="customer-setting-toggle"><span><strong>Order updates</strong><small>Receive updates when your order status changes.</small></span><input type="checkbox" name="orderUpdates" checked /></label>
              <label class="customer-setting-toggle"><span><strong>Messages from Maglutuay</strong><small>Get notified when a Maglutuay replies to your message.</small></span><input type="checkbox" name="chefMessages" checked /></label>
            </section>
            <section class="customer-settings-card" data-settings-panel="accessibility" hidden>
              <span class="dashboard-card-label">ACCESSIBILITY</span>
              <h2>Make Isla Paluto easier to use</h2>
              <div class="accessibility-settings" data-accessibility-settings>
                <label>Text size
                  <select name="textSize">
                    <option value="normal">Default</option>
                    <option value="large">Larger text and controls</option>
                  </select>
                </label>
                <label class="customer-setting-toggle"><span><strong>High contrast</strong><small>Use stronger text, borders, and focus indicators.</small></span><input type="checkbox" name="highContrast" /></label>
                <label class="customer-setting-toggle"><span><strong>Reduce motion</strong><small>Turn off smooth scrolling and most animations.</small></span><input type="checkbox" name="reduceMotion" /></label>
                <p class="customer-demo-note" data-accessibility-feedback role="status" aria-live="polite">Preferences are saved in this browser.</p>
              </div>
            </section>
            <div class="customer-settings-actions"><p class="customer-demo-note" data-settings-feedback role="status" aria-live="polite"></p><button class="button button-primary" type="submit">Save and return <span aria-hidden="true">→</span></button></div>
          </form>
        </section>
      </main>
    </div>
    <dialog class="booking-dialog" data-customer-booking-dialog aria-labelledby="customer-booking-title">
      <div class="auth-dialog-header">
        <div><span class="eyebrow"><span class="eyebrow-line"></span> CELEBRATION BOOKING</span><h2 id="customer-booking-title">Book a Maglutuay</h2></div>
        <button class="booking-close icon-button" type="button" aria-label="Close booking dialog">×</button>
      </div>
      <form class="booking-form" data-customer-booking-form>
        <input type="hidden" name="chef_id" />
        <p class="booking-rate" data-customer-booking-rate></p>
        <label>Celebration date<input type="date" name="booking_date" required /></label>
        <p class="booking-availability" data-customer-booking-availability aria-live="polite">Choose a date to check availability.</p>
        <p class="booking-total" data-customer-booking-total></p>
        <label>Celebration details<textarea name="celebration_details" rows="3" maxlength="500" required placeholder="Tell the Maglutuay what you are celebrating"></textarea></label>
        <p class="booking-feedback" data-customer-booking-feedback role="status" aria-live="polite"></p>
        <button class="button button-primary booking-submit" type="submit">Request booking <span aria-hidden="true">→</span></button>
      </form>
    </dialog>
    <footer class="dashboard-footer">Made with <span aria-label="love">♥</span> in Siargao &nbsp;·&nbsp; <a href="index.php">Back to Isla Paluto</a></footer>
  </body>
</html>
