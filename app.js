// ===== Supabase config =====
const supabaseUrl = "https://ficxxquiyniiujrrzrft.supabase.co";
const supabaseKey ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZpY3h4cXVpeW5paXVqcnJ6cmZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxODQ3NjgsImV4cCI6MjA3ODc2MDc2OH0.N0c2ToqD1CIhvIw0v6e69EMcWheCrbqhcN7uKAN52hI";

const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// ===== Main =====
document.addEventListener("DOMContentLoaded", () => {
  setupSignup();
  setupLogin();
  setupDashboard();
});

// ===== Signup page logic =====
function setupSignup() {
  const form = document.getElementById("signup-form");
  if (!form) return; // not on signup page

  const btn = document.getElementById("signup-btn");
  const msg = document.getElementById("signup-message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    msg.className = "message";
    btn.disabled = true;
    btn.textContent = "Creating account...";

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    const { data, error } = await supabaseClient
      .from("users")
      .insert([{ name, email, password }])
      .select()
      .single();

    if (error) {
      console.error(error);
      msg.textContent = "Error: " + error.message;
      msg.classList.add("error");
    } else {
      msg.textContent = "Signup successful! Redirecting to login...";
      msg.classList.add("success");
      setTimeout(() => (window.location.href = "login.html"), 1200);
    }

    btn.disabled = false;
    btn.textContent = "Sign up";
  });
}

// ===== Login page logic =====
function setupLogin() {
  const form = document.getElementById("login-form");
  if (!form) return; // not on login page

  const btn = document.getElementById("login-btn");
  const msg = document.getElementById("login-message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    msg.className = "message";
    btn.disabled = true;
    btn.textContent = "Checking...";

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    const { data, error } = await supabaseClient
      .from("users")
      .select("*")
      .eq("email", email)
      .eq("password", password)
      .maybeSingle();

    if (error) {
      console.error(error);
      msg.textContent = "Error: " + error.message;
      msg.classList.add("error");
    } else if (!data) {
      msg.textContent = "Invalid email or password.";
      msg.classList.add("error");
    } else {
      msg.textContent = "Login successful! Redirecting...";
      msg.classList.add("success");

      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          id: data.id,
          name: data.name,
          email: data.email,
        })
      );

      setTimeout(() => (window.location.href = "dashboard.html"), 1200);
    }

    btn.disabled = false;
    btn.textContent = "Log in";
  });
}

// ===== Dashboard page logic =====
function setupDashboard() {
  const nameEl = document.getElementById("user-name");
  const emailEl = document.getElementById("user-email");
  const avatarEl = document.getElementById("user-avatar");
  const logoutBtn = document.getElementById("logout-btn");

  if (!nameEl || !emailEl || !avatarEl || !logoutBtn) return; // not dashboard

  const userJson = localStorage.getItem("currentUser");
  if (!userJson) {
    window.location.href = "login.html";
    return;
  }

  const user = JSON.parse(userJson);
  nameEl.textContent = user.name || "User";
  emailEl.textContent = user.email || "";
  avatarEl.textContent = (user.name || user.email || "U")
    .charAt(0)
    .toUpperCase();

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  });
}
