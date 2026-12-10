// ShopNest - JavaScript

// ---------- Variables ----------
var products = [];          // will be filled from products.json
var cart = [];              // items in the cart
var currentCategory = "All";
var searchText = "";

// ---------- Getting HTML elements ----------
var productList = document.getElementById("product-list");
var searchInput = document.getElementById("search-input");
var filterButtons = document.querySelectorAll(".filter-btn");
var message = document.getElementById("message");
var cartItemsDiv = document.getElementById("cart-items");
var cartCount = document.getElementById("cart-count");
var cartTotal = document.getElementById("cart-total");
var clearCartBtn = document.getElementById("clear-cart-btn");


// ---------- Fetch products using async/await ----------
async function loadProducts() {
  try {
    var response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("Could not load products");
    }

    products = await response.json();
    showProducts();
  } catch (error) {
    console.log("Error:", error);
    message.textContent = "Sorry, products could not be loaded.";
  }
}


// ---------- Show products on the page ----------
function showProducts() {
  // Filter by category and search text together
  var filtered = products.filter(function (product) {
    var matchesCategory = currentCategory === "All" || product.category === currentCategory;
    var matchesSearch = product.name.toLowerCase().includes(searchText.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // clear old products
  productList.innerHTML = "";

  // no result message
  if (filtered.length === 0) {
    message.textContent = "No products found";
    return;
  }
  message.textContent = "";

  // create a card for every product
  filtered.forEach(function (product) {
    var card = document.createElement("div");
    card.className = "product-card";

    var img = document.createElement("img");
    img.src = product.imageUrl;
    img.alt = product.name;

    var name = document.createElement("h3");
    name.textContent = product.name;

    var category = document.createElement("p");
    category.className = "category";
    category.textContent = product.category;

    var rating = document.createElement("p");
    rating.className = "rating";
    rating.textContent = "⭐ " + product.rating;

    var price = document.createElement("p");
    price.className = "price";
    price.textContent = "₹" + product.price;

    var oldPrice = document.createElement("span");
    oldPrice.className = "old-price";
    oldPrice.textContent = "₹" + product.originalPrice;
    price.appendChild(oldPrice);

    var button = document.createElement("button");
    button.className = "add-btn";
    button.textContent = "Add to Cart";
    button.addEventListener("click", function () {
      addToCart(product.id);
    });

    card.appendChild(img);
    card.appendChild(name);
    card.appendChild(category);
    card.appendChild(rating);
    card.appendChild(price);
    card.appendChild(button);

    productList.appendChild(card);
  });
}


// ---------- Cart functions ----------
function addToCart(id) {
  // check if product is already in the cart
  var existingItem = cart.find(function (item) {
    return item.id === id;
  });

  if (existingItem) {
    existingItem.quantity = existingItem.quantity + 1;
  } else {
    var product = products.find(function (p) {
      return p.id === id;
    });
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }

  updateCart();
}

function increaseQuantity(id) {
  var item = cart.find(function (i) {
    return i.id === id;
  });
  item.quantity = item.quantity + 1;
  updateCart();
}

function decreaseQuantity(id) {
  var item = cart.find(function (i) {
    return i.id === id;
  });
  item.quantity = item.quantity - 1;

  // if quantity becomes 0, remove the item
  if (item.quantity === 0) {
    removeFromCart(id);
    return;
  }
  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter(function (item) {
    return item.id !== id;
  });
  updateCart();
}

function clearCart() {
  cart = [];
  updateCart();
}


// ---------- Show the cart ----------
function showCart() {
  cartItemsDiv.innerHTML = "";

  if (cart.length === 0) {
    var empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your cart is empty";
    cartItemsDiv.appendChild(empty);
    return;
  }

  cart.forEach(function (item) {
    var div = document.createElement("div");
    div.className = "cart-item";

    var name = document.createElement("p");
    name.textContent = item.name + " - ₹" + item.price;

    var minus = document.createElement("button");
    minus.textContent = "-";
    minus.addEventListener("click", function () {
      decreaseQuantity(item.id);
    });

    var qty = document.createElement("span");
    qty.textContent = item.quantity;

    var plus = document.createElement("button");
    plus.textContent = "+";
    plus.addEventListener("click", function () {
      increaseQuantity(item.id);
    });

    var remove = document.createElement("button");
    remove.className = "remove-btn";
    remove.textContent = "Remove";
    remove.addEventListener("click", function () {
      removeFromCart(item.id);
    });

    div.appendChild(name);
    div.appendChild(minus);
    div.appendChild(qty);
    div.appendChild(plus);
    div.appendChild(remove);

    cartItemsDiv.appendChild(div);
  });
}

// total price of all items
function calculateTotal() {
  var total = 0;
  cart.forEach(function (item) {
    total = total + item.price * item.quantity;
  });
  return total;
}

// total number of items (counting quantity)
function calculateCount() {
  var count = 0;
  cart.forEach(function (item) {
    count = count + item.quantity;
  });
  return count;
}

// runs every time the cart changes
function updateCart() {
  showCart();
  cartTotal.textContent = calculateTotal();
  cartCount.textContent = calculateCount();
  saveCart();
}


// ---------- localStorage ----------
function saveCart() {
  localStorage.setItem("shopnestCart", JSON.stringify(cart));
}

function loadCart() {
  var savedCart = localStorage.getItem("shopnestCart");
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
  updateCart();
}


// ---------- Event listeners ----------

// live search
searchInput.addEventListener("input", function () {
  searchText = searchInput.value;
  showProducts();
});

// category buttons
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentCategory = button.dataset.category;

    // change the active button
    filterButtons.forEach(function (btn) {
      btn.classList.remove("active");
    });
    button.classList.add("active");

    showProducts();
  });
});

clearCartBtn.addEventListener("click", clearCart);


// ---------- Start the app ----------
loadCart();
loadProducts();
