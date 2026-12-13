// ========== HELPERS ==========
const $ = (id) => document.getElementById(id);
const peso = (n) => "₱" + n.toLocaleString();

// ========== MOBILE NAV ==========
const navToggle = $("navToggle");
const navLinks = $("navLinks");

function setNav(open) {
  navLinks.classList.toggle("open", open);
  navToggle.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

navToggle.addEventListener("click", () => {
  setNav(!navLinks.classList.contains("open"));
});

// Close when a link is tapped
navLinks.addEventListener("click", (e) => {
  if (e.target.tagName === "A") setNav(false);
});

// Close when tapping anywhere else
document.addEventListener("click", (e) => {
  if (!e.target.closest(".topbar")) setNav(false);
});

// ========== MENU FILTER AND SEARCH ==========
const items = Array.from(document.querySelectorAll(".item"));
let currentCat = "all";
let searchText = "";

function applyFilters() {
  let shown = 0;
  items.forEach((item) => {
    const catMatch = currentCat === "all" || item.dataset.cat === currentCat;
    const textMatch = item.textContent.toLowerCase().includes(searchText);
    const visible = catMatch && textMatch;
    item.hidden = !visible;
    if (visible) shown++;
  });
  $("noResults").hidden = shown > 0;
}

$("filters").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentCat = btn.dataset.cat;
  applyFilters();
});

$("search").addEventListener("input", (e) => {
  searchText = e.target.value.toLowerCase().trim();
  applyFilters();
});

// ========== ORDER CART ==========
// cart looks like: { "Carbonara": { price: 495, qty: 2 } }
let cart = {};

function cartTotals() {
  let total = 0;
  let count = 0;
  for (const name in cart) {
    total += cart[name].price * cart[name].qty;
    count += cart[name].qty;
  }
  return { total, count };
}

function drawCart() {
  const { total, count } = cartTotals();
  $("count").textContent = "🛒 " + count + (count === 1 ? " item" : " items");
  $("view").textContent = "View Order · " + peso(total);

  const panel = $("panel");
  if (count === 0) {
    panel.innerHTML = '<p class="empty">Your order is empty. Tap "Add +" on a dish.</p>';
    return;
  }

  let html = "<h3>Your Order</h3>";
  for (const name in cart) {
    const line = cart[name];
    html +=
      '<div class="line">' +
      "<div><b>" + name + "</b><br><small>" + peso(line.price) + " each</small></div>" +
      '<div class="qty">' +
      '<button data-minus="' + name + '" aria-label="Remove one">−</button>' +
      "<span>" + line.qty + "</span>" +
      '<button data-plus="' + name + '" aria-label="Add one">+</button>' +
      "</div></div>";
  }
  html += "<h3>Total: " + peso(total) + "</h3>";
  html += '<button class="btn" data-action="place">Place Order (demo)</button>';
  html += '<button class="btn btn-clear" data-action="clear">Clear Order</button>';
  panel.innerHTML = html;
}

// Add buttons on menu cards
$("items").addEventListener("click", (e) => {
  const btn = e.target.closest(".add");
  if (!btn) return;

  const card = btn.closest(".item");
  const name = card.dataset.name;
  const price = Number(card.dataset.price);

  if (!cart[name]) cart[name] = { price: price, qty: 0 };
  cart[name].qty++;
  drawCart();

  btn.textContent = "Added ✓";
  btn.classList.add("done");
  setTimeout(() => {
    btn.textContent = "Add +";
    btn.classList.remove("done");
  }, 800);
});

// Open and close the order panel
$("view").addEventListener("click", () => {
  $("panel").hidden = !$("panel").hidden;
});

// Buttons inside the panel
$("panel").addEventListener("click", (e) => {
  const t = e.target;

  if (t.dataset.plus) {
    cart[t.dataset.plus].qty++;
  } else if (t.dataset.minus) {
    const name = t.dataset.minus;
    cart[name].qty--;
    if (cart[name].qty <= 0) delete cart[name];
  } else if (t.dataset.action === "clear") {
    cart = {};
  } else if (t.dataset.action === "place") {
    cart = {};
    drawCart();
    $("panel").innerHTML =
      '<p class="empty">✅ Thank you! This is a demo, so no real order was sent.</p>';
    $("count").textContent = "🛒 0 items";
    return;
  } else {
    return;
  }
  drawCart();
});

// ========== RESERVATION FORM ==========
// Block past dates
$("rdate").min = new Date().toISOString().split("T")[0];

$("reserveForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const nameField = $("rname");
  const dateField = $("rdate");
  const msg = $("msg");

  nameField.classList.remove("error");
  dateField.classList.remove("error");
  msg.className = "msg";

  const name = nameField.value.trim();
  const date = dateField.value;

  if (!name || !date) {
    if (!name) nameField.classList.add("error");
    if (!date) dateField.classList.add("error");
    msg.classList.add("bad");
    msg.textContent = "Please add your name and a date.";
    return;
  }

  msg.classList.add("ok");
  msg.textContent =
    "Thanks, " + name + "! Table for " + $("rguests").value +
    " on " + date + " at " + $("rtime").value + " (demo only, nothing was sent).";
  $("reserveForm").reset();
});

// ========== BACK TO TOP BUTTON ==========
const toTop = $("toTop");

window.addEventListener("scroll", () => {
  toTop.hidden = window.scrollY < 500;
});

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ========== START ==========
drawCart();
applyFilters();

// ========== CUSTOM SMOOTH SCROLL ==========
function smoothScrollTo(targetY, duration = 700) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  let startTime = null;

  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function step(now) {
    if (!startTime) startTime = now;
    const progress = Math.min((now - startTime) / duration, 1);
    window.scrollTo(0, startY + distance * ease(progress));
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;

  const id = link.getAttribute("href").slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;

  e.preventDefault();
  document.documentElement.style.scrollBehavior = "auto";
  const y = target.getBoundingClientRect().top + window.scrollY - 56;
  smoothScrollTo(y);
  history.replaceState(null, "", "#" + id);
});