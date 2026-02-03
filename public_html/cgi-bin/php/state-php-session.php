#!/usr/bin/php-cgi
<?php
session_start();

// --- 1. HANDLE ACTIONS (Save/Clear) ---

// Action: CLEAR
if (isset($_GET['action']) && $_GET['action'] === 'clear') {
    session_unset();
    session_destroy();
    // Redirect to self to clear query params and refresh state
    header("Location: state-php-session.php");
    exit();
}

// Action: SAVE (POST)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['username'])) {
    $_SESSION['username'] = $_POST['username'];
    // Redirect to self to avoid form resubmission (PRG Pattern)
    header("Location: state-php-session.php");
    exit();
}

// --- 2. DETERMINE VIEW ---
$saved_name = isset($_SESSION['username']) ? $_SESSION['username'] : null;

?>
Content-Type: text/html

<!DOCTYPE html>
<html>
<head>
    <!-- Privacy-friendly analytics by Plausible -->
<script async src="https://plausible.io/js/pa-6mUzJ5gLXB_ET3wkeurlg.js"></script>
<script>
  window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
  plausible.init()
</script>
    <script src="https://cdn.logr-in.com/LogRocket.min.js" crossorigin="anonymous"></script>
    <script>window.LogRocket && window.LogRocket.init('sucjl8/cse-135-website');</script>
    <title>PHP State Demo</title>
    <style>body { font-family: 'Trebuchet MS', sans-serif; padding: 20px; }</style>
</head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-L0VNC8ERGE"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-L0VNC8ERGE');
</script>
<body>

<?php if ($saved_name): ?>
    <h1>PHP: Saved Data Screen</h1>
    <div style="border: 2px solid green; padding: 15px; background: #eaffea;">
        <p>Welcome back, <strong><?php echo htmlspecialchars($saved_name); ?></strong>!</p>
        <p>This data is stored in a server-side session.</p>
    </div>
    <br>
    <a href="state-php-session.php?action=clear">
        <button>Clear Data & Logout</button>
    </a>

<?php else: ?>
    <h1>PHP: Input Screen</h1>
    <div style="border: 1px solid #ccc; padding: 15px;">
        <p>No session data found. Please enter your name.</p>
        <form action="state-php-session.php" method="POST">
            <input type="text" name="username" placeholder="Enter your name" required>
            <button type="submit">Save Session</button>
        </form>
    </div>

<?php endif; ?>

</body>
</html>