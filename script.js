
/* ==========================================
   OG WORLD - MAIN JAVASCRIPT
   Website Interactions
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // 1. CART STORAGE
    let cart = JSON.parse(localStorage.getItem("ogworld_cart")) || [];

    function saveCart() {
        localStorage.setItem("ogworld_cart", JSON.stringify(cart));
        updateCartCount();
    }

    // 2. CART COUNT
    function updateCartCount() {
        const count = cart.reduce((total, item) => {
            return total + item.quantity;
        }, 0);

        document.querySelectorAll(".cart-count").forEach(element => {
            element.textContent = count;
        });
    }

    // 3. ADD TO CART
    function addToCart(product) {
        const existingProduct = cart.find(
            item => String(item.id) === String(product.id)
        );

        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            cart.push({
                ...product,
                quantity: 1
            });
        }

        saveCart();
        showNotification(product.name + " added to cart!");
    }

    // 4. PRODUCT BUTTONS
    document.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", () => {

            const card = button.closest(".product-card");

            if (!card) return;

            const product = {
                id: button.dataset.id || card.dataset.id ||
                    card.querySelector("h3")?.textContent.trim(),
                name: button.dataset.name ||
                    card.querySelector("h3")?.textContent.trim() ||
                    "OG WORLD Product",
                price: Number(button.dataset.price ||
                    card.dataset.price ||
                    card.querySelector(".price")?.textContent.replace(/[^\d.]/g, "") ||
                    0),
                image: button.dataset.image ||
                    card.querySelector("img")?.src || ""
            };

            if (!Number.isFinite(product.price) || product.price <= 0) {
                showNotification("Product price is not available.");
                return;
            }

            addToCart(product);
        });
    });

    // 5. REMOVE FROM CART
    window.removeFromCart = function(productId) {
        cart = cart.filter(item => String(item.id) !== String(productId));
        saveCart();

        if (typeof window.renderCart === "function") {
            window.renderCart();
        }
    };

    // 6. UPDATE CART QUANTITY
    window.updateCartQuantity = function(productId, quantity) {
        const product = cart.find(
            item => String(item.id) === String(productId)
        );

        if (!product) return;

        product.quantity = Math.max(1, Number(quantity) || 1);

        saveCart();

        if (typeof window.renderCart === "function") {
            window.renderCart();
        }
    };

    // 7. GET CART DATA
    window.getOGCart = function() {
        return cart;
    };

    // 8. CART TOTAL
    window.getOGCartTotal = function() {
        return cart.reduce((total, item) => {
            return total + item.price * item.quantity;
        }, 0);
    };

    // 9. SEARCH FUNCTION
    const searchInputs = document.querySelectorAll(".search-input");

    searchInputs.forEach(input => {
        input.addEventListener("input", () => {
            const searchText = input.value.toLowerCase().trim();

            document.querySelectorAll(".product-card").forEach(card => {
                const productName =
                    card.querySelector("h3")?.textContent.toLowerCase() || "";

                const category =
                    card.dataset.category?.toLowerCase() || "";

                card.style.display =
                    productName.includes(searchText) ||
                    category.includes(searchText)
                        ? ""
                        : "none";
            });
        });
    });

    // 10. MOBILE MENU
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

    // 11. WISHLIST
    let wishlist = JSON.parse(
        localStorage.getItem("ogworld_wishlist")
    ) || [];

    function saveWishlist() {
        localStorage.setItem(
            "ogworld_wishlist",
            JSON.stringify(wishlist)
        );
    }

    document.querySelectorAll(".wishlist-btn").forEach(button => {
        button.addEventListener("click", () => {
            const productId = button.dataset.id;

            if (!productId) return;

            if (wishlist.includes(productId)) {
                wishlist = wishlist.filter(id => id !== productId);
                button.classList.remove("active");
                showNotification("Removed from wishlist");
            } else {
                wishlist.push(productId);
                button.classList.add("active");
                showNotification("Added to wishlist!");
            }

            saveWishlist();
        });
    });

    // 12. NOTIFICATION
    function showNotification(message) {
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

    // 13. NEWSLETTER DEMO
    const newsletterForm = document.querySelector(".newsletter-form");

    if (newsletterForm) {
        newsletterForm.addEventListener("submit", event => {
            event.preventDefault();
            showNotification("Newsletter backend is not connected yet!");
            newsletterForm.reset();
        });
    }

    // 14. FOOTER YEAR
    document.querySelectorAll(".current-year").forEach(element => {
        element.textContent = new Date().getFullYear();
    });

    // INITIALIZE
    updateCartCount();

    console.log("OG WORLD JavaScript loaded successfully!");
});
