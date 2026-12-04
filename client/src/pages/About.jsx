
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Coffee,
  Heart,
  Leaf,
} from "lucide-react";

import "../styles/About.css";

function About() {
  // The values that describe the CAFFORA experience.
  const values = [
    {
      icon: Coffee,
      title: "Coffee made with care",
      description:
        "A good cup is all about the little details. We believe in taking the time to prepare every drink with care.",
    },
    {
      icon: Heart,
      title: "A place to feel welcome",
      description:
        "Whether you're meeting someone or enjoying a quiet break, CAFFORA is a place to feel comfortable.",
    },
    {
      icon: Leaf,
      title: "Simple things, done well",
      description:
        "We focus on familiar flavours, enjoyable combinations and thoughtfully prepared drinks and treats.",
    },
  ];

  return (
    <main className="about-page">

      {/* Page introduction */}
      <section className="about-intro">
        <div className="container">
          <div className="about-intro-content">

            <span className="about-eyebrow">
              A LITTLE ABOUT US
            </span>

            <h1>
              Coffee brings us together.
              <br />
              The moments make it special.
            </h1>

            <p>
              At CAFFORA, we believe a coffee break can be
              more than just a drink. It's a chance to pause,
              enjoy something good and make time for yourself.
            </p>

          </div>
        </div>
      </section>

      {/* Brand story */}
      <section className="about-story">
        <div className="container about-story-grid">

          {/* Story photograph */}
          <div className="about-story-image">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTH1DKCdpKvMW0HxixPnpUPtZnJDhu7Bsqq-OBUreSKKA&s=10"
              alt="Coffee being prepared on a cafe table"
              loading="lazy"
            />
          </div>

          {/* Story text */}
          <div className="about-story-content">

            <span className="about-section-label">
              OUR STORY
            </span>

            <h2>
              Built around a simple love for coffee.
            </h2>

            <p>
              CAFFORA started with a simple idea: create a
              coffee shop experience where good drinks and
              comfortable moments come together.
            </p>

            <p>
              From familiar espresso favourites to refreshing
              cold drinks and something sweet on the side,
              our menu is made for different tastes and
              different moments throughout the day.
            </p>

            <p>
              Whether it's your usual morning coffee or
              something new you've been meaning to try,
              there's always something waiting for you.
            </p>

            <Link to="/menu" className="about-text-link">
              Take a look at our menu
              <ArrowRight size={17} />
            </Link>

          </div>
        </div>
      </section>

      {/* Brand values */}
      <section className="about-values">
        <div className="container">

          <div className="about-section-heading">
            <span className="about-section-label">
              WHAT WE BELIEVE IN
            </span>

            <h2>The things that matter to us.</h2>

            <p>
              It's not just about what's in the cup.
              It's about the experience around it.
            </p>
          </div>

          <div className="about-values-grid">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <article
                  className="about-value-card"
                  key={value.title}
                >
                  {/* Small number gives each value its own identity */}
                  <div className="about-value-top">
                    <span className="about-value-number">
                      0{index + 1}
                    </span>

                    <div className="about-value-icon">
                      <Icon
                        size={23}
                        strokeWidth={1.5}
                      />
                    </div>
                  </div>

                  <h3>{value.title}</h3>

                  <p>{value.description}</p>
                </article>
              );
            })}
          </div>

        </div>
      </section>

      {/* Closing section */}
      <section className="about-closing">
        <div className="container about-closing-content">

          <div className="about-closing-text">
            <span className="about-section-label">
              COME FIND YOUR FAVOURITE
            </span>

            <h2>
              There's always time for a good coffee.
            </h2>

            <p>
              Explore the CAFFORA menu and find something
              you'll enjoy.
            </p>
          </div>

          <Link to="/menu" className="about-closing-link">
            Explore our menu
            <ArrowRight size={17} />
          </Link>

        </div>
      </section>

    </main>
  );
}

export default About;
