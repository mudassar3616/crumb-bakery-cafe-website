// Crumb Bakery Cafe — practice project
// Menu data, category filter, cart (add / quantity / remove / totals),
// checkout form validation and order confirmation.

var MENU = [
  { id: 1, name: "Sourdough Loaf", category: "breads", desc: "Slow-fermented sourdough with a crisp crust.", price: 450 },
  { id: 2, name: "Whole Wheat Bread", category: "breads", desc: "Soft whole wheat loaf, baked fresh daily.", price: 350 },
  { id: 3, name: "Garlic Butter Loaf", category: "breads", desc: "Warm loaf brushed with garlic butter.", price: 550 },
  { id: 4, name: "Multigrain Bread", category: "breads", desc: "Hearty loaf with seeds and grains.", price: 500 },
  { id: 5, name: "Chocolate Fudge Cake", category: "cakes", desc: "Rich chocolate sponge with fudge frosting.", price: 1800 },
  { id: 6, name: "Vanilla Sponge Cake", category: "cakes", desc: "Light vanilla sponge with cream layers.", price: 1500 },
  { id: 7, name: "Red Velvet Cake", category: "cakes", desc: "Classic red velvet with cream cheese frosting.", price: 2200 },
  { id: 8, name: "Lemon Drizzle Cake", category: "cakes", desc: "Zesty lemon cake with a sweet drizzle.", price: 1600 },
  { id: 9, name: "Butter Croissant", category: "pastries", desc: "Flaky, buttery croissant baked fresh.", price: 300 },
  { id: 10, name: "Chocolate Danish", category: "pastries", desc: "Puff pastry filled with chocolate.", price: 350 },
  { id: 11, name: "Cinnamon Roll", category: "pastries", desc: "Soft roll swirled with cinnamon and glaze.", price: 400 },
  { id: 12, name: "Chicken Puff", category: "pastries", desc: "Golden puff pastry with spiced chicken filling.", price: 280 },
  { id: 13, name: "Cappuccino", category: "drinks", desc: "Espresso with steamed milk and foam.", price: 450 },
  { id: 14, name: "Cafe Latte", category: "drinks", desc: "Smooth latte with a light milk foam.", price: 500 },
  { id: 15, name: "Hot Chocolate", category: "drinks", desc: "Rich hot chocolate topped with cream.", price: 550 },
  { id: 16, name: "Fresh Orange Juice", category: "drinks", desc: "Freshly squeezed orange juice, no added sugar.", price: 350 }
];

var CATEGORY_LABELS = {
  breads: "Breads",
  cakes: "Cakes",
  pastries: "Pastries",
  drinks: "Drinks"
};

var FREE_DELIVERY_ABOVE = 2000;
var DELIVERY_FEE = 150;

// cart: { id: quantity }
var cart = {};

function formatPrice(pkr) {
  return "Rs " + pkr.toLocaleString("en-PK");
}

function findItem(id) {
  return MENU.find(function (m) { return m.id === id; });
}

// ---- Menu rendering + filter ----
function renderMenu(filter) {
  var grid = document.getElementById("menuGrid");
  grid.innerHTML = "";
  var list = MENU.filter(function (m) {
    return filter === "all" || m.category === filter;
  });
  if (list.length === 0) {
    var empty = document.createElement("p");
    empty.className = "no-results";
    empty.textContent = "No items in this category yet.";
    grid.appendChild(empty);
    return;
  }
  list.forEach(function (m) {
    var card = document.createElement("article");
    card.className = "menu-card";

    var thumb = document.createElement("div");
    thumb.className = "menu-thumb thumb-" + m.category;
    thumb.textContent = CATEGORY_LABELS[m.category];

    var body = document.createElement("div");
    body.className = "menu-body";
    var tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = CATEGORY_LABELS[m.category];
    var title = document.createElement("h3");
    title.textContent = m.name;
    var desc = document.createElement("p");
    desc.textContent = m.desc;
    var foot = document.createElement("div");
    foot.className = "menu-foot";
    var price = document.createElement("span");
    price.className = "price";
    price.textContent = formatPrice(m.price);
    var addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-btn";
    addBtn.textContent = "Add to Cart";
    addBtn.addEventListener("click", function () {
      addToCart(m.id);
    });
    foot.appendChild(price);
    foot.appendChild(addBtn);
    body.appendChild(tag);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(foot);
    card.appendChild(thumb);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

document.querySelectorAll(".filter-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.querySelectorAll(".filter-btn").forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    renderMenu(btn.dataset.filter);
  });
});

renderMenu("all");

// ---- Cart ----
var drawer = document.getElementById("cartDrawer");
var overlay = document.getElementById("cartOverlay");

function openCart() {
  drawer.classList.add("open");
  overlay.classList.add("show");
}
function closeCart() {
  drawer.classList.remove("open");
  overlay.classList.remove("show");
}
document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

