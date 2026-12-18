"use strict";

/* =====================================
   RAVISHOP FRONTEND
===================================== */

const API = "/api";

let products = [];
let cart = JSON.parse(
    localStorage.getItem("ravishop_cart") || "[]"
);

let currentPage = 1;
let currentCategory = "All";
let currentSearch = "";
let totalPages = 1;
let sortMode = "recommended";

const PRODUCTS_PER_PAGE = 24;


/* =====================================
   HELPERS
===================================== */

function $(id) {
    return document.getElementById(id);
}

function money(value) {
    return "₹" +
        Number(value || 0)
            .toLocaleString("en-IN");
}

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =====================================
   SAVE CART
===================================== */

function saveCart() {

    localStorage.setItem(
        "ravishop_cart",
        JSON.stringify(cart)
    );
}


/* =====================================
   LOAD PRODUCTS
===================================== */

async function loadProducts(page = 1) {

    const loading = $("loading");
    const grid = $("productsGrid");
    const empty = $("emptyState");

    loading.classList.remove("hidden");
    empty.classList.add("hidden");

    grid.innerHTML = "";

    try {

        const params =
            new URLSearchParams();

        params.set(
            "page",
            page
        );

        params.set(
            "limit",
            PRODUCTS_PER_PAGE
        );

        if (currentCategory !== "All") {

            params.set(
                "category",
                currentCategory
            );
        }

        if (currentSearch) {

            params.set(
                "search",
                currentSearch
            );
        }

        const response =
            await fetch(
                `${API}/products?${params.toString()}`
            );

        if (!response.ok) {
            throw new Error(
                "Product API failed"
            );
        }

        const data =
            await response.json();

        products =
            data.products || [];

        currentPage =
            data.page || page;

        totalPages =
            data.totalPages || 1;

        renderProducts();

        renderPagination();

        $("resultText").textContent =
            `${data.total || 0} products available`;

    } catch (error) {

        console.error(error);

        grid.innerHTML = `
            <div style="
                grid-column:1/-1;
                text-align:center;
                padding:60px;
            ">
                <h3>Unable to load products</h3>
                <p style="color:#64748b;margin-top:8px;">
                    Please make sure the RaviShop backend is running.
                </p>
                <button
                    onclick="loadProducts(1)"
                    style="
                        margin-top:15px;
                        padding:10px 18px;
                        border:0;
                        border-radius:7px;
                        background:#2563eb;
                        color:white;
                        cursor:pointer;
                    ">
                    Try Again
                </button>
            </div>
        `;

    } finally {

        loading.classList.add("hidden");
    }
}


/* =====================================
   SORT
===================================== */

function sortProducts(list) {

    const copy =
        [...list];

    if (sortMode === "priceLow") {

        copy.sort(
            (a, b) =>
                a.price - b.price
        );

    } else if (sortMode === "priceHigh") {

        copy.sort(
            (a, b) =>
                b.price - a.price
        );

    } else if (sortMode === "rating") {

        copy.sort(
            (a, b) =>
                b.rating - a.rating
        );
    }

    return copy;
}


/* =====================================
   RENDER PRODUCTS
===================================== */

