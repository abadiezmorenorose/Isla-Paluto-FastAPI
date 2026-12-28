<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#fffaf0" />
    <meta
      name="description"
      content="Discover the best of Siargao's local food. Fresh island dishes, made by local cooks and delivered to your door."
    />
    <title>Isla Paluto: A Web-Based Local Food Marketplace and Maglutuay Booking System for Siargao Island</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="styles.css?v=maglutuay-booking" />
    <script src="accessibility.js" defer></script>
    <script src="app.js?v=maglutuay-dashboard-route-v1" defer></script>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="#" aria-label="Isla Paluto home">
        <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="" />
        <span class="brand-copy">
          <strong>isla paluto</strong>
          <small>SIARGAO, PHILIPPINES</small>
        </span>
      </a>
      <button class="menu-toggle icon-button" type="button" aria-label="Open navigation" aria-expanded="false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <nav class="main-nav" aria-label="Main navigation">
        <a href="#menu">Featured food</a>
        <a href="#maglutuay">Maglutuay</a>
        <a href="#how-it-works">How it works</a>
        <a href="#our-story">Our story</a>
        <a href="#join">Join the table</a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <div class="hero-content">
          <div class="eyebrow"><span class="eyebrow-line"></span> GOOD FOOD, THE ISLAND WAY</div>
          <h1>A little taste<br />of <em>island life.</em></h1>
          <p class="hero-description">From the morning's catch to your table. Discover honest, home-cooked Siargao food made with love by the people who call this island home.</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#menu">View island's featured dishes <span aria-hidden="true">↗</span></a>
            <a class="text-link" href="#how-it-works"><span class="play-icon" aria-hidden="true">▶</span> How it works</a>
          </div>
          <div class="hero-proof">
            <div class="avatar-stack" aria-hidden="true">
              <img src="assets/Rose.jpg" alt="" />
              <img src="assets/Diana.jpg" alt="" />
              <img src="assets/Ryza.jpg" alt="" />
            </div>
            <div><strong>Loved by locals &amp; visitors</strong><span>Good food brings us together.</span></div>
            <span class="proof-rating"><span aria-hidden="true">★</span> 4.9</span>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-photo-wrap">
            <img class="hero-photo" src="assets/images/Freshly prepared island meal with seafood and colorful local ingredients.jpg" alt="Freshly prepared island meal with seafood and colorful local ingredients" />
          </div>
        </div>
        <div class="hero-bottom-note"><span>Somewhere in Siargao</span></div>
      </section>

      <section class="join-section" id="join">
        <div class="join-heading">
          <div class="eyebrow"><span class="eyebrow-line"></span> THERE'S A SEAT FOR YOU</div>
          <h2>Find your place<br />at the <em>island table.</em></h2>
          <p>Whether you're here for a good meal or ready to share one, Isla Paluto brings Siargao together.</p>
        </div>
        <div class="join-options">
          <article class="join-card">
            <span class="join-icon" aria-hidden="true">♡</span>
            <div class="join-card-copy">
              <span class="join-label">FOR FOOD LOVERS</span>
              <h3>Come hungry.</h3>
              <p>Discover local favorites, order something delicious, and enjoy a little taste of home.</p>
              <div class="join-actions">
                <button class="join-button join-button-primary" type="button" data-auth-role="customer" data-auth-mode="signup">Create customer account <span aria-hidden="true">↗</span></button>
                <button class="join-text-button" type="button" data-auth-role="customer" data-auth-mode="login">Already a customer? Log in</button>
              </div>
            </div>
          </article>
          <article class="join-card join-card-chef">
            <span class="join-icon" aria-hidden="true">✳</span>
            <div class="join-card-copy">
              <span class="join-label">FOR MAGLUTUAY</span>
              <h3>Bring your kitchen to the island.</h3>
              <p>Share your home-cooked dishes and offer your cooking services for celebrations.</p>
              <div class="join-actions">
                <button class="join-button join-button-primary" type="button" data-auth-role="chef" data-auth-mode="signup">Join as a Maglutuay <span aria-hidden="true">↗</span></button>
                <button class="join-text-button" type="button" data-auth-role="chef" data-auth-mode="login">Already a Maglutuay? Log in</button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section class="market-section" id="menu">
        <div class="section-heading">
          <div>
            <div class="eyebrow"><span class="eyebrow-line"></span> A TASTE OF THE ISLAND</div>
            <h2>Featured <em>foods.</em></h2>
            <p>Discover island-made favorites, freshly prepared by local cooks.</p>
          </div>
        </div>

        <div class="dish-grid" id="dish-grid" aria-live="polite"></div>
        <div class="market-footer"><span><span class="fresh-dot"></span> Made fresh to order, always.</span></div>
      </section>

      <section class="maglutuay-section" id="maglutuay">
        <div class="section-heading">
          <div>
            <div class="eyebrow"><span class="eyebrow-line"></span> COOKING FOR YOUR CELEBRATION</div>
            <h2>Meet our <em>Maglutuay.</em></h2>
            <p>Book a local cook for your special day. Rates are shown per day, and booked dates are marked unavailable.</p>
          </div>
        </div>
        <div class="maglutuay-grid" data-maglutuay-list aria-live="polite">
          <p class="menu-empty-note">Loading local Maglutuay…</p>
        </div>
      </section>

      <section class="how-section" id="how-it-works">
        <div class="how-intro">
          <div class="eyebrow eyebrow-light"><span class="eyebrow-line"></span> EASY AS ISLAND BREEZE</div>
          <h2>Good food.<br /><em>No fuss.</em></h2>
          <p>Your next favorite meal is just a few easy steps away.</p>
          <span class="how-decoration" aria-hidden="true">✳</span>
        </div>
        <div class="steps">
          <article class="step-card">
            <span class="step-number">01</span><span class="step-icon" aria-hidden="true">⌕</span>
            <h3>Find your craving</h3><p>Browse island-made dishes and pick what sounds good.</p>
          </article>
          <article class="step-card">
            <span class="step-number">02</span><span class="step-icon" aria-hidden="true">♡</span>
            <h3>Made with love</h3><p>Local cooks prepare it fresh, right when you order.</p>
          </article>
          <article class="step-card">
            <span class="step-number">03</span><span class="step-icon" aria-hidden="true">⌁</span>
            <h3>Delivered to you</h3><p>Kick back. Your little taste of Siargao is on its way.</p>
          </article>
        </div>
      </section>

      <section class="story-section" id="our-story">
        <div class="story-image">
          <img src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1000&q=85" alt="A home cook preparing a meal in a warm, welcoming kitchen" loading="lazy" />
          <div class="story-image-caption"><span>FROM OUR KITCHENS</span><strong>With a little island sunshine.</strong></div>
        </div>
        <div class="story-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span> A MARKETPLACE WITH HEART</div>
          <h2>More than a meal.<br /><em>A little bit of home.</em></h2>
          <p>Isla Paluto is a food ordering platform inspired by the rich food culture of Siargao Island. We connect residents and visitors with local food vendors, seafood sellers, home cooks, and small food businesses across the island.</p>

          <p>Discover seafood dishes and traditional Filipino favorites, explore local menus, and find vendors you'd love to support.</p>
          
          <p>We're creating an online space for Siargao's local entrepreneurs to showcase their food, reach more customers, and share the island's unique food culture.</p>
          <a href="#menu" class="text-link story-link">Get to know your next meal <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <a class="brand footer-brand" href="#" aria-label="Isla Paluto home">
        <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="" />
        <span class="brand-copy"><strong>isla paluto</strong><small>SIARGAO, PHILIPPINES</small></span>
      </a>
      <p>Your island. Your local ulam.</p>
      <span class="footer-credit">Made with <span aria-label="love">♥</span> in Siargao &nbsp;·&nbsp; © 2026 Isla Paluto</span>
      <a class="admin-preview-link" href="admin-sign-in.php">Admin dashboard</a>
    </footer>

    <div class="toast" role="status" aria-live="polite"></div>
    <dialog class="auth-dialog" aria-labelledby="auth-title">
      <div class="auth-dialog-header">
        <div>
          <span class="eyebrow"><span class="eyebrow-line"></span> WELCOME TO ISLA PALUTO</span>
          <h2 id="auth-title"></h2>
        </div>
        <button class="auth-close icon-button" type="button" aria-label="Close account dialog">×</button>
      </div>
      <div class="auth-role-switch" role="group" aria-label="Choose account type">
        <button type="button" data-auth-dialog-role="customer">Customer</button>
        <button type="button" data-auth-dialog-role="chef">Maglutuay</button>
      </div>
      <div class="auth-mode-switch" role="group" aria-label="Choose sign-in or sign-up">
        <button type="button" data-auth-dialog-mode="login">Log in</button>
        <button type="button" data-auth-dialog-mode="signup">Sign up</button>
      </div>
      <form class="auth-form">
        <label class="auth-name-field" hidden>
          <span>Your name</span>
          <input name="name" autocomplete="name" placeholder="What should we call you?" />
        </label>
        <label>
          <span>Email address</span>
          <input type="email" name="email" autocomplete="email" placeholder="you@example.com" required />
        </label>
        <label class="auth-password-field">
          <span>Password</span>
          <span class="auth-password-control">
            <input type="password" name="password" autocomplete="current-password" minlength="8" placeholder="At least 8 characters" required />
            <button class="auth-password-toggle" type="button" data-password-toggle aria-label="Show password" aria-pressed="false">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"></path><circle cx="12" cy="12" r="2.5"></circle><path data-password-slash d="m3 3 18 18"></path></svg>
            </button>
          </span>
        </label>
        <div class="auth-policy" hidden>
          <strong data-auth-policy-heading>Customer policy</strong>
          <p>Review the policy for your selected account type before continuing.</p>
          <label class="auth-policy-checkbox">
            <input type="checkbox" name="policy_accept" value="1" required />
            <span>I agree to the <a data-auth-policy-link href="customer-policy.php" target="_blank" rel="noopener">Customer Policy</a>.</span>
          </label>
        </div>
        <button class="button button-primary auth-submit" type="submit"></button>
        <p class="auth-feedback" role="status" aria-live="polite">Accounts are securely stored in the Isla Paluto database.</p>
      </form>
    </dialog>
    <dialog class="booking-dialog" aria-labelledby="booking-title">
      <div class="auth-dialog-header">
        <div>
          <span class="eyebrow"><span class="eyebrow-line"></span> CELEBRATION BOOKING</span>
          <h2 id="booking-title">Book a Maglutuay</h2>
        </div>
        <button class="booking-close icon-button" type="button" aria-label="Close booking dialog">×</button>
      </div>
      <form class="booking-form">
        <input type="hidden" name="chef_id" />
        <p class="booking-rate" data-booking-rate></p>
        <label>
          Celebration date
          <input type="date" name="booking_date" required />
        </label>
        <p class="booking-availability" data-booking-availability aria-live="polite">Choose a date to check availability.</p>
        <p class="booking-total" data-booking-total></p>
        <label>
          Celebration details
          <textarea name="celebration_details" rows="3" maxlength="500" required placeholder="Tell the Maglutuay what you are celebrating"></textarea>
        </label>
        <p class="booking-feedback" data-booking-feedback role="status" aria-live="polite"></p>
        <button class="button button-primary booking-submit" type="submit">Request booking <span aria-hidden="true">→</span></button>
      </form>
    </dialog>
    <div class="drawer-backdrop" hidden></div>
    <aside class="cart-drawer" aria-label="Shopping cart" aria-hidden="true">
      <div class="drawer-header"><div><span class="eyebrow">YOUR ISLAND ORDER</span><h2>Your cart <span class="drawer-count">(0)</span></h2></div><button class="close-drawer icon-button" type="button" aria-label="Close cart">×</button></div>
      <div class="cart-items"></div>
      <div class="cart-empty"><span aria-hidden="true">♡</span><strong>Your cart's on island time.</strong><p>Let's find something delicious.</p><button class="button button-primary continue-shopping" type="button">Explore the menu</button></div>
      <div class="cart-checkout" hidden><div class="subtotal-row"><span>Subtotal</span><strong>₱0</strong></div><p>Delivery fee calculated at checkout.</p><button class="button button-primary checkout-button" type="button">Continue to checkout <span aria-hidden="true">→</span></button></div>
    </aside>
  </body>
</html>
