
import pool from "../config/database.js";
import fs from "fs";
import path from "path";

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function removeUploadedFile(file) {
  if (!file?.path) return;

  fs.unlink(file.path, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Unable to remove uploaded file:", error);
    }
  });
}

function parseBoolean(value, defaultValue = false) {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  return value === true || value === "true" || value === "1";
}

function getValidProductId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// --------------------------------------------------
// PUBLIC: GET CATEGORIES
// --------------------------------------------------

export async function getCategories(req, res, next) {
  try {
    const [categories] = await pool.execute(
      `SELECT id, name, description
       FROM categories
       WHERE is_active = TRUE
       ORDER BY name ASC`
    );

    res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// PUBLIC: GET AVAILABLE PRODUCTS
// --------------------------------------------------

export async function getProducts(req, res, next) {
  try {
    const { category, search, featured } = req.query;

    let query = `
      SELECT
        p.id,
        p.name,
        p.description,
        p.base_price,
        p.image_url,
        p.is_available,
        p.is_featured,
        p.category_id,
        c.name AS category_name
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.is_available = TRUE
        AND c.is_active = TRUE
    `;

    const values = [];

    if (category) {
      query += " AND p.category_id = ?";
      values.push(category);
    }

    if (search) {
      query += " AND (p.name LIKE ? OR p.description LIKE ?)";
      values.push(`%${search}%`, `%${search}%`);
    }

    if (featured === "true") {
      query += " AND p.is_featured = TRUE";
    }

    query += " ORDER BY p.name ASC";

    const [products] = await pool.execute(query, values);

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// PUBLIC: GET SINGLE PRODUCT
// --------------------------------------------------

export async function getProductById(req, res, next) {
  try {
    const productId = getValidProductId(req.params.id);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const [products] = await pool.execute(
      `SELECT
        p.id,
        p.name,
        p.description,
        p.base_price,
        p.image_url,
        p.is_available,
        p.is_featured,
        p.category_id,
        c.name AS category_name
       FROM products p
       INNER JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?
         AND p.is_available = TRUE
         AND c.is_active = TRUE
       LIMIT 1`,
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const [variants] = await pool.execute(
      `SELECT id, size_name, price_adjustment
       FROM product_variants
       WHERE product_id = ? AND is_available = TRUE
       ORDER BY price_adjustment ASC`,
      [productId]
    );

    res.status(200).json({
      success: true,
      product: {
        ...products[0],
        variants,
      },
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// ADMIN: GET ALL PRODUCTS
// Includes unavailable products
// --------------------------------------------------

export async function getAdminProducts(req, res, next) {
  try {
    const [products] = await pool.execute(
      `SELECT
        p.id,
        p.name,
        p.description,
        p.base_price,
        p.image_url,
        p.is_available,
        p.is_featured,
        p.category_id,
        c.name AS category_name
       FROM products p
       INNER JOIN categories c ON c.id = p.category_id
       ORDER BY p.created_at DESC`
    );

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// ADMIN: CREATE PRODUCT
// --------------------------------------------------

export async function createProduct(req, res, next) {
  try {
    const {
      name,
      description,
      base_price,
      category_id,
      is_featured,
    } = req.body;

    const price = Number(base_price);
    const categoryId = Number(category_id);

    if (!name?.trim()) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Product name is required.",
      });
    }

    if (!Number.isFinite(price) || price <= 0) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Enter a valid product price.",
      });
    }

    if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Select a valid category.",
      });
    }

    const [categories] = await pool.execute(
      `SELECT id FROM categories
       WHERE id = ? AND is_active = TRUE
       LIMIT 1`,
      [categoryId]
    );

    if (categories.length === 0) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Selected category is not available.",
      });
    }

    const imageUrl = req.file
      ? `/uploads/products/${req.file.filename}`
      : null;

    const [result] = await pool.execute(
      `INSERT INTO products
        (category_id, name, description, base_price, image_url,
         is_available, is_featured)
       VALUES (?, ?, ?, ?, ?, TRUE, ?)`,
      [
        categoryId,
        name.trim(),
        description?.trim() || null,
        price,
        imageUrl,
        parseBoolean(is_featured),
      ]
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product: {
        id: result.insertId,
        name: name.trim(),
        description: description?.trim() || null,
        base_price: price,
        image_url: imageUrl,
        category_id: categoryId,
        is_available: 1,
        is_featured: parseBoolean(is_featured),
      },
    });
  } catch (error) {
    removeUploadedFile(req.file);
    next(error);
  }
}

// --------------------------------------------------
// ADMIN: UPDATE PRODUCT
// --------------------------------------------------

export async function updateProduct(req, res, next) {
  try {
    const productId = getValidProductId(req.params.id);

    if (!productId) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const {
      name,
      description,
      base_price,
      category_id,
      is_featured,
    } = req.body;

    const [existingProducts] = await pool.execute(
      `SELECT id, image_url
       FROM products
       WHERE id = ?
       LIMIT 1`,
      [productId]
    );

    if (existingProducts.length === 0) {
      removeUploadedFile(req.file);
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const currentProduct = existingProducts[0];

    const [categories] = await pool.execute(
      `SELECT id FROM categories
       WHERE id = ? AND is_active = TRUE
       LIMIT 1`,
      [category_id]
    );

    if (categories.length === 0) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Select a valid active category.",
      });
    }

    const price = Number(base_price);

    if (
      !name?.trim() ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Enter a valid product name and price.",
      });
    }

    const imageUrl = req.file
      ? `/uploads/products/${req.file.filename}`
      : currentProduct.image_url;

    await pool.execute(
      `UPDATE products
       SET
         category_id = ?,
         name = ?,
         description = ?,
         base_price = ?,
         image_url = ?,
         is_featured = ?
       WHERE id = ?`,
      [
        Number(category_id),
        name.trim(),
        description?.trim() || null,
        price,
        imageUrl,
        parseBoolean(is_featured),
        productId,
      ]
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product: {
        id: productId,
        name: name.trim(),
        description: description?.trim() || null,
        base_price: price,
        image_url: imageUrl,
        category_id: Number(category_id),
        is_featured: parseBoolean(is_featured),
      },
    });
  } catch (error) {
    removeUploadedFile(req.file);
    next(error);
  }
}

// --------------------------------------------------
// ADMIN: ENABLE / DISABLE PRODUCT
// --------------------------------------------------

export async function updateProductAvailability(req, res, next) {
  try {
    const productId = getValidProductId(req.params.id);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const { is_available } = req.body;

    if (
      is_available !== true &&
      is_available !== false &&
      is_available !== "true" &&
      is_available !== "false"
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid availability value.",
      });
    }

    const available = parseBoolean(is_available);

    const [result] = await pool.execute(
      `UPDATE products
       SET is_available = ?
       WHERE id = ?`,
      [available, productId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: available
        ? "Product enabled successfully."
        : "Product disabled successfully.",
      is_available: available,
    });
  } catch (error) {
    next(error);
  }
}