function renderProducts() {

    const grid =
        $("productsGrid");

    grid.innerHTML = "";

    const list =
        sortProducts(products);

    if (list.length === 0) {

        $("emptyState")
            .classList.remove("hidden");

        return;
    }

    $("emptyState")
        .classList.add("hidden");


    list.forEach(product => {

        const discount =
            product.originalPrice > product.price
                ? Math.round(
                    (
                        1 -
                        product.price /
                        product.originalPrice
                    ) * 100
                )
                : 0;

        const card =
            document.createElement("article");

        card.className =
            "product-card";

        card.innerHTML = `

            <div class="product-image-wrap">

                ${
                    discount > 0
                    ?
                    `
                    <span class="discount">
                        ${discount}% OFF
                    </span>
                    `
                    :
                    ""
                }

                <button
                    class="wishlist"
                    title="Wishlist">
                    ♡
                </button>

                <img
                    class="product-image"
                    src="${product.image || ""}"
                    alt="${escapeHTML(product.name)}"
                    loading="lazy"
                    onerror="
                        this.onerror=null;
                        this.src='data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
                            <svg xmlns="http://www.w3.org/2000/svg"
                            width="600" height="450">
                            <rect width="100%" height="100%"
                            fill="#eef2ff"/>
                            <text x="50%" y="48%"
                            text-anchor="middle"
                            font-size="70">🛍️</text>
                            <text x="50%" y="65%"
                            text-anchor="middle"
                            font-family="Arial"
                            font-size="22"
                            fill="#1e3a8a">RaviShop</text>
                            </svg>
                        `)}'
                    "
                >

            </div>


            <div class="product-info">

                <div class="product-brand">
                    ${escapeHTML(
                        product.brand || "RaviShop"
                    )}
                </div>

                <div class="product-name">
                    ${escapeHTML(product.name)}
                </div>


                <div class="product-rating">

                    <span class="rating-box">
                        ★ ${Number(
                            product.rating || 4.5
                        ).toFixed(1)}
                    </span>

                    <span class="product-reviews">
                        ${Number(
                            product.reviews || 0
                        ).toLocaleString("en-IN")}
                    </span>

                </div>


                <div class="price-row">

                    <strong class="price">
                        ${money(product.price)}
                    </strong>

                    ${
                        product.originalPrice
                        ?
                        `
                        <span class="original-price">
                            ${money(
                                product.originalPrice
                            )}
                        </span>
                        `
                        :
                        ""
                    }

                </div>


                <button
                    class="add-cart"
                    data-add-cart="${product._id}">

                    🛒 Add to Cart

                </button>

            </div>
        `;

        grid.appendChild(card);
    });
}


/* =====================================
   PRODUCT CLICK EVENTS
===================================== */

$("productsGrid")
    .addEventListener(
        "click",
        function(event) {

            const addButton =
                event.target.closest(
                    "[data-add-cart]"
                );

            if (addButton) {

                const id =
                    addButton.dataset.addCart;

                const product =
                    products.find(
                        p =>
                            String(p._id) ===
                            String(id)
                    );

                if (product) {

                    addToCart(product);

                    addButton.textContent =
                        "✓ Added";

                    setTimeout(() => {

                        addButton.textContent =
                            "🛒 Add to Cart";

                    }, 900);
                }

                return;
            }

            const card =
                event.target.closest(
                    ".product-card"
                );

            if (card) {

                const button =
                    event.target.closest(
                        ".wishlist"
                    );

                if (button) {
                    return;
                }

                const add =
                    event.target.closest(
                        ".add-cart"
                    );

                if (add) {
                    return;
                }

                const index =
                    [...$("productsGrid").children]
                        .indexOf(card);

                const product =
                    sortProducts(products)[index];

                if (product) {
                    openProduct(product);
                }
            }
        }
    );


/* =====================================
   CART
===================================== */

function addToCart(product) {

    const existing =
        cart.find(
            item =>
                String(item.productId) ===
                String(product._id)
        );

    if (existing) {

        existing.quantity++;

    } else {

        cart.push({

            productId:
                String(product._id),

            name:
                product.name,

            price:
                Number(product.price),

            quantity:
                1,

            image:
                product.image
        });
    }

    saveCart();

    updateCart();

    openCart();
}


function updateCart() {

    const container =
        $("cartItems");

    const empty =
        $("cartEmpty");

    const summary =
        $("cartSummary");

    const count =
        $("cartCount");

    let totalItems = 0;

    let totalPrice = 0;


    cart.forEach(item => {

        totalItems +=
            Number(item.quantity);

        totalPrice +=
            Number(item.price) *
            Number(item.quantity);
    });


    count.textContent =
        totalItems;


    if (cart.length === 0) {

        container.innerHTML = "";

        empty.style.display =
            "block";

        summary.style.display =
            "none";

        return;
    }


    empty.style.display =
        "none";

    summary.style.display =
        "block";


    container.innerHTML =
        cart.map(
            (item, index) => `

            <div class="cart-item">

                <img
                    src="${item.image || ""}"
                    alt="${escapeHTML(item.name)}">

                <div class="cart-item-info">

                    <h4>
                        ${escapeHTML(item.name)}
                    </h4>

                    <div class="cart-item-price">
                        ${money(item.price)}
                    </div>


                    <div class="qty-controls">

                        <button
                            data-decrease="${index}">
                            −
                        </button>

                        <strong>
                            ${item.quantity}
                        </strong>

                        <button
                            data-increase="${index}">
                            +
                        </button>

                        <button
                            class="remove-item"
                            data-remove="${index}">
                            🗑️
                        </button>

                    </div>

                </div>

            </div>
        `
        )
        .join("");


    $("cartSubtotal").textContent =
        money(totalPrice);

    $("cartTotal").textContent =
        money(totalPrice);

    $("checkoutTotal").textContent =
        money(totalPrice);
}


/* =====================================
   CART CONTROLS
===================================== */

$("cartItems")
    .addEventListener(
        "click",
        function(event) {

            const increase =
                event.target.closest(
                    "[data-increase]"
                );

            const decrease =
                event.target.closest(
                    "[data-decrease]"
                );

            const remove =
                event.target.closest(
                    "[data-remove]"
                );


            if (increase) {

                const index =
                    Number(
                        increase.dataset.increase
                    );

                cart[index].quantity++;

                saveCart();
                updateCart();

                return;
            }


            if (decrease) {

                const index =
                    Number(
                        decrease.dataset.decrease
                    );

                if (
                    cart[index].quantity > 1
                ) {

                    cart[index].quantity--;

                } else {

                    cart.splice(index, 1);
                }

                saveCart();
                updateCart();

                return;
            }


            if (remove) {

                const index =
                    Number(
                        remove.dataset.remove
                    );

                cart.splice(index, 1);

                saveCart();
                updateCart();
            }
        }
    );


/* =====================================
   OPEN / CLOSE CART
===================================== */

function openCart() {

    $("cartPanel")
        .classList.add("active");

    $("cartOverlay")
        .classList.add("active");

    updateCart();
}


function closeCart() {

    $("cartPanel")
        .classList.remove("active");

    $("cartOverlay")
        .classList.remove("active");
}


$("cartButton")
    .addEventListener(
        "click",
        openCart
    );


$("closeCart")
    .addEventListener(
        "click",
        closeCart
    );


$("cartOverlay")
    .addEventListener(
        "click",
        closeCart
    );


$("continueShopping")
    .addEventListener(
        "click",
        closeCart
    );


/* =====================================
   CHECKOUT
===================================== */

$("checkoutButton")
    .addEventListener(
        "click",
        function() {

            if (cart.length === 0) {

                alert(
                    "Your cart is empty."
                );

                return;
            }

            closeCart();

            $("checkoutModal")
                .classList.add("active");

            $("checkoutTotal").textContent =
                $("cartTotal").textContent;
        }
    );


/* =====================================
   PLACE ORDER
===================================== */

$("checkoutForm")
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();

            if (cart.length === 0) {

                alert(
                    "Your cart is empty."
                );

                return;
            }


            const button =
                $("placeOrderButton");

            button.disabled = true;

            button.textContent =
                "Placing Order...";


            const customer = {

                name:
                    $("customerName")
                        .value
                        .trim(),

                phone:
                    $("customerPhone")
                        .value
                        .trim(),

                email:
                    $("customerEmail")
                        .value
                        .trim(),

                address:
                    $("customerAddress")
                        .value
                        .trim(),

                city:
                    $("customerCity")
                        .value
                        .trim(),

                pincode:
                    $("customerPincode")
                        .value
                        .trim()
            };


            try {

                const response =
                    await fetch(
                        `${API}/orders`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    customer,
                                    items: cart
                                })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to place order"
                    );
                }


                cart = [];

                saveCart();

                updateCart();

                $("checkoutForm")
                    .reset();

                $("checkoutModal")
                    .classList.remove(
                        "active"
                    );


                $("successOrderId")
                    .textContent =
                    data.orderId;


                $("successModal")
                    .classList.add(
                        "active"
                    );


            } catch (error) {

                console.error(
                    "ORDER ERROR:",
                    error
                );

                alert(
                    error.message ||
                    "Unable to place order. Please try again."
                );

            } finally {

                button.disabled = false;

                button.textContent =
                    "Place Order ✓";
            }
        }
    );


/* =====================================
   PRODUCT DETAILS
===================================== */

function openProduct(product) {

    $("productDetails").innerHTML = `

        <div class="product-modal-content">

            <div>

                <img
                    src="${product.image}"
                    alt="${escapeHTML(product.name)}">

            </div>


            <div>

                <div class="product-brand">
                    ${escapeHTML(
                        product.brand || "RaviShop"
                    )}
                </div>

                <h2>
                    ${escapeHTML(product.name)}
                </h2>

                <div class="product-rating">
                    <span class="rating-box">
                        ★ ${Number(
                            product.rating || 4.5
                        ).toFixed(1)}
                    </span>

                    ${Number(
                        product.reviews || 0
                    ).toLocaleString("en-IN")}
                    reviews
                </div>

                <div class="modal-price">
                    ${money(product.price)}
                </div>

                <p class="modal-description">
                    ${escapeHTML(
                        product.description ||
                        "Premium quality product available at RaviShop."
                    )}
                </p>

                <button
                    class="place-order-button"
                    id="modalAddCart">

                    🛒 Add to Cart

                </button>

            </div>

        </div>
    `;


    $("productModal")
        .classList.add("active");


    $("modalAddCart")
        .addEventListener(
            "click",
            function() {

                addToCart(product);

                $("productModal")
                    .classList.remove(
                        "active"
                    );
            }
        );
}


/* =====================================
   SEARCH
===================================== */

function performSearch() {

    currentSearch =
        $("searchInput")
            .value
            .trim();

    currentPage = 1;

    loadProducts(1);

    $("productsSection")
        .scrollIntoView({
            behavior: "smooth"
        });
}


$("searchButton")
    .addEventListener(
        "click",
        performSearch
    );


$("searchInput")
    .addEventListener(
        "keydown",
        function(event) {

            if (
                event.key ===
                "Enter"
            ) {

                performSearch();
            }
        }
    );


/* =====================================
   CATEGORY
===================================== */

function selectCategory(category) {

    currentCategory =
        category;

    currentPage = 1;

    document
        .querySelectorAll(
            ".category-link"
        )
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.category ===
                category
            );
        });

    loadProducts(1);

    $("productsSection")
        .scrollIntoView({
            behavior: "smooth"
        });
}


document
    .querySelectorAll(
        "[data-category]"
    )
    .forEach(button => {

        button.addEventListener(
            "click",
            function() {

                selectCategory(
                    this.dataset.category
                );
            }
        );
    });


/* =====================================
   SORT
===================================== */

$("sortSelect")
    .addEventListener(
        "change",
        function() {

            sortMode =
                this.value;

            renderProducts();
        }
    );


/* =====================================
   PAGINATION
===================================== */

function renderPagination() {

    const container =
        $("pagination");

    container.innerHTML = "";

    if (totalPages <= 1) {
        return;
    }


    const maxButtons =
        Math.min(
            totalPages,
            7
        );


    for (
        let i = 1;
        i <= maxButtons;
        i++
    ) {

        const button =
            document.createElement(
                "button"
            );

        button.className =
            "page-button";

        if (i === currentPage) {

            button.classList.add(
                "active"
            );
        }

        button.textContent =
            i;

        button.addEventListener(
            "click",
            function() {

                loadProducts(i);

                window.scrollTo({
                    top:
                        $("productsSection")
                            .offsetTop - 80,
                    behavior:
                        "smooth"
                });
            }
        );

        container.appendChild(button);
    }
}


/* =====================================
   LOGIN
===================================== */

$("loginButton")
    .addEventListener(
        "click",
        function() {

            $("loginModal")
                .classList.add(
                    "active"
                );
        }
    );


$("loginForm")
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();

            const email =
                $("loginEmail")
                    .value
                    .trim();

            const password =
                $("loginPassword")
                    .value;


            try {

                const response =
                    await fetch(
                        `${API}/login`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    email,
                                    password
                                })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Login failed"
                    );
                }


                localStorage.setItem(
                    "ravishop_user",
                    JSON.stringify(
                        data.user
                    )
                );


                $("loginMessage")
                    .textContent =
                    "Login successful!";


                setTimeout(() => {

                    $("loginModal")
                        .classList.remove(
                            "active"
                        );

                }, 600);


            } catch (error) {

                $("loginMessage")
                    .textContent =
                    error.message;
            }
        }
    );


/* =====================================
   REGISTER
===================================== */

$("showRegister")
    .addEventListener(
        "click",
        function() {

            $("loginModal")
                .classList.remove(
                    "active"
                );

            $("registerModal")
                .classList.add(
                    "active"
                );
        }
    );


$("showLogin")
    .addEventListener(
        "click",
        function() {

            $("registerModal")
                .classList.remove(
                    "active"
                );

            $("loginModal")
                .classList.add(
                    "active"
                );
        }
    );


$("registerForm")
    .addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();

            const name =
                $("registerName")
                    .value
                    .trim();

            const email =
                $("registerEmail")
                    .value
                    .trim();

            const password =
                $("registerPassword")
                    .value;


            try {

                const response =
                    await fetch(
                        `${API}/register`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    name,
                                    email,
                                    password
                                })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Registration failed"
                    );
                }


                $("registerMessage")
                    .textContent =
                    "Account created successfully!";


                setTimeout(() => {

                    $("registerModal")
                        .classList.remove(
                            "active"
                        );

                    $("loginModal")
                        .classList.add(
                            "active"
                        );

                }, 800);


            } catch (error) {

                $("registerMessage")
                    .textContent =
                    error.message;
            }
        }
    );


/* =====================================
   MODAL CLOSE
===================================== */

document
    .querySelectorAll(
        "[data-close]"
    )
    .forEach(button => {

        button.addEventListener(
            "click",
            function() {

                const id =
                    this.dataset.close;

                $(id)
                    .classList.remove(
                        "active"
                    );
            }
        );
    });


/* =====================================
   HERO BUTTONS
===================================== */

$("heroShopButton")
    .addEventListener(
        "click",
        function() {

            $("productsSection")
                .scrollIntoView({
                    behavior: "smooth"
                });
        }
    );


$("heroDealsButton")
    .addEventListener(
        "click",
        function() {

            $("productsSection")
                .scrollIntoView({
                    behavior: "smooth"
                });
        }
    );


$("dealButton")
    .addEventListener(
        "click",
        function() {

            $("productsSection")
                .scrollIntoView({
                    behavior: "smooth"
                });
        }
    );


/* =====================================
   ORDERS BUTTON
===================================== */

$("ordersButton")
    .addEventListener(
        "click",
        function() {

            alert(
                "Your orders will appear here after you place an order."
            );
        }
    );


/* =====================================
   INITIALIZE
===================================== */

updateCart();

loadProducts(1);