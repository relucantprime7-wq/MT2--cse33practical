
const express = require("express");
const mongoose = require("mongoose");

const app = express();

// Middleware
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB")
.then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
})
.catch((err) => {
    console.log("Database Connection Error:", err);
});

// 1. CREATE SCHEMA
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    }
});

// 2. CREATE MODEL
const Product = mongoose.model("Product", productSchema);

// 3. CREATE - POST
app.post("/products", async (req, res) => {
    try {
        const product = new Product(req.body);

        const savedProduct = await product.save();

        res.status(201).json(savedProduct);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 4. READ - GET
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json(products);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. UPDATE - PUT
app.put("/products/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(updatedProduct);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 6. DELETE - DELETE
app.delete("/products/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Product ID"
            });
        }

        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully",
            deletedProduct
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
