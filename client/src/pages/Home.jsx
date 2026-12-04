
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Plus,
  Coffee,
  Leaf,
  Heart,
  Clock3,
  ChevronDown,
} from "lucide-react";

import { getProducts } from "../services/productService";
import { useCart } from "../context/CartContext";

import "../styles/Home.css";

// Homepage content
const categories = [
  {
    number: "01",
    name: "Coffee",
    description: "Your everyday cup, made a little better.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnHoF_YlXd3j-QR8dHzoxUt5cbswW3f_0DBy3a07iRNA&s=10",
  },
  {
    number: "02",
    name: "Cold Drinks",
    description: "Something cool for slower afternoons.",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=900&auto=format&fit=crop&q=85",
  },
  {
    number: "03",
    name: "Desserts",
    description: "A sweet little companion to your coffee.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPDfS79GLOHwbMa_K8G1D3QWJ95l9ONCz-sces5WBMHg&s=10",
  },
  {
    number: "04",
    name: "Our Specials",
    description: "A few things worth discovering.",
    image:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=900&auto=format&fit=crop&q=85",
  },
];

const values = [
  {
    icon: Coffee,
    title: "Made with care",
    description:
      "Good coffee deserves attention. We focus on the little details that make each cup enjoyable.",
  },
  {
    icon: Leaf,
    title: "Fresh choices",
    description:
      "From familiar favourites to something new, there is always something to explore.",
  },
  {
    icon: Heart,
    title: "A place to pause",
    description:
      "A coffee break, a conversation, or a quiet moment. Make a little time for yourself.",
  },
  {
    icon: Clock3,
    title: "Simple ordering",
    description:
      "Browse the menu, choose your favourites, and follow your order online.",
  },
];

const faqs = [
  {
    question: "How can I place an order?",
    answer:
      "Browse the menu, add your chosen items to your cart, and continue to checkout. You can follow your order through your customer account.",
  },
  {
    question: "Can I choose takeaway or dine-in?",
    answer:
      "Yes. The available order types include takeaway, dine-in, and pre-order. You can select your preference during checkout.",
  },
  {
    question: "How can I check my order status?",
    answer:
      "Sign in to your customer account and visit My Orders to view your order history and the latest order status.",
  },
  {
    question: "Which payment method is available?",
    answer:
      "CAFFORA currently supports cash payment. The cashier records the payment when your order is ready.",
  },
];

function Home() {
  const { addToCart } = useCart();

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  // Load featured products from the backend
  async function loadFeaturedProducts() {
    try {
      setLoading(true);
      setError("");

      const products = await getProducts({ featured: true });
      setFeaturedProducts(products || []);
    } catch (err) {
      console.error("Failed to load featured products:", err);
      setError("Our featured menu is unavailable right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  // Format prices in Sri Lankan currency style
  function formatPrice(price) {
    return Number(price || 0).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  // Use a fallback image if a product or section image fails
  function handleImageError(event) {
    event.currentTarget.onerror = null;
    event.currentTarget.src =
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&auto=format&fit=crop&q=80";
  }

  return (
    <main className="home-page">

      {/* Small announcement strip */}
      <div className="home-announcement">
        <p>GOOD COFFEE, MADE FOR EVERYDAY MOMENTS.</p>

        <Link to="/menu">
          Explore our menu <ArrowRight size={14} />
        </Link>
      </div>

      {/* Main hero */}
      <section className="home-hero">
        <div className="home-hero-photo">
          <img
            src="https://media.istockphoto.com/id/489377142/photo/white-cup-with-coffee-beans-on-dark-background.jpg?s=612x612&w=0&k=20&c=UZvTyckcO1yCxS4Tjd9yF208djXfrbSA-7vsad7CRUE="
            alt="Freshly prepared coffee on a cafe table"
            onError={handleImageError}
          />
        </div>

        <div className="home-hero-shade" />

        <div className="home-hero-inner container">
          <div className="home-hero-copy">
            <span className="home-kicker">
              A COFFEE PLACE TO CALL YOUR OWN
            </span>

            <h1>
              Find your
              <br />
              <em>kind of coffee.</em>
            </h1>

            <p>
              A familiar favourite or something new to try.
              Take a moment, settle in, and enjoy something
              made with care.
            </p>

            <div className="home-hero-links">
              <Link to="/menu" className="home-button home-button-cream">
                Explore the menu
                <ArrowRight size={17} />
              </Link>

              <Link to="/about" className="home-underlined-link">
                A little about us
              </Link>
            </div>
          </div>

          <div className="home-hero-caption">
            <span />
            YOUR EVERYDAY COFFEE PLACE
          </div>
        </div>
      </section>

      {/* Introductory brand statement */}
      <section className="home-introduction">
        <div className="container home-introduction-inner">
          <span className="home-kicker home-kicker-dark">
            THE CAFFORA WAY
          </span>

          <p>
            Not every moment needs a reason.
            <span> Sometimes, a good cup of coffee is enough.</span>
          </p>

          <div className="home-introduction-note">
            Good drinks. Familiar faces. A little time for yourself.
          </div>
        </div>
      </section>

      {/* Menu categories */}
      <section className="home-menu-section">
        <div className="container">
          <div className="home-section-top">
            <div>
              <span className="home-kicker home-kicker-dark">
                TAKE A LOOK AROUND
              </span>

              <h2>
                Something for
                <br />
                <em>every kind of day.</em>
              </h2>
            </div>

            <div className="home-section-aside">
              <p>
                From a morning coffee to an afternoon treat,
                find something that feels just right.
              </p>

              <Link to="/menu" className="home-text-link">
                View the full menu <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="home-category-grid">
            {categories.map((category, index) => (
              <Link
                to="/menu"
                className={`home-category home-category-${index + 1}`}
                key={category.name}
              >
                <div className="home-category-photo">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    onError={handleImageError}
                  />

                  <span className="home-category-number">
                    {category.number}
                  </span>

                  <span className="home-category-arrow">
                    <ArrowRight size={19} />
                  </span>
                </div>

                <div className="home-category-caption">
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="home-featured-section">
        <div className="container">
          <div className="home-featured-heading">
            <div>
              <span className="home-kicker home-kicker-dark">
                FROM OUR MENU
              </span>

              <h2>
                Worth coming
                <br />
                <em>back for.</em>
              </h2>
            </div>

            <p>
              A few of our favourites. Take a closer look
              and find your next regular order.
            </p>
          </div>

          {loading && (
            <div className="home-product-message">
              <Coffee size={23} />
              <p>Loading our favourites...</p>
            </div>
          )}

          {!loading && error && (
            <div className="home-product-message">
              <p>{error}</p>

              <button
                type="button"
                className="home-button home-button-dark"
                onClick={loadFeaturedProducts}
              >
                Try again
              </button>
            </div>
          )}

          {!loading &&
            !error &&
            featuredProducts.length === 0 && (
              <div className="home-product-message">
                <p>
                  There are no featured items at the moment.
                  Explore our full menu instead.
                </p>

                <Link
                  to="/menu"
                  className="home-button home-button-dark"
                >
                  Browse menu <ArrowRight size={16} />
                </Link>
              </div>
            )}

          {!loading &&
            !error &&
            featuredProducts.length > 0 && (
              <div className="home-featured-grid">
                {featuredProducts.slice(0, 3).map((product) => (
                  <article
                    className="home-product"
                    key={product.id}
                  >
                    <Link
                      to="/menu"
                      className="home-product-photo"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        onError={handleImageError}
                      />

                      <span className="home-product-view">
                        Explore <ArrowRight size={15} />
                      </span>
                    </Link>

                    <div className="home-product-details">
                      <div className="home-product-heading">
                        <div>
                          <span className="home-product-category">
                            {product.category || "CAFFORA MENU"}
                          </span>

                          <h3>{product.name}</h3>
                        </div>

                        <strong>
                          Rs. {formatPrice(product.price)}
                        </strong>
                      </div>

                      <p>
                        {product.description ||
                          "A CAFFORA favourite, prepared with care."}
                      </p>

                      <button
                        type="button"
                        className="home-product-add"
                        onClick={() => addToCart(product)}
                      >
                        <Plus size={16} />
                        Add to cart
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

          <div className="home-featured-footer">
            <Link to="/menu" className="home-button home-button-dark">
              Discover the whole menu
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Brand story */}
      <section className="home-story-section">
        <div className="home-story-image">
          <img
            src="https://www.coffeedesk.com/blog/wp-content/uploads/2021/06/49556774456_2f150ebf50_k-1920x1282.jpg"
            alt="Warm and welcoming coffee shop interior"
            loading="lazy"
            onError={handleImageError}
          />
        </div>

        <div className="home-story-copy">
          <span className="home-kicker">
            A PLACE TO SLOW DOWN
          </span>

          <h2>
            Coffee is the
            <br />
            <em>easy part.</em>
          </h2>

          <p>
            What matters just as much is how a place makes
            you feel. The familiar surroundings, the small
            details, and the chance to take a break from
            everything else.
          </p>

          <p>
            That's the experience we want CAFFORA to be
            known for: simple, welcoming, and always worth
            coming back to.
          </p>

          <Link to="/about" className="home-story-link">
            Get to know CAFFORA <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Brand values */}
      <section className="home-values-section">
        <div className="container">
          <div className="home-values-heading">
            <span className="home-kicker home-kicker-dark">
              THE LITTLE DETAILS
            </span>

            <h2>
              It's all in
              <br />
              <em>the experience.</em>
            </h2>
          </div>

          <div className="home-values-list">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <article
                  className="home-value"
                  key={value.title}
                >
                  <span className="home-value-number">
                    0{index + 1}
                  </span>

                  <div className="home-value-icon">
                    <Icon size={22} strokeWidth={1.5} />
                  </div>

                  <div className="home-value-copy">
                    <h3>{value.title}</h3>
                    <p>{value.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Frequently asked questions */}
      <section className="home-faq-section">
        <div className="container home-faq-layout">
          <div className="home-faq-intro">
            <span className="home-kicker home-kicker-dark">
              A FEW HELPFUL DETAILS
            </span>

            <h2>
              Before you
              <br />
              <em>place an order.</em>
            </h2>

            <p>
              Here are some quick answers to help you
              get started with CAFFORA.
            </p>

            <Link to="/contact" className="home-text-link">
              Need more help? Contact us
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="home-faq-list">
            {faqs.map((faq, index) => (
              <article
                className={`home-faq-item ${
                  openFaq === index ? "is-open" : ""
                }`}
                key={faq.question}
              >
                <button
                  type="button"
                  className="home-faq-question"
                  onClick={() =>
                    setOpenFaq(
                      openFaq === index ? -1 : index
                    )
                  }
                  aria-expanded={openFaq === index}
                >
                  <span>{faq.question}</span>

                  <ChevronDown size={19} />
                </button>

                {openFaq === index && (
                  <p className="home-faq-answer">
                    {faq.answer}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="home-closing-section">
        <div className="home-closing-photo">
          <img
            src="https://png.pngtree.com/thumb_back/fh260/background/20230411/pngtree-coffee-beans-coffee-plant-background-vintage-poster-image_2267692.jpg"
            alt="A cup of coffee ready to enjoy"
            loading="lazy"
            onError={handleImageError}
          />
        </div>

        <div className="home-closing-overlay" />

        <div className="home-closing-content">
          <span className="home-kicker">
            MAKE A LITTLE TIME FOR YOURSELF
          </span>

          <h2>
            Your next good
            <br />
            cup is waiting.
          </h2>

          <Link to="/menu" className="home-button home-button-cream">
            Find your favourite
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
