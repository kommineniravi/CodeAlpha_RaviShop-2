const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

const PORT = 5000;
const MONGO_URI = "mongodb://127.0.0.1:27017/ravishop";

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

/* =========================
   PRODUCT SCHEMA
========================= */

const productSchema = new mongoose.Schema(
    {
        name: String,
        category: String,
        price: Number,
        originalPrice: Number,
        rating: Number,
        reviews: Number,
        description: String,
        image: String,
        brand: String
    },
    { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

/* =========================
   USER SCHEMA
========================= */

const userSchema = new mongoose.Schema(
    {
        name: String,
        email: {
            type: String,
            unique: true
        },
        password: String
    },
    { timestamps: true }
);

const User = mongoose.model("User", userSchema);

/* =========================
   ORDER SCHEMA
========================= */

const orderSchema = new mongoose.Schema(
    {
        orderId: String,

        customer: {
            name: String,
            phone: String,
            email: String,
            address: String,
            city: String,
            pincode: String
        },

        items: [
            {
                productId: String,
                name: String,
                price: Number,
                quantity: Number,
                image: String
            }
        ],

        totalAmount: Number,

        status: {
            type: String,
            default: "Order Placed"
        }
    },
    { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

/* =========================
   PRODUCT IMAGE
   Local SVG = NO BROKEN IMAGE
========================= */

function createProductImage(name, category) {

    const safeName = String(name || "Product")
        .replace(/[<>&"]/g, "")
        .substring(0, 24);

    let emoji = "🛍️";

    const c = String(category || "").toLowerCase();

    if (c.includes("mobile")) emoji = "📱";
    else if (c.includes("computer")) emoji = "💻";
    else if (c.includes("gaming")) emoji = "🎮";
    else if (c.includes("audio")) emoji = "🎧";
    else if (c.includes("wearable")) emoji = "⌚";
    else if (c.includes("accessor")) emoji = "⌨️";
    else if (c.includes("home")) emoji = "🏠";
    else if (c.includes("camera")) emoji = "📷";
    else if (c.includes("fashion")) emoji = "👕";
    else if (c.includes("shoe")) emoji = "👟";

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="700"
         height="520"
         viewBox="0 0 700 520">

        <defs>
            <linearGradient id="bg"
                x1="0"
                y1="0"
                x2="1"
                y2="1">

                <stop offset="0%"
                    stop-color="#eef5ff"/>

                <stop offset="100%"
                    stop-color="#dbeafe"/>
            </linearGradient>

            <filter id="shadow">
                <feDropShadow
                    dx="0"
                    dy="12"
                    stdDeviation="15"
                    flood-opacity="0.18"/>
            </filter>
        </defs>

        <rect
            width="700"
            height="520"
            rx="30"
            fill="url(#bg)"/>

        <circle
            cx="350"
            cy="240"
            r="165"
            fill="#ffffff"
            opacity="0.72"/>

        <ellipse
            cx="350"
            cy="390"
            rx="150"
            ry="28"
            fill="#b7c8df"
            opacity="0.55"/>

        <rect
            x="210"
            y="115"
            width="280"
            height="250"
            rx="35"
            fill="#ffffff"
            filter="url(#shadow)"/>

        <text
            x="350"
            y="270"
            text-anchor="middle"
            font-size="105">

            ${emoji}

        </text>

        <text
            x="350"
            y="415"
            text-anchor="middle"
            font-family="Arial"
            font-size="27"
            font-weight="700"
            fill="#14213d">

            ${safeName}

        </text>

        <text
            x="350"
            y="450"
            text-anchor="middle"
            font-family="Arial"
            font-size="17"
            fill="#64748b">

            Premium RaviShop Product

        </text>

    </svg>
    `;

    return "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(svg);
}

/* =========================
   PRODUCT DATA
========================= */

const productTemplates = [
    ["Nova X1 Smartphone", "Mobiles", 15999, "Nova"],
    ["PixelPro 9 Smartphone", "Mobiles", 28999, "PixelPro"],
    ["SmartMax Ultra Phone", "Mobiles", 22999, "SmartMax"],
    ["OneMax 5G Smartphone", "Mobiles", 18999, "OneMax"],
    ["GalaxyView Smartphone", "Mobiles", 24999, "GalaxyView"],

    ["UltraBook Air Laptop", "Computers", 58999, "UltraBook"],
    ["ProBook 15 Laptop", "Computers", 64999, "ProBook"],
    ["GameMaster Laptop", "Computers", 79999, "GameMaster"],
    ["WorkMate Laptop", "Computers", 45999, "WorkMate"],
    ["CreatorBook Pro", "Computers", 89999, "CreatorBook"],

    ["SoundMax Pro Headphones", "Audio", 3999, "SoundMax"],
    ["BassBeat Wireless Headphones", "Audio", 2999, "BassBeat"],
    ["AirSound Earbuds", "Audio", 1999, "AirSound"],
    ["StudioMax Headphones", "Audio", 5999, "StudioMax"],
    ["ClearVoice Earbuds", "Audio", 2499, "ClearVoice"],

    ["GameBox Wireless Controller", "Gaming", 3499, "GameBox"],
    ["Pro Gaming Mouse", "Gaming", 1899, "ProGaming"],
    ["RGB Gaming Keyboard", "Gaming", 2999, "RGB"],
    ["GameMaster Headset", "Gaming", 4499, "GameMaster"],
    ["Speed Gaming Controller", "Gaming", 2599, "Speed"],

    ["SmartFit Watch", "Wearables", 4999, "SmartFit"],
    ["ActivePro Watch", "Wearables", 6999, "ActivePro"],
    ["HealthTrack Band", "Wearables", 1999, "HealthTrack"],
    ["FitPlus Smart Band", "Wearables", 2499, "FitPlus"],
    ["UltraWatch X", "Wearables", 8999, "UltraWatch"],

    ["Premium Wireless Keyboard", "Accessories", 2299, "Premium"],
    ["Silent Wireless Mouse", "Accessories", 999, "Silent"],
    ["USB-C Hub Pro", "Accessories", 1499, "HubPro"],
    ["Laptop Stand", "Accessories", 1299, "Stand"],
    ["Fast Charging Cable", "Accessories", 699, "FastCharge"],

    ["Smart Home Speaker", "Home", 2999, "SmartHome"],
    ["LED Desk Lamp", "Home", 1499, "LED"],
    ["Air Purifier Mini", "Home", 4999, "PureAir"],
    ["Smart Plug", "Home", 899, "SmartPlug"],
    ["Desk Organizer", "Home", 799, "Organizer"]
];

/* =========================
   CREATE 650 PRODUCTS
========================= */

async function ensureProducts() {

    await Product.deleteMany({
        name: {
            $in: [
                "Smartphone",
                "Laptop",
                "Headphones",
                "Smart Watch"
            ]
        }
    });

    let count = await Product.countDocuments();

    console.log("Current products:", count);

    if (count < 650) {

        const products = [];

        for (let i = count; i < 650; i++) {

            const template =
                productTemplates[i % productTemplates.length];

            const baseName = template[0];
            const category = template[1];
            const basePrice = template[2];
            const brand = template[3];

            const number = i + 1;

            const name =
                number <= productTemplates.length
                    ? baseName
                    : `${baseName} ${number}`;

            const price =
                basePrice +
                ((i * 137) % 5000);

            const originalPrice =
                Math.round(price * 1.25);

            const rating =
                Number(
                    (
                        4.1 +
                        ((i * 7) % 9) / 10
                    ).toFixed(1)
                );

            const reviews =
                20 + ((i * 43) % 1800);

            products.push({
                name,
                category,
                price,
                originalPrice,
                rating,
                reviews,
                brand,

                description:
                    `Premium ${name} from RaviShop. Designed for modern users with quality, performance and reliable everyday usage.`,

                image:
                    createProductImage(
                        name,
                        category
                    )
            });
        }

        if (products.length > 0) {

            await Product.insertMany(products);

            console.log(
                `${products.length} new products created.`
            );
        }
    }

    /* Make sure every product has an image */

    const allProducts =
        await Product.find({})
            .select("_id name category image")
            .lean();

    let fixed = 0;

    for (const product of allProducts) {

        if (
            !product.image ||
            !product.image.startsWith("data:image")
        ) {

            await Product.updateOne(
                { _id: product._id },
                {
                    $set: {
                        image:
                            createProductImage(
                                product.name,
                                product.category
                            )
                    }
                }
            );

            fixed++;
        }
    }

    console.log(
        `Images checked. Fixed ${fixed} products.`
    );

    console.log(
        "Final product count:",
        await Product.countDocuments()
    );
}

/* =========================
   PRODUCTS API
   PAGINATED = FAST
========================= */

app.get("/api/products", async (req, res) => {

    try {

        const page =
            Math.max(
                Number(req.query.page) || 1,
                1
            );

        const limit =
            Math.min(
                Math.max(
                    Number(req.query.limit) || 24,
                    1
                ),
                48
            );

        const skip =
            (page - 1) * limit;

        const search =
            String(req.query.search || "")
                .trim();

        const category =
            String(req.query.category || "")
                .trim();

        const query = {};

        if (search) {

            query.$or = [
                {
                    name: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    brand: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    category: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

        if (
            category &&
            category.toLowerCase() !== "all"
        ) {

            query.category = category;
        }

        const [products, total] =
            await Promise.all([
                Product.find(query)
                    .sort({ _id: 1 })
                    .skip(skip)
                    .limit(limit)
                    .lean(),

                Product.countDocuments(query)
            ]);

        res.json({
            products,
            page,
            limit,
            total,
            totalPages:
                Math.ceil(total / limit)
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to load products"
        });
    }
});

/* =========================
   SINGLE PRODUCT
========================= */

app.get("/api/products/:id", async (req, res) => {

    try {

        const product =
            await Product.findById(
                req.params.id
            );

        if (!product) {

            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json(product);

    } catch (error) {

        res.status(500).json({
            message: "Unable to load product"
        });
    }
});

/* =========================
   REGISTER
========================= */

app.post("/api/register", async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;

        if (
            !name ||
            !email ||
            !password
        ) {

            return res.status(400).json({
                message:
                    "Name, email and password are required"
            });
        }

        const existing =
            await User.findOne({
                email: email.toLowerCase()
            });

        if (existing) {

            return res.status(400).json({
                message:
                    "Email already registered"
            });
        }

        const user =
            await User.create({
                name,
                email:
                    email.toLowerCase(),
                password
            });

        res.json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});

/* =========================
   LOGIN
========================= */

app.post("/api/login", async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        const user =
            await User.findOne({
                email:
                    String(email || "")
                        .toLowerCase(),
                password
            });

        if (!user) {

            return res.status(401).json({
                message:
                    "Invalid email or password"
            });
        }

        res.json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Login failed"
        });
    }
});

/* =========================
   PLACE ORDER
========================= */

app.post("/api/orders", async (req, res) => {

    try {

        const {
            customer,
            items
        } = req.body;

        if (
            !customer ||
            !customer.name ||
            !customer.phone ||
            !customer.address ||
            !customer.city ||
            !customer.pincode
        ) {

            return res.status(400).json({
                message:
                    "Please enter complete delivery details."
            });
        }

        if (
            !Array.isArray(items) ||
            items.length === 0
        ) {

            return res.status(400).json({
                message: "Cart is empty."
            });
        }

        let totalAmount = 0;

        const orderItems = [];

        for (const item of items) {

            const product =
                await Product.findById(
                    item.productId
                ).lean();

            if (!product) {

                return res.status(400).json({
                    message:
                        `Product not found: ${item.name}`
                });
            }

            const quantity =
                Math.max(
                    Number(item.quantity) || 1,
                    1
                );

            totalAmount +=
                product.price * quantity;

            orderItems.push({
                productId:
                    String(product._id),

                name:
                    product.name,

                price:
                    product.price,

                quantity,

                image:
                    product.image
            });
        }

        const orderId =
            "RV" +
            Date.now().toString().slice(-8) +
            Math.floor(
                100 + Math.random() * 900
            );

        const order =
            await Order.create({

                orderId,

                customer: {
                    name:
                        customer.name,

                    phone:
                        customer.phone,

                    email:
                        customer.email || "",

                    address:
                        customer.address,

                    city:
                        customer.city,

                    pincode:
                        customer.pincode
                },

                items:
                    orderItems,

                totalAmount
            });

        res.status(201).json({

            success: true,

            message:
                "Order placed successfully",

            orderId:
                order.orderId,

            totalAmount:
                order.totalAmount
        });

    } catch (error) {

        console.error(
            "ORDER ERROR:",
            error
        );

        res.status(500).json({
            message:
                "Unable to place order"
        });
    }
});

/* =========================
   GET ORDERS
========================= */

app.get("/api/orders", async (req, res) => {

    try {

        const orders =
            await Order.find({})
                .sort({ createdAt: -1 })
                .limit(50)
                .lean();

        res.json(orders);

    } catch (error) {

        res.status(500).json({
            message: "Unable to load orders"
        });
    }
});

/* =========================
   HEALTH CHECK
========================= */

app.get("/api/health", (req, res) => {

    res.json({
        success: true,
        server: "RaviShop",
        status: "running"
    });
});

/* =========================
   SERVE FRONTEND
========================= */

app.use(
    express.static(
        path.join(__dirname, "..")
    )
);

/*
   IMPORTANT:
   Express 5 does NOT accept app.get("*")
*/

app.use((req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "..",
            "index.html"
        )
    );
});

/* =========================
   START SERVER
========================= */

async function startServer() {

    try {

        await mongoose.connect(
            MONGO_URI
        );

        console.log(
            "MongoDB connected successfully!"
        );

        await ensureProducts();

        app.listen(
            PORT,
            () => {

                console.log("");
                console.log(
                    "===================================="
                );

                console.log(
                    "RaviShop backend running"
                );

                console.log(
                    `http://localhost:${PORT}`
                );

                console.log(
                    "===================================="
                );
            }
        );

    } catch (error) {

        console.error(
            "SERVER START ERROR:",
            error
        );
    }
}

startServer();