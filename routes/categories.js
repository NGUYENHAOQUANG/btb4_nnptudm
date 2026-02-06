var express = require("express");
var router = express.Router();
var fs = require("fs");
var path = require("path");

const categoriesPath = path.join(__dirname, "../data/categories.json");
const productsPath = path.join(__dirname, "../data/products.json");

// Helper functions to read/write data
const readCategories = () => {
  try {
    const data = fs.readFileSync(categoriesPath, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const writeCategories = (data) => {
  fs.writeFileSync(categoriesPath, JSON.stringify(data, null, 2));
};

const readProducts = () => {
  try {
    const data = fs.readFileSync(productsPath, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

// 1. GetAll (with optional name query)
router.get("/", function (req, res, next) {
  const { name } = req.query;
  let categories = readCategories();

  if (name) {
    categories = categories.filter((c) =>
      c.name.toLowerCase().includes(name.toLowerCase()),
    );
  }

  res.json(categories);
});

// 3. GetBySlug (Placing specific routes before generic :id)
router.get("/slug/:slug", function (req, res, next) {
  const { slug } = req.params;
  const categories = readCategories();
  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }
  res.json(category);
});

// Special: Get products by category ID
router.get("/:id/products", function (req, res, next) {
  const id = parseInt(req.params.id);
  const products = readProducts();
  const categoryProducts = products.filter((p) => p.categoryId === id);
  res.json(categoryProducts);
});

// 2. GetByID
router.get("/:id", function (req, res, next) {
  const id = parseInt(req.params.id);
  const categories = readCategories();
  const category = categories.find((c) => c.id === id);

  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }
  res.json(category);
});

// 4. Create
router.post("/", function (req, res, next) {
  const categories = readCategories();
  const newCategory = req.body;

  // Generate new ID
  const newId =
    categories.length > 0 ? Math.max(...categories.map((c) => c.id)) + 1 : 1;
  newCategory.id = newId;

  // Add timestamps if not present or just update them
  const now = new Date().toISOString();
  newCategory.creationAt = now;
  newCategory.updatedAt = now;

  categories.push(newCategory);
  writeCategories(categories);

  res.status(201).json(newCategory);
});

// 5. Edit
router.put("/:id", function (req, res, next) {
  const id = parseInt(req.params.id);
  let categories = readCategories();
  const index = categories.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Category not found" });
  }

  const updatedCategory = { ...categories[index], ...req.body };
  updatedCategory.updatedAt = new Date().toISOString();
  categories[index] = updatedCategory;

  writeCategories(categories);
  res.json(updatedCategory);
});

// 6. Delete
router.delete("/:id", function (req, res, next) {
  const id = parseInt(req.params.id);
  let categories = readCategories();
  const initialLength = categories.length;
  const newCategories = categories.filter((c) => c.id !== id);

  if (newCategories.length === initialLength) {
    return res.status(404).json({ message: "Category not found" });
  }

  writeCategories(newCategories);
  res.json({ message: "Category deleted successfully" });
});

module.exports = router;
