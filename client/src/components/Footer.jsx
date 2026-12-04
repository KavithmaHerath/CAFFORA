
import { Link } from "react-router-dom";
import { Coffee, MapPin, Phone, Mail } from "lucide-react";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">

        <div className="footer-about">
          <Link to="/" className="brand footer-brand">
            <Coffee size={27} />
            <span>
              CAFFORA
            </span>
          </Link>

          <p className="footer-description">
            Your favourite place for freshly brewed coffee,
            delicious treats and good moments.
            Made with care, served with warmth.
          </p>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/menu">Our Menu</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h3>Customer Support</h3>
          <Link to="/orders">My Orders</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/contact">Help & Support</Link>
        </div>

        <div className="footer-column footer-contact">
          <h3>Get in Touch</h3>

          <p>
            <MapPin size={17} />
            <span>Negombo, Sri Lanka</span>
          </p>

          <p>
            <Phone size={17} />
            <a href="tel:+947XXXXXXXX">+94 7X XXX XXXX</a>
          </p>

          <p>
            <Mail size={17} />
            <a href="mailto:hello@CAFFORA.lk">
              hello@CAFFORA.lk
            </a>
          </p>
        </div>

      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p>© {new Date().getFullYear()} CAFFORA. All rights reserved.</p>
          <p>Good coffee. Good moments.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
