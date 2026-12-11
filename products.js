// FRIENDS COLLECTION — Step 4: Cart + LocalStorage, retaining Step 3 filters

const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");
const categoryFilters = document.getElementById("categoryFilters");
const productSearch = document.getElementById("productSearch");
const minPriceInput = document.getElementById("minPrice");
const maxPriceInput = document.getElementById("maxPrice");
const sortProducts = document.getElementById("sortProducts");
const clearFiltersButton = document.getElementById("clearFilters");

const quickView = document.getElementById("quickView");
const modalClose = document.getElementById("modalClose");
const quickViewImage = document.getElementById("quickViewImage");
const quickViewCategory = document.getElementById("quickViewCategory");
const quickViewName = document.getElementById("quickViewName");
const quickViewPrice = document.getElementById("quickViewPrice");
const quickViewDescription = document.getElementById("quickViewDescription");
const quickViewSizes = document.getElementById("quickViewSizes");
const quickViewColors = document.getElementById("quickViewColors");
const modalAddToBag = document.getElementById("modalAddToBag");
const modalNote = document.getElementById("modalNote");

const cartOpen = document.getElementById("cartOpen");
const cartBackdrop = document.getElementById("cartBackdrop");
const cartClose = document.getElementById("cartClose");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartContinue = document.getElementById("cartContinue");
const checkoutOpen = document.getElementById("checkoutOpen");
const checkoutBackdrop = document.getElementById("checkoutBackdrop");
const checkoutClose = document.getElementById("checkoutClose");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutOrderItems = document.getElementById("checkoutOrderItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutError = document.getElementById("checkoutError");

const wishlistOpen = document.getElementById("wishlistOpen");
const wishlistCount = document.getElementById("wishlistCount");
const wishlistBackdrop = document.getElementById("wishlistBackdrop");
const wishlistClose = document.getElementById("wishlistClose");
const wishlistItems = document.getElementById("wishlistItems");
const wishlistContinue = document.getElementById("wishlistContinue");
const modalWishlistToggle = document.getElementById("modalWishlistToggle");

let allProducts = [];
let selectedProduct = null;
let selectedSize = "";
let activeCategory = "All";
let cart = loadCart();
let wishlist = loadWishlist();

function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(amount);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("friendsCollectionCart") || "[]");
    return Array.isArray(saved) ? saved.filter(item =>
      item && Number.isFinite(Number(item.productId)) &&
      typeof item.size === "string" && Number(item.quantity) > 0
    ) : [];
  } catch (error) {
    console.warn("Saved cart could not be read; starting with an empty cart.", error);
    return [];
  }
}

function saveCart() {
  localStorage.setItem("friendsCollectionCart", JSON.stringify(cart));
}

function loadWishlist() {
  try {
    const saved = JSON.parse(localStorage.getItem("friendsCollectionWishlist") || "[]");
    return Array.isArray(saved)
      ? [...new Set(saved.map(Number).filter(Number.isFinite))]
      : [];
  } catch (error) {
    console.warn("Saved wishlist could not be read; starting with an empty wishlist.", error);
    return [];
  }
}

function saveWishlist() {
  localStorage.setItem("friendsCollectionWishlist", JSON.stringify(wishlist));
}

function isWishlisted(productId) {
  return wishlist.includes(Number(productId));
}

function updateWishlistCount() {
  wishlistCount.textContent = String(wishlist.length);
  wishlistOpen.setAttribute("aria-label", `Open wishlist, ${wishlist.length} saved products`);
}

function toggleWishlist(productId) {
  const id = Number(productId);
  if (isWishlisted(id)) wishlist = wishlist.filter(savedId => savedId !== id);
  else wishlist.push(id);

  saveWishlist();
  updateWishlistCount();
  renderWishlist();

  // Keep every visible product's heart state in sync.
  document.querySelectorAll("[data-wishlist-id]").forEach(button => {
    const saved = isWishlisted(Number(button.dataset.wishlistId));
    button.classList.toggle("is-saved", saved);
    button.setAttribute("aria-pressed", String(saved));
    button.textContent = saved ? "♥ Saved" : "♡ Save";
  });

  if (selectedProduct && selectedProduct.id === id) {
    updateModalWishlistButton();
  }
}

