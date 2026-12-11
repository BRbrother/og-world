
/* ==========================================
   OG WORLD - MAIN JAVASCRIPT
   Variation-aware cart + website interactions
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "ogworld_cart";
    const WISHLIST_KEY = "ogworld_wishlist";

    let cart = readStorage(CART_KEY, []);
    let wishlist = readStorage(WISHLIST_KEY, []);

    function readStorage(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "null");
            return value ?? fallback;
        } catch {
            return fallback;
        }
    }

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const count = cart.reduce(
            (total, item) => total + Math.max(1, Number(item.quantity) || 1),
            0
        );

        document.querySelectorAll(".cart-count").forEach(element => {
            element.textContent = count;
        });
    }

    function notify(message) {
        let notification = document.getElementById("og-notification");

        if (!notification) {
            notification = document.createElement("div");
            notification.id = "og-notification";

            Object.assign(notification.style, {
                position: "fixed",
                bottom: "25px",
                right: "20px",
                background: "#d6ad55",
                color: "#080808",
                padding: "14px 22px",
                borderRadius: "6px",
                fontWeight: "bold",
                zIndex: "99999",
                boxShadow: "0 5px 20px rgba(0,0,0,.3)"
            });

            document.body.appendChild(notification);
        }

        notification.textContent = message;
        notification.style.display = "block";

        clearTimeout(notification.timer);
        notification.timer = setTimeout(() => {
            notification.style.display = "none";
        }, 2500);
    }

    function getCartIdentity(product) {
        return String(product.id) + "::" +
            String(product.variationName || "default").toLowerCase();
    }

    function addToCart(product) {
        if (!product.id) {
            notify("Product ID is missing.");
            return;
        }

        if (!Number.isFinite(product.price) || product.price <= 0) {
            notify("Product price is not available.");
            return;
        }

        if (product.stock !== null && product.stock !== undefined) {
            if (product.stock <= 0) {
                notify("This variation is out of stock.");
                return;
            }
        }

        const identity = getCartIdentity(product);

        const existing = cart.find(item =>
            getCartIdentity(item) === identity
        );

        if (existing) {
            if (
                product.stock !== null &&
                product.stock !== undefined &&
                existing.quantity >= product.stock
            ) {
                notify("Available stock limit reached.");
                return;
            }

            existing.quantity += 1;
        } else {
            cart.push({
                id: String(product.id),
                name: product.name,
                price: Number(product.price),
                image: product.image || "",
                variationName: product.variationName || "",
                stock: product.stock ?? null,
                quantity: 1
            });
        }

        saveCart();

        const label = product.variationName
            ? product.name + " (" + product.variationName + ")"
            : product.name;

        notify(label + " added to cart!");
    }

    // VARIATION BUTTON SELECTION
    // Expected button class: variation-btn
    // data-variation-name, data-price, data-stock

    document.addEventListener("click", event => {
        const variationButton = event.target.closest(".variation-btn");
        if (!variationButton) return;

        const card = variationButton.closest(".product-card");
        if (!card) return;

        const stock = Number(variationButton.dataset.stock || 0);
        const price = Number(variationButton.dataset.price || 0);
        const variationName = variationButton.dataset.variationName || "";

        card.querySelectorAll(".variation-btn").forEach(button => {
            button.classList.remove("selected");
            button.setAttribute("aria-pressed", "false");
        });

        variationButton.classList.add("selected");
        variationButton.setAttribute("aria-pressed", "true");

        const priceElement = card.querySelector(".price");
        if (priceElement && price > 0) {
            priceElement.textContent = "₹" + price.toLocaleString("en-IN");
        }

        const addButton = card.querySelector(".add-to-cart");
        if (!addButton) return;

        addButton.dataset.variationName = variationName;
        addButton.dataset.price = String(price);
        addButton.dataset.stock = String(stock);

        const unavailable = stock <= 0;

        addButton.disabled = unavailable;
        addButton.textContent = unavailable ? "OUT OF STOCK" : "ADD TO CART";
    });

    // ADD TO CART - EVENT DELEGATION SUPPORTS DYNAMIC PRODUCTS
    document.addEventListener("click", event => {
        const button = event.target.closest(".add-to-cart");
        if (!button) return;

        event.preventDefault();

        const card = button.closest(".product-card");
        if (!card) return;

        if (button.disabled) {
            notify("This variation is out of stock.");
            return;
        }

        const selectedVariation =
            card.querySelector(".variation-btn.selected");

        if (
            card.querySelector(".variation-btn") &&
            !selectedVariation
        ) {
            notify("Please select a variation first.");
            return;
        }

        const name =
            button.dataset.name ||
            card.dataset.name ||
            card.querySelector("h3")?.textContent.trim() ||
            "OG WORLD Product";

        const id =
            button.dataset.id ||
            card.dataset.id;

        const price = Number(button.dataset.price || 0);

        const image =
            button.dataset.image ||
            card.querySelector("img")?.src ||
            "";

        const variationName =
            button.dataset.variationName ||
            selectedVariation?.dataset.variationName ||
            "";

        const stockValue = button.dataset.stock;
        const stock = stockValue === undefined || stockValue === ""
            ? null
            : Number(stockValue);

        addToCart({
            id,
            name,
            price,
            image,
            variationName,
            stock
        });
    });

    // REMOVE CART ITEM BY ID + VARIATION
    window.removeFromCart = function(productId, variationName = "") {
        const identity = String(productId) + "::" +
            String(variationName || "default").toLowerCase();

        cart = cart.filter(item => getCartIdentity(item) !== identity);
        saveCart();

        if (typeof window.renderCart === "function") {
            window.renderCart();
        }
    };

    // LEGACY REMOVE SUPPORT
    window.removeOGCartItem = function(index) {
        if (index < 0 || index >= cart.length) return;
        cart.splice(index, 1);
        saveCart();

        if (typeof window.renderCart === "function") {
            window.renderCart();
        }
    };

    // UPDATE QUANTITY
    window.updateCartQuantity = function(productId, quantity, variationName = "") {
        const identity = String(productId) + "::" +
            String(variationName || "default").toLowerCase();

        const item = cart.find(
            product => getCartIdentity(product) === identity
        );

        if (!item) return;

        const nextQuantity = Math.max(1, Number(quantity) || 1);

        if (item.stock !== null && nextQuantity > item.stock) {
            notify("Available stock limit reached.");
            return;
        }

        item.quantity = nextQuantity;
        saveCart();

        if (typeof window.renderCart === "function") {
            window.renderCart();
        }
    };

    // GET CART
    window.getOGCart = function() {
        return cart;
    };

    // CART TOTAL
    window.getOGCartTotal = function() {
        return cart.reduce(
            (total, item) =>
                total + Number(item.price) * Number(item.quantity),
            0
        );
    };

    // SEARCH
    document.querySelectorAll(".search-input").forEach(input => {
        input.addEventListener("input", () => {
            const searchText = input.value.toLowerCase().trim();

            document.querySelectorAll(".product-card").forEach(card => {
                const name =
                    card.querySelector("h3")?.textContent.toLowerCase() || "";

                const category =
                    card.dataset.category?.toLowerCase() || "";

                card.style.display =
                    name.includes(searchText) ||
                    category.includes(searchText)
                        ? ""
                        : "none";
            });
        });
    });

    // MOBILE MENU
    const menuButton = document.querySelector(".menu-btn");
    const navLinks = document.querySelector(".nav-links");

    if (menuButton && navLinks) {
        menuButton.addEventListener("click", () => {
            navLinks.classList.toggle("active");

            menuButton.setAttribute(
                "aria-expanded",
                navLinks.classList.contains("active")
            );
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("active");
                menuButton.setAttribute("aria-expanded", "false");
            });
        });
    }

    // WISHLIST - EVENT DELEGATION
    function saveWishlist() {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    }

    document.addEventListener("click", event => {
        const button = event.target.closest(".wishlist-btn");
        if (!button) return;

        const productId = button.dataset.id;
        if (!productId) return;

        if (wishlist.includes(productId)) {
            wishlist = wishlist.filter(id => id !== productId);
            button.classList.remove("active");
            notify("Removed from wishlist");
        } else {
            wishlist.push(productId);
            button.classList.add("active");
            notify("Added to wishlist!");
        }

        saveWishlist();
    });

    // NEWSLETTER DEMO
    const newsletterForm = document.querySelector(".newsletter-form");

    if (newsletterForm) {
        newsletterForm.addEventListener("submit", event => {
            event.preventDefault();
            notify("Newsletter backend is not connected yet!");
            newsletterForm.reset();
        });
    }

    // FOOTER YEAR
    document.querySelectorAll(".current-year").forEach(element => {
        element.textContent = new Date().getFullYear();
    });

    updateCartCount();

    console.log("OG WORLD variation-aware JavaScript loaded!");
});
