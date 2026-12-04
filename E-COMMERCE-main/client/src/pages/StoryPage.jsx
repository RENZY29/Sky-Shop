import { ArrowRight } from 'lucide-react';

export default function StoryPage({ actions }) {
    const {
    navigatePage,
    showNotice,
  } = actions;

  return (
    <>
      <section className="story-section" id="story">
          <div className="story-visual">
              <span className="story-bubble">
                  picked
                  <br />
                  with ♡
              </span>
          </div>
          <div className="story-copy">
              <div className="eyebrow">
                  <span className="eyebrow-line"></span> OUR STORY
              </div>
              <h2>
                  A little joy,
                  <br />
                  <em>thoughtfully chosen.</em>
              </h2>
              <p>
                  SkyShop began with a simple thought: everyday things
                  deserve a little more care. The pieces we use, wear,
                  and keep around us can make an ordinary day feel
                  brighter.
              </p>
              <p>
                  So we bring useful, lovely finds together in one
                  easy place—from personal style and home comforts to
                  handy little tech. We look for things that feel good
                  to use and easy to make your own.
              </p>
              <p>Good finds, clear choices, and a little joy in every order. That’s the kind of shopping we want SkyShop to be.</p>
              <button
                  className="secondary-button"
                  onClick={() => navigatePage('shop')}
              >
                  Explore our finds <ArrowRight size={16} />
              </button>
          </div>
      </section>
      <section className="story-values-section" aria-labelledby="story-values-title">
          <div className="story-values-heading"><span className="eyebrow"><span className="eyebrow-line" /> THE SKYSHOP WAY</span><h2 id="story-values-title">Thoughtful in the little things.</h2><p>Every part of the experience should feel simple, useful, and cared for.</p></div>
          <div className="story-values-grid">
              <article><span>01</span><h3>Useful by nature</h3><p>Everyday favorites that have a place in your routine, not just on a shelf.</p></article>
              <article><span>02</span><h3>Easy to choose</h3><p>A considered mix of style, home, and tech finds in one friendly shop.</p></article>
              <article><span>03</span><h3>Packed with care</h3><p>From browsing to delivery, we want the small details to feel just right.</p></article>
          </div>
      </section>
      <section className="newsletter">
          <div className="newsletter-spark">✳</div>
          <div>
              <div className="eyebrow">A LITTLE NOTE IN YOUR INBOX</div>
              <h2>
                  Good things come to <em>those who subscribe.</em>
              </h2>
              <p>
                  Fresh finds, little perks, and the occasional happy
                  surprise.
              </p>
          </div>
          <form
              onSubmit={(event) => {
                  event.preventDefault();
                  showNotice(
                      "Newsletter subscription is a frontend demo for now.",
                  );
                  event.currentTarget.reset();
              }}
          >
              <input
                  type="email"
                  placeholder="Your email address"
                  aria-label="Email address"
                  required
              />
              <button type="submit" aria-label="Subscribe">
                  <ArrowRight size={19} />
              </button>
          </form>
      </section>
    </>
  );
}
