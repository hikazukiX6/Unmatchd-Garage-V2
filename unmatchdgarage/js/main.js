document.addEventListener("DOMContentLoaded", () => {

  //current user
  function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
  }
//login/logout switch + dashboard visibility
const authBtn = document.getElementById("authBtn");
const dashboardBtn = document.getElementById("dashboardBtn");
const currentUser = getCurrentUser();
const adminBtn = document.getElementById("adminBtn");
const user = getCurrentUser();

if (adminBtn) {
  if (user && user.role === "admin") adminBtn.style.display = "inline-block";
  else adminBtn.style.display = "none";
}

if (authBtn) {
  if (currentUser) {
    //show dashboard buttoin
    if (dashboardBtn) dashboardBtn.style.display = "inline-block";

    authBtn.textContent = "Logout";
    authBtn.href = "#";

    authBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      alert("Logged out 👋");
      window.location.href = "../Core user pages/login.html";
    });

  } else {
    //hide dashboard button
    if (dashboardBtn) dashboardBtn.style.display = "none";
    authBtn.textContent = "Login";
    authBtn.href = "../Core user pages/login.html";
  }
}
  function requireLogin() {
    alert("Bro you need to login first 😭");
    window.location.href = "../Core user pages/login.html";
  }
  //navbar cart count thing
const navCartCount = document.getElementById("navCartCount");

function updateNavCart() {
  const user = getCurrentUser();
  if (!navCartCount) return;

  if (!user) {
    navCartCount.style.display = "none";
    return;
  }

  const cartKey = `cart_${user.email}`;
  const cart = JSON.parse(localStorage.getItem(cartKey) || "[]");
  const total = cart.reduce((sum, item) => sum + (item.qty || 1), 0);

  navCartCount.textContent = total;
}
updateNavCart();

  /*SLIDER (Home)*/
  const track = document.getElementById("sliderTrack");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dots = document.querySelectorAll(".dot");

  if (track && prevBtn && nextBtn) {
    let index = 0;
    const total = dots.length;
    function updateSlider() {
      const width = track.clientWidth;
      track.scrollTo({ left: width * index, behavior: "smooth" });

      dots.forEach(d => d.classList.remove("active"));
      if (dots[index]) dots[index].classList.add("active");
    }
    nextBtn.addEventListener("click", () => {
      index = (index + 1) % total;
      updateSlider();
    });
    prevBtn.addEventListener("click", () => {
      index = (index - 1 + total) % total;
      updateSlider();
    });
    dots.forEach(dot => {
      dot.addEventListener("click", () => {
        index = Number(dot.dataset.index);
        updateSlider();
      });
    });

    window.addEventListener("resize", updateSlider);
  }
  /*CARS & SERVICES PAGE*/
  const grid = document.getElementById("productGrid");
  const chips = document.querySelectorAll(".chip");
  const searchInput = document.getElementById("searchInput");
  const cartCount = document.getElementById("cartCount");
  if (grid) {
    const items = JSON.parse(localStorage.getItem("products") || "[]");
    let activeCategory = "all";
    //userspecific cart
    function getCartKey() {
      const user = getCurrentUser();
      return user ? `cart_${user.email}` : "cart_guest";
    }
    function getCart() {
      return JSON.parse(localStorage.getItem(getCartKey()) || "[]");
    }

    function setCart(cart) {
      localStorage.setItem(getCartKey(), JSON.stringify(cart));
      if (cartCount) cartCount.textContent = cart.reduce((sum, x) => sum + (x.qty || 1), 0);
    }
    function render(list) {
      grid.innerHTML = "";
      if (list.length === 0) {
        grid.innerHTML = `<div class="card"><p>No results found.</p></div>`;
        return;
      }
      list.forEach(item => {
        const priceText = item.price > 0 ? `RM ${item.price}` : "Showcase";
        const btnText = item.price > 0 ? "Add to Cart" : "Save";

        const el = document.createElement("div");
        el.className = "card2";
        el.innerHTML = `
          <img src="${item.img}" alt="${item.name}">
          <div class="content">
            <span class="badge">${item.category}</span>
            <h3>${item.name}</h3>
            <p>${item.desc}</p>
            <div class="row">
              <span class="price">${priceText}</span>
              <div class="actions">
                <a class="btn2" href="${item.link}">View</a>
                <button class="btn2 primary" data-id="${item.id}">${btnText}</button>
              </div>
            </div>
          </div>
        `;
        grid.appendChild(el);
      });
      grid.querySelectorAll("button[data-id]").forEach(btn => {
        btn.addEventListener("click", () => {
          //login gate
          const user = getCurrentUser();
          if (!user) {
            requireLogin();
            return;
          }
          const id = btn.dataset.id;
          const item = items.find(x => x.id === id);
          const cart = getCart();

          if (item.price <= 0) {
            alert("Saved to favorites (demo).");
            return;
          }
          const existing = cart.find(x => x.id === id);
          if (existing) existing.qty += 1;
          else cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });

          setCart(cart);
          alert("Added to cart ✅");
        });
      });
    }
    function applyFilters() {
      const q = (searchInput?.value || "").toLowerCase();

      const filtered = items.filter(item => {
        const matchesCategory = activeCategory === "all" || item.category === activeCategory;
        const matchesSearch = item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
      });
      render(filtered);
    }
    chips.forEach(chip => {
      chip.addEventListener("click", () => {
        chips.forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        activeCategory = chip.dataset.category;
        applyFilters();
      });
    });
    searchInput?.addEventListener("input", applyFilters);
    setCart(getCart());
    render(items);
  }
});
