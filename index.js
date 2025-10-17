const express = require("express");
const fs = require("fs");
const app = express();
app.use(express.json());

const FILE = "./products.json";

// Helper function to read products.json
function readProducts() {
  try {
    if (!fs.existsSync(FILE)) {
      fs.writeFileSync(FILE, "[]", "utf-8");
    }
    const data = fs.readFileSync(FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper function to write products.json
function writeProducts(products) {
  fs.writeFileSync(FILE, JSON.stringify(products, null, 2), "utf-8");
}

// GET all products
app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

// POST a new product
app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || price === undefined || inStock === undefined) {
    return res.status(400).json({ error: "Invalid product data" });
  }

  const products = readProducts();
  const newId = products.length > 0 ? products[products.length - 1].id + 1 : 1;

  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

// PUT /products/:id - update product
app.put("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, inStock } = req.body;
  const products = readProducts();
  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (name !== undefined) products[productIndex].name = name;
  if (price !== undefined) products[productIndex].price = price;
  if (inStock !== undefined) products[productIndex].inStock = inStock;

  writeProducts(products);
  res.json(products[productIndex]);
});

// DELETE /products/:id - delete product
app.delete("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  let products = readProducts();
  const productExists = products.find(p => p.id === id);

  if (!productExists) {
    return res.status(404).json({ error: "Product not found" });
  }

  products = products.filter(p => p.id !== id);
  writeProducts(products);
  res.json({ message: "Product deleted successfully" });
});

// Bonus: GET /products/instock - only in-stock products
app.get("/products/instock", (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter(p => p.inStock);
  res.json(inStockProducts);
});

// Start server
app.listen(5000, () => console.log("Server running on port 5000"));