function cartItemCount() {
  return Object.keys(cart).reduce(function (sum, id) {
    return sum + cart[id];
  }, 0);
}
function cartSubtotal() {
  return Object.keys(cart).reduce(function (sum, id) {
    var item = findItem(Number(id));
    return sum + item.price * cart[id];
  }, 0);
}
function cartDeliveryFee(subtotal) {
  if (subtotal === 0) return 0;
  return subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
}

function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  renderCart();
}

function renderCart() {
  document.getElementById("cartCount").textContent = cartItemCount();

  var container = document.getElementById("cartItems");
  container.innerHTML = "";
  var ids = Object.keys(cart);
  if (ids.length === 0) {
    var empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Your cart is empty. Add something tasty from the menu!";
    container.appendChild(empty);
  } else {
    ids.forEach(function (id) {
      var item = findItem(Number(id));
      var qty = cart[id];

      var row = document.createElement("div");
      row.className = "cart-item";

      var info = document.createElement("div");
      info.className = "cart-item-info";
      var name = document.createElement("strong");
      name.textContent = item.name;
      var unit = document.createElement("span");
      unit.textContent = formatPrice(item.price) + " each";
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-btn";
      remove.textContent = "Remove";
      remove.addEventListener("click", function () { removeFromCart(item.id); });
      info.appendChild(name);
      info.appendChild(unit);
      info.appendChild(remove);

      var qtyBox = document.createElement("div");
      qtyBox.className = "qty-controls";
      var minus = document.createElement("button");
      minus.type = "button";
      minus.className = "qty-btn";
      minus.textContent = "–";
      minus.setAttribute("aria-label", "Decrease quantity");
      minus.addEventListener("click", function () { changeQty(item.id, -1); });
      var qtyEl = document.createElement("span");
      qtyEl.className = "qty";
      qtyEl.textContent = qty;
      var plus = document.createElement("button");
      plus.type = "button";
      plus.className = "qty-btn";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Increase quantity");
      plus.addEventListener("click", function () { changeQty(item.id, 1); });
      qtyBox.appendChild(minus);
      qtyBox.appendChild(qtyEl);
      qtyBox.appendChild(plus);

      var total = document.createElement("span");
      total.className = "item-total";
      total.textContent = formatPrice(item.price * qty);

      row.appendChild(info);
      row.appendChild(qtyBox);
      row.appendChild(total);
      container.appendChild(row);
    });
  }

  var subtotal = cartSubtotal();
  var delivery = cartDeliveryFee(subtotal);
  document.getElementById("cartSubtotal").textContent = formatPrice(subtotal);
  document.getElementById("cartDelivery").textContent =
    subtotal === 0 ? formatPrice(0) : (delivery === 0 ? "Free" : formatPrice(delivery));
  document.getElementById("cartTotal").textContent = formatPrice(subtotal + delivery);
}

renderCart();

// ---- Checkout form validation ----
var checkoutForm = document.getElementById("checkoutForm");
var orderSuccess = document.getElementById("orderSuccess");

function setError(inputId, errorId, message) {
  var input = document.getElementById(inputId);
  var errorEl = document.getElementById(errorId);
  if (message) {
    input.classList.add("invalid");
    errorEl.textContent = message;
    return false;
  }
  input.classList.remove("invalid");
  errorEl.textContent = "";
  return true;
}

checkoutForm.addEventListener("submit", function (e) {
  e.preventDefault();
  orderSuccess.classList.remove("show");

  if (cartItemCount() === 0) {
    orderSuccess.textContent = "Your cart is empty — please add at least one item before placing an order.";
    orderSuccess.classList.add("show");
    return;
  }

  var name = document.getElementById("custName").value.trim();
  var phone = document.getElementById("custPhone").value.trim();
  var address = document.getElementById("custAddress").value.trim();

  var ok = true;
  ok = setError("custName", "custNameError", name.length < 3 ? "Please enter your full name (at least 3 characters)." : "") && ok;

  var cleanPhone = phone.replace(/[\s-]/g, "");
  var phoneValid = /^(\+92|0)?3\d{9}$/.test(cleanPhone) || /^0\d{10}$/.test(cleanPhone);
  ok = setError("custPhone", "custPhoneError", phoneValid ? "" : "Please enter a valid Pakistani mobile number, e.g. 0300 1234567.") && ok;

  ok = setError("custAddress", "custAddressError", address.length < 10 ? "Please enter your full delivery address (at least 10 characters)." : "") && ok;

  if (!ok) return;

  var subtotal = cartSubtotal();
  var delivery = cartDeliveryFee(subtotal);
  var total = subtotal + delivery;
  var orderNo = "CRB-" + String(Math.floor(1000 + Math.random() * 9000));

  orderSuccess.textContent =
    "Thank you, " + name + "! Your order " + orderNo +
    " has been placed. Total: " + formatPrice(total) +
    " (delivery " + (delivery === 0 ? "free" : formatPrice(delivery)) + "). " +
    "This is a demo — no real order was sent.";
  orderSuccess.classList.add("show");

  cart = {};
  renderCart();
  checkoutForm.reset();
});
