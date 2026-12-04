
import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
} from "lucide-react";

import "../styles/Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });

  const [feedback, setFeedback] = useState("");

  // Update form values.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setFeedback("");
  }

  // Handle demo form submission.
  function handleSubmit(event) {
    event.preventDefault();

    setFeedback(
      "Thank you! Your message has been received in this demo."
    );

    setFormData({
      name: "",
      phone: "",
      email: "",
      subject: "",
      message: "",
    });
  }

  return (
    <main className="contact-page">
      <div className="container contact-layout">

        {/* LEFT SIDE - CONTACT DETAILS */}
        <section className="contact-details">

          <span className="contact-label">GET IN TOUCH</span>

          <h1>Contact Us</h1>

          <p className="contact-description">
            We'd love to hear from you. Whether you have a question
            about our coffee, menu or your order, feel free to
            get in touch.
          </p>

          <div className="contact-detail-list">

            {/* Address */}
            <div className="contact-detail-item">
              <div className="contact-detail-icon">
                <MapPin size={20} />
              </div>

              <div>
                <h3>Visit Us</h3>
                <p>Add your coffee shop address here.</p>
              </div>
            </div>

            {/* Phone */}
            <div className="contact-detail-item">
              <div className="contact-detail-icon">
                <Phone size={20} />
              </div>

              <div>
                <h3>Call Us</h3>
                <p>Add your telephone number here.</p>
              </div>
            </div>

            {/* Email */}
            <div className="contact-detail-item">
              <div className="contact-detail-icon">
                <Mail size={20} />
              </div>

              <div>
                <h3>Email Us</h3>
                <p>Add your CAFFORA email address here.</p>
              </div>
            </div>

            {/* Opening hours */}
            <div className="contact-detail-item">
              <div className="contact-detail-icon">
                <Clock size={20} />
              </div>

              <div>
                <h3>Opening Hours</h3>
                <p>Add your actual opening hours here.</p>
              </div>
            </div>

          </div>
        </section>

        {/* RIGHT SIDE - CONTACT FORM */}
        <section className="contact-form-section">

          <div className="contact-form-heading">
            <span className="contact-label">WE'RE LISTENING</span>

            <h2>Send Us a Message</h2>

            <p>
              Have something to ask or share? Write to us
              using the form below.
            </p>
          </div>

          <form
            className="contact-form"
            onSubmit={handleSubmit}
          >

            {/* Name and phone */}
            <div className="contact-form-row">

              <div className="contact-field">
                <label htmlFor="contact-name">
                  Your Name <span>*</span>
                </label>

                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="Full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-phone">
                  Phone Number <span>*</span>
                </label>

                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  placeholder="Phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  maxLength={20}
                />
              </div>

            </div>

            {/* Email */}
            <div className="contact-field">
              <label htmlFor="contact-email">
                Email Address
              </label>

              <input
                id="contact-email"
                name="email"
                type="email"
                placeholder="Email address (optional)"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            {/* Subject */}
            <div className="contact-field">
              <label htmlFor="contact-subject">
                Subject
              </label>

              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="What is this about?"
                value={formData.subject}
                onChange={handleChange}
                maxLength={150}
              />
            </div>

            {/* Message */}
            <div className="contact-field">
              <label htmlFor="contact-message">
                Your Message <span>*</span>
              </label>

              <textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Write your message here..."
                value={formData.message}
                onChange={handleChange}
                required
                maxLength={2000}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="contact-submit"
            >
              Send Message
              <Send size={16} />
            </button>

            {feedback && (
              <p className="contact-feedback" role="status">
                {feedback}
              </p>
            )}

          </form>
        </section>

      </div>
    </main>
  );
}

export default Contact;
