<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#fffaf0" />
    <meta name="description" content="Review your Isla Paluto order and confirm Cash on Delivery." />
    <title>Checkout — Isla Paluto</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css?v=responsive-layout-2" />
    <script src="accessibility.js" defer></script>
    <script src="checkout.js?v=maglutuay-labels-v2" defer></script>
  </head>
  <body class="dashboard-page checkout-page">
    <header class="dashboard-header">
      <a class="brand" href="customer-dashboard.php" aria-label="Back to customer dashboard">
        <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="" />
        <span class="brand-copy"><strong>isla paluto</strong><small>SIARGAO, PHILIPPINES</small></span>
      </a>
      <a class="checkout-back-link" href="customer-dashboard.php">← Back to my cart</a>
    </header>
    <main class="checkout-main">
      <div class="customer-page-heading">
        <div class="eyebrow"><span class="eyebrow-line"></span> ALMOST AT YOUR TABLE</div>
        <h1>Island order <em>checkout.</em></h1>
        <p>Confirm your delivery details and choose Cash on Delivery.</p>
      </div>
      <p class="dashboard-preview" role="note">Orders are saved to the database and sent to the selected Maglutuay. Online payments are not enabled; COD payment remains pending until delivery is completed and an admin confirms receipt.</p>
      <div class="checkout-layout">
        <form class="checkout-form" data-checkout-form>
          <section class="checkout-panel">
            <span class="dashboard-card-label">DELIVERY DETAILS</span>
            <h2>Where should we bring your food?</h2>
            <label>Full name<input type="text" name="name" autocomplete="name" required /></label>
            <label>Phone number<input type="tel" name="phone" autocomplete="tel" required placeholder="+63 9XX XXX XXXX" /></label>
            <label>Delivery area
              <select name="area" required>
                <option value="Dapa">Dapa</option>
                <option value="General Luna">General Luna</option>
                <option value="Del Carmen">Del Carmen</option>
                <option value="Pilar">Pilar</option>
                <option value="San Isidro">San Isidro</option>
                <option value="San Benito">San Benito</option>
                <option value="Sta. Monica">Sta. Monica</option>
                <option value="Burgos">Burgos</option>
                <option value="Socorro">Socorro</option>
              </select>
            </label>
            <label>Street, barangay, and delivery instructions<textarea name="address" rows="3" required autocomplete="street-address" placeholder="Add your exact address and helpful directions"></textarea></label>
          </section>
          <fieldset class="checkout-panel payment-options">
            <legend class="dashboard-card-label">PAYMENT METHOD</legend>
            <label class="payment-choice">
              <input type="radio" name="payment" value="COD" checked />
              <span class="payment-choice-copy"><strong>Cash on Delivery (COD)</strong><small>Pay the Maglutuay or delivery person when your order arrives.</small></span>
              <span class="payment-mark" aria-hidden="true">₱</span>
            </label>
            <label class="payment-choice">
              <input type="radio" name="payment" value="GCash" disabled />
              <span class="payment-choice-copy"><strong>GCash · Coming soon</strong><small>Online payments are not available yet.</small></span>
              <span class="payment-mark payment-mark-gcash" aria-hidden="true">G</span>
            </label>
          </fieldset>
          <button class="button button-primary checkout-submit" type="submit">Done checkout <span aria-hidden="true">→</span></button>
          <p class="checkout-feedback" data-checkout-feedback role="status" aria-live="polite"></p>
        </form>
        <aside class="checkout-panel checkout-summary">
          <span class="dashboard-card-label">YOUR ORDER</span>
          <h2>Order summary</h2>
          <div class="checkout-items" data-checkout-items></div>
          <div class="checkout-totals">
            <div><span>Subtotal</span><strong data-checkout-subtotal>₱0</strong></div>
            <div><span>Delivery fee</span><span>Confirmed by Maglutuay; not included</span></div>
            <div class="checkout-grand-total"><strong>Food subtotal</strong><strong data-checkout-total>₱0</strong></div>
          </div>
          <a class="checkout-back-cart" href="customer-dashboard.php">Return to cart</a>
        </aside>
      </div>
      <section class="checkout-confirmation" data-checkout-confirmation hidden aria-live="polite"></section>
    </main>
    <footer class="dashboard-footer">Made with <span aria-label="love">♥</span> in Siargao &nbsp;·&nbsp; <a href="index.php">Back to Isla Paluto</a></footer>
  </body>
</html>
