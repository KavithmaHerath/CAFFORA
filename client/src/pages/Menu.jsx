
import { useEffect, useState } from "react";
import { Plus, Coffee, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import {
  getProducts,
  getCategories,
} from "../services/productService";

import { useCart } from "../context/CartContext";
import "../styles/Menu.css";

function Menu() {
  // Selected category controls which products are displayed.
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Data received from the backend.
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Page status.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  // Load products and categories together.
  async function loadMenu() {
    try {
      setLoading(true);
      setError("");

      const [productData, categoryData] = await Promise.all([
        getProducts(),
        getCategories(),
      ]);

      setProducts(productData);
      setCategories(categoryData);
    } catch (err) {
      console.error("Failed to load menu:", err);
      setError("We couldn't load the menu. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMenu();
  }, []);

  // Create the category filter options.
  const categoryNames = [
    "All",
    ...categories.map((category) => category.name),
  ];

  // Display products matching the selected category.
  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter(
          (product) => product.category === selectedCategory
        );

  // Format product prices in Sri Lankan Rupees.
  function formatPrice(price) {
    return Number(price).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  return (
    <main className="menu-page">


      {/* Main menu and product listing */}
      <section className="menu-products-section" id="menu-products">
        <div className="container">

          {/* Section heading */}
          <div className="menu-section-heading">
            <div>
              <span className="menu-section-label">
                EXPLORE OUR SELECTION
              </span>

              <h2>Find your favourite</h2>

              <p>
                Something familiar or something new.
                The choice is yours.
              </p>
            </div>

            {!loading && !error && (
              <span className="menu-total-count">
                {products.length}{" "}
                {products.length === 1 ? "product" : "products"}
              </span>
            )}
          </div>

          {/* Category filter buttons */}
          {!loading && !error && categories.length > 0 && (
            <div className="menu-filter-area">
              <div
                className="menu-category-list"
                aria-label="Filter products by category"
              >
                {categoryNames.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={
                      selectedCategory === category
                        ? "menu-category-button active"
                        : "menu-category-button"
                    }
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={selectedCategory === category}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="menu-status">
              <Coffee size={30} strokeWidth={1.5} />
              <p>Preparing our menu...</p>
            </div>
          )}

          {/* Error state with retry button */}
          {!loading && error && (
            <div className="menu-status menu-error">
              <p>{error}</p>

              <button
                type="button"
                className="menu-retry-button"
                onClick={loadMenu}
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="menu-status">
              <Coffee size={30} strokeWidth={1.5} />

              <h3>Nothing here just yet</h3>

              <p>
                There are no products available in this category.
                Try choosing another category.
              </p>
            </div>
          )}

          {/* Product listing */}
          {!loading && !error && filteredProducts.length > 0 && (
            <>
              <div className="menu-result-info">
                <span>
                  Showing {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="menu-product-grid">
                {filteredProducts.map((product) => (
                  <article
                    className="menu-product-card"
                    key={product.id}
                  >
                    {/* Product image */}
                    <div className="menu-product-image">
                      <img
                        src={
                          product.image ||
                          "/images/product-placeholder.png"
                        }
                        alt={product.name}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src =
                            "/images/product-placeholder.png";
                        }}
                      />

                      {product.category && (
                        <span className="menu-product-tag">
                          {product.category}
                        </span>
                      )}
                    </div>

                    {/* Product information */}
                    <div className="menu-product-details">
                      <h3>{product.name}</h3>

                      <p>
                        {product.description ||
                          "Freshly prepared with care, just for you."}
                      </p>

                      {/* Price and add-to-cart action */}
                      <div className="menu-product-bottom">
                        <div className="menu-price">
                          <span>Price</span>

                          <strong>
                            Rs. {formatPrice(product.price)}
                          </strong>
                        </div>

                        <button
                          type="button"
                          className="menu-add-button"
                          onClick={() => addToCart(product)}
                          aria-label={`Add ${product.name} to cart`}
                          title={`Add ${product.name} to cart`}
                        >
                          <Plus size={19} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Small closing section */}
      <section className="menu-bottom-section">
        <div className="container menu-bottom-content">
          <div>
            <span className="menu-section-label">
              READY WHEN YOU ARE
            </span>

            <h2>Found something you like?</h2>

            <p>
              Your favourites are only a few clicks away.
            </p>
          </div>

          <Link to="/cart" className="menu-cart-link">
            View your cart
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

    </main>
  );
}

export default Menu;
