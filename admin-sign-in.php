<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#fffaf0" />
    <meta name="description" content="Sign in to manage the Isla Paluto marketplace." />
    <title>Admin Sign-in — Isla Paluto</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css?v=responsive-layout-2" />
    <script src="accessibility.js" defer></script>
    <script src="admin-sign-in.js" defer></script>
  </head>
  <body class="dashboard-page">
    <header class="dashboard-header">
      <a class="brand" href="index.php" aria-label="Isla Paluto home">
        <img src="assets/Logo/Isla_Paluto_Logo.jpg" alt="" />
        <span class="brand-copy"><strong>isla paluto</strong><small>SIARGAO, PHILIPPINES</small></span>
      </a>
      <a class="dashboard-sign-out" href="index.php">Back to site</a>
    </header>
    <main class="admin-sign-in-main">
      <section class="admin-sign-in-card" aria-labelledby="admin-sign-in-title">
        <div class="eyebrow"><span class="eyebrow-line"></span> PLATFORM MANAGEMENT</div>
        <h1 id="admin-sign-in-title">Admin <em>sign-in.</em></h1>
        <p>Sign in with an active Isla Paluto administrator account to manage the marketplace.</p>
        <form class="admin-sign-in-form" data-admin-sign-in>
          <label>
            Email address
            <input type="email" name="email" autocomplete="username" maxlength="150" required />
          </label>
          <label>
            Password
            <input type="password" name="password" autocomplete="current-password" required />
          </label>
          <button class="button button-primary auth-submit" type="submit">Sign in to dashboard <span aria-hidden="true">→</span></button>
          <p class="admin-sign-in-feedback" data-admin-sign-in-feedback role="status" aria-live="polite"></p>
        </form>
      </section>
    </main>
    <footer class="dashboard-footer">Made with <span aria-label="love">♥</span> in Siargao &nbsp;·&nbsp; <a href="index.php">Back to Isla Paluto</a></footer>
  </body>
</html>