function updateModalWishlistButton() {
  if (!selectedProduct) return;
  const saved = isWishlisted(selectedProduct.id);
  modalWishlistToggle.textContent = saved ? "♥ Saved to wishlist" : "♡ Save to wishlist";
  modalWishlistToggle.setAttribute("aria-pressed", String(saved));
}

function openWishlist() {
  renderWishlist();
  wishlistBackdrop.classList.add("visible");
  wishlistBackdrop.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  wishlistClose.focus();
}

function closeWishlist() {
  wishlistBackdrop.classList.remove("visible");
  wishlistBackdrop.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function renderWishlist() {
  wishlistItems.replaceChildren();

  const savedProducts = wishlist
    .map(id => getProduct(id))
    .filter(Boolean);

  if (savedProducts.length === 0) {
    const empty = document.createElement("div");
    empty.className = "cart-empty-state";
    const title = document.createElement("h3");
    title.textContent = "Nothing saved yet";
    const message = document.createElement("p");
    message.textContent = "Tap the heart on a product to keep it here for later.";
    empty.append(title, message);
    wishlistItems.appendChild(empty);
    updateWishlistCount();
    return;
  }

  savedProducts.forEach(product => {
    const row = document.createElement("article");
    row.className = "wishlist-item";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;

    const details = document.createElement("div");
    details.className = "wishlist-item-details";
    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = product.category.toUpperCase();
    const name = document.createElement("h3");
    name.textContent = product.name;
    const price = document.createElement("p");
    price.className = "cart-item-price";
    price.textContent = formatPrice(product.price);

    const actions = document.createElement("div");
    actions.className = "wishlist-item-actions";

    const chooseSize = document.createElement("button");
    chooseSize.type = "button";
    chooseSize.className = "product-view-button";
    chooseSize.textContent = "Choose size";
    chooseSize.addEventListener("click", () => {
      closeWishlist();
      openQuickView(product.id);
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-remove";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => toggleWishlist(product.id));

    actions.append(chooseSize, remove);
    details.append(category, name, price, actions);
    row.append(image, details);
    wishlistItems.appendChild(row);
  });

  updateWishlistCount();
}

function getProduct(productId) {
  return allProducts.find(product => product.id === Number(productId));
}

function cartQuantity() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function updateCartCount() {
  cartCount.textContent = String(cartQuantity());
  cartOpen.setAttribute("aria-label", `Open shopping cart, ${cartQuantity()} items`);
}

function addToCart(product, size) {
  const existingItem = cart.find(item =>
    item.productId === product.id && item.size === size
  );

  if (existingItem) existingItem.quantity += 1;
  else cart.push({ productId: product.id, size, quantity: 1 });

  saveCart();
  renderCart();
  openCart();
}

function changeQuantity(productId, size, change) {
  const item = cart.find(entry => entry.productId === productId && entry.size === size);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) removeCartItem(productId, size);
  else {
    saveCart();
    renderCart();
  }
}

function removeCartItem(productId, size) {
  cart = cart.filter(item => !(item.productId === productId && item.size === size));
  saveCart();
  renderCart();
}

function renderCart() {
  cartItems.replaceChildren();
  let subtotal = 0;

  if (cart.length === 0) {
    const empty = document.createElement("div");
    empty.className = "cart-empty-state";
    const title = document.createElement("h3");
    title.textContent = "Your bag is empty";
    const message = document.createElement("p");
    message.textContent = "Explore the collection and add something you love.";
    const shop = document.createElement("button");
    shop.type = "button";
    shop.className = "product-view-button";
    shop.textContent = "Explore collection";
    shop.addEventListener("click", closeCart);
    empty.append(title, message, shop);
    cartItems.appendChild(empty);
  }

  cart.forEach(item => {
    const product = getProduct(item.productId);
    if (!product) return;
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;

    const row = document.createElement("article");
    row.className = "cart-item";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;

    const details = document.createElement("div");
    details.className = "cart-item-details";
    const name = document.createElement("h3");
    name.textContent = product.name;
    const size = document.createElement("p");
    size.className = "cart-item-size";
    size.textContent = `Size: ${item.size}`;
    const price = document.createElement("p");
    price.className = "cart-item-price";
    price.textContent = formatPrice(product.price);
    const controls = document.createElement("div");
    controls.className = "quantity-controls";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    minus.addEventListener("click", () => changeQuantity(product.id, item.size, -1));

    const quantity = document.createElement("span");
    quantity.textContent = String(item.quantity);

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Increase ${product.name} quantity`);
    plus.addEventListener("click", () => changeQuantity(product.id, item.size, 1));

    controls.append(minus, quantity, plus);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-remove";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeCartItem(product.id, item.size));

    details.append(name, size, price, controls, remove);
    const line = document.createElement("strong");
    line.className = "cart-line-total";
    line.textContent = formatPrice(lineTotal);
    row.append(image, details, line);
    cartItems.appendChild(row);
  });

  cartSubtotal.textContent = formatPrice(subtotal);
  updateCartCount();
}

function openCart() {
  cartBackdrop.classList.add("visible");
  cartBackdrop.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  cartClose.focus();
}

function closeCart() {
  cartBackdrop.classList.remove("visible");
  cartBackdrop.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function renderCheckoutSummary() {
  checkoutOrderItems.replaceChildren();
  let subtotal = 0;

  cart.forEach(item => {
    const product = getProduct(item.productId);
    if (!product) return;
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;

    const line = document.createElement("div");
    line.className = "checkout-order-line";
    const label = document.createElement("span");
    label.textContent = `${product.name} · Size ${item.size} × ${item.quantity}`;
    const amount = document.createElement("strong");
    amount.textContent = formatPrice(lineTotal);
    line.append(label, amount);
    checkoutOrderItems.appendChild(line);
  });

  checkoutTotal.textContent = formatPrice(subtotal);
  return subtotal;
}

function openCheckout() {
  if (cart.length === 0) {
    checkoutError.textContent = "Your bag is empty. Add a product before checkout.";
    return;
  }
  renderCheckoutSummary();
  checkoutError.textContent = "";
  closeCart();
  checkoutBackdrop.classList.add("visible");
  checkoutBackdrop.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  document.getElementById("customerName").focus();
}

function closeCheckout() {
  checkoutBackdrop.classList.remove("visible");
  checkoutBackdrop.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function buildWhatsAppOrderMessage(formValues) {
  const subtotal = cart.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const productLines = cart.map(item => {
    const product = getProduct(item.productId);
    if (!product) return null;
    return `• ${product.name} | Size: ${item.size} | Qty: ${item.quantity} | ${formatPrice(product.price * item.quantity)}`;
  }).filter(Boolean);

  return [
    "Hello FRIENDS COLLECTION!",
    "",
    "I would like to place an order:",
    ...productLines,
    "",
    `Order Subtotal: ${formatPrice(subtotal)}`,
    "",
    "Customer Details:",
    `Name: ${formValues.name}`,
    `Mobile: ${formValues.phone}`,
    `Delivery Address: ${formValues.address}`,
    `City / Pincode: ${formValues.city || "Not provided"}`,
    `Order Note: ${formValues.note || "None"}`,
    "",
    "Please confirm product availability, delivery charges and final amount."
  ].join("\n");
}

function submitWhatsAppOrder(event) {
  event.preventDefault();
  checkoutError.textContent = "";

  if (cart.length === 0) {
    checkoutError.textContent = "Your bag is empty. Please add products first.";
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const city = document.getElementById("customerCity").value.trim();
  const note = document.getElementById("customerNote").value.trim();

  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    checkoutError.textContent = "Please enter a valid mobile number (10 to 13 digits).";
    return;
  }

  if (!name || !address) {
    checkoutError.textContent = "Please fill in your name and delivery address.";
    return;
  }

  const shopNumber = String(STORE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  if (!shopNumber || shopNumber.endsWith("XXXXXXXXXX") || shopNumber.length < 10) {
    checkoutError.textContent = "Shop WhatsApp number is not configured yet. Add it in js/config.js first.";
    return;
  }

  const message = buildWhatsAppOrderMessage({ name, phone, address, city, note });
  const whatsappUrl = `https://wa.me/${shopNumber}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image";
  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.name;
  image.loading = "lazy";
  imageWrap.appendChild(image);

  if (product.badge) {
    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = product.badge;
    imageWrap.appendChild(badge);
  }

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.category.toUpperCase();
  const name = document.createElement("h3");
  name.textContent = product.name;

  const priceRow = document.createElement("div");
  priceRow.className = "product-price-row";
  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);
  const oldPrice = document.createElement("span");
  oldPrice.className = "product-old-price";
  oldPrice.textContent = formatPrice(product.oldPrice);
  priceRow.append(price, oldPrice);

  const actions = document.createElement("div");
  actions.className = "product-actions";
  const viewButton = document.createElement("button");
  viewButton.type = "button";
  viewButton.className = "product-view-button";
  viewButton.textContent = "Quick view";
  viewButton.addEventListener("click", () => openQuickView(product.id));

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "product-add-button";
  addButton.textContent = "Add to bag +";
  addButton.addEventListener("click", () => {
    openQuickView(product.id);
    modalNote.textContent = "Select a size to add this item to your bag.";
  });

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = `wishlist-card-button${isWishlisted(product.id) ? " is-saved" : ""}`;
  saveButton.dataset.wishlistId = String(product.id);
  saveButton.setAttribute("aria-pressed", String(isWishlisted(product.id)));
  saveButton.setAttribute("aria-label", isWishlisted(product.id) ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`);
  saveButton.textContent = isWishlisted(product.id) ? "♥ Saved" : "♡ Save";
  saveButton.addEventListener("click", () => toggleWishlist(product.id));

  actions.append(viewButton, addButton);
  actions.appendChild(saveButton);
  card.append(imageWrap, category, name, priceRow, actions);
  return card;
}

function getFilteredProducts() {
  const searchTerm = productSearch.value.trim().toLowerCase();
  const minValue = minPriceInput.value.trim();
  const maxValue = maxPriceInput.value.trim();
  const minPrice = minValue === "" ? null : Number(minValue);
  const maxPrice = maxValue === "" ? null : Number(maxValue);

  let result = allProducts.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const searchableText = `${product.name} ${product.category} ${product.description}`.toLowerCase();
    const matchesSearch = searchableText.includes(searchTerm);
    const matchesMin = minPrice === null || product.price >= minPrice;
    const matchesMax = maxPrice === null || product.price <= maxPrice;
    return matchesCategory && matchesSearch && matchesMin && matchesMax;
  });

  switch (sortProducts.value) {
    case "low-high": result.sort((a, b) => a.price - b.price); break;
    case "high-low": result.sort((a, b) => b.price - a.price); break;
    case "name": result.sort((a, b) => a.name.localeCompare(b.name)); break;
  }
  return result;
}

function renderProducts() {
  const visibleProducts = getFilteredProducts();
  productGrid.replaceChildren();
  productCount.textContent = `SHOWING ${visibleProducts.length} OF ${allProducts.length} PRODUCTS`;

  if (visibleProducts.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    const title = document.createElement("h3");
    title.textContent = "No products found";
    const message = document.createElement("p");
    message.textContent = "Try another search or adjust your filters.";
    const resetButton = document.createElement("button");
    resetButton.type = "button";
    resetButton.className = "product-view-button";
    resetButton.textContent = "Clear all filters";
    resetButton.addEventListener("click", clearAllFilters);
    emptyState.append(title, message, resetButton);
    productGrid.appendChild(emptyState);
    return;
  }
  visibleProducts.forEach(product => productGrid.appendChild(createProductCard(product)));
}

function openQuickView(productId) {
  selectedProduct = getProduct(productId);
  if (!selectedProduct) return;
  selectedSize = "";
  quickViewImage.src = selectedProduct.image;
  quickViewImage.alt = selectedProduct.name;
  quickViewCategory.textContent = selectedProduct.category.toUpperCase();
  quickViewName.textContent = selectedProduct.name;
  quickViewPrice.textContent = formatPrice(selectedProduct.price);
  quickViewDescription.textContent = selectedProduct.description;
  quickViewColors.textContent = selectedProduct.colors.join(" / ");
  modalNote.textContent = "Choose your size, then add this item to your bag.";
  updateModalWishlistButton();
  quickViewSizes.replaceChildren();

  selectedProduct.sizes.forEach(size => {
    const sizeButton = document.createElement("button");
    sizeButton.type = "button";
    sizeButton.className = "size-option";
    sizeButton.textContent = size;
    sizeButton.addEventListener("click", () => {
      selectedSize = size;
      quickViewSizes.querySelectorAll(".size-option").forEach(button => {
        button.classList.toggle("selected", button.textContent === size);
      });
      modalNote.textContent = `Selected size: ${size}`;
    });
    quickViewSizes.appendChild(sizeButton);
  });

  quickView.classList.add("visible");
  quickView.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  modalClose.focus();
}

function closeQuickView() {
  quickView.classList.remove("visible");
  quickView.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  selectedProduct = null;
}

function clearAllFilters() {
  productSearch.value = "";
  minPriceInput.value = "";
  maxPriceInput.value = "";
  sortProducts.value = "default";
  activeCategory = "All";
  categoryFilters.querySelectorAll(".filter-chip").forEach(chip => {
    chip.classList.toggle("active", chip.dataset.category === "All");
  });
  renderProducts();
}

categoryFilters.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  categoryFilters.querySelectorAll(".filter-chip").forEach(chip => {
    chip.classList.toggle("active", chip === button);
  });
  renderProducts();
});

productSearch.addEventListener("input", renderProducts);
minPriceInput.addEventListener("input", renderProducts);
maxPriceInput.addEventListener("input", renderProducts);
sortProducts.addEventListener("change", renderProducts);
clearFiltersButton.addEventListener("click", clearAllFilters);

modalClose.addEventListener("click", closeQuickView);
quickView.addEventListener("click", event => {
  if (event.target === quickView) closeQuickView();
});
modalWishlistToggle.addEventListener("click", () => {
  if (selectedProduct) toggleWishlist(selectedProduct.id);
});

modalAddToBag.addEventListener("click", () => {
  if (!selectedProduct) return;
  if (!selectedSize) {
    modalNote.textContent = "Please select a size before adding this item.";
    quickViewSizes.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const productToAdd = selectedProduct;
  const sizeToAdd = selectedSize;
  closeQuickView();
  addToCart(productToAdd, sizeToAdd);
});

cartOpen.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartContinue.addEventListener("click", closeCart);
checkoutOpen.addEventListener("click", openCheckout);
checkoutClose.addEventListener("click", closeCheckout);
checkoutForm.addEventListener("submit", submitWhatsAppOrder);
checkoutBackdrop.addEventListener("click", event => {
  if (event.target === checkoutBackdrop) closeCheckout();
});
wishlistOpen.addEventListener("click", openWishlist);
wishlistClose.addEventListener("click", closeWishlist);
wishlistContinue.addEventListener("click", closeWishlist);
wishlistBackdrop.addEventListener("click", event => {
  if (event.target === wishlistBackdrop) closeWishlist();
});
cartBackdrop.addEventListener("click", event => {
  if (event.target === cartBackdrop) closeCart();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (quickView.classList.contains("visible")) closeQuickView();
    if (cartBackdrop.classList.contains("visible")) closeCart();
    if (wishlistBackdrop.classList.contains("visible")) closeWishlist();
    if (checkoutBackdrop.classList.contains("visible")) closeCheckout();
  }
});

async function loadProducts() {
  try {
    const response = await fetch("data/products.json");
    if (!response.ok) throw new Error(`Could not load products: ${response.status}`);
    allProducts = await response.json();
    cart = cart.filter(item => getProduct(item.productId));
    wishlist = wishlist.filter(id => getProduct(id));
    saveCart();
    saveWishlist();
    renderProducts();
    renderCart();
    renderWishlist();
  } catch (error) {
    console.error(error);
    productCount.textContent = "COLLECTION UNAVAILABLE";
    productGrid.textContent = "Products could not load. Run this project using VS Code Live Server.";
    renderCart();
  }
}

renderCart();
updateWishlistCount();
loadProducts();
