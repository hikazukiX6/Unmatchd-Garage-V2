<script>
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm"); 

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const found = users.find(u => u.email === email && u.password === password);

    if (!found) {
      alert("Invalid login bro 😭");
      return;
    }
    localStorage.setItem("currentUser", JSON.stringify(found));
    alert("Login success ✅");
    window.location.href = "user-dashboard.html";
  });
});
</script>
