export default function SiteFooter({ actions }) {
    const {
    setOrdersOpen,
    setPage,
  } = actions;

  return (
    <>
      <footer className="site-footer">
          <a className="brand" href="#top" onClick={() => { setOrdersOpen(false); setPage('landing'); }}>
              <span className="brand-mark">
                  <span></span>
                  <span></span>
                  <span></span>
              </span>
              <span>
                  skyshop<span className="brand-period">.</span>
              </span>
          </a>
          <span>Little things, lovely finds. © 2026 SkyShop.</span>
          <div>
              <a href="#/shop" onClick={() => { setOrdersOpen(false); setPage('shop'); }}>Shop</a>
              <a href="#/story" onClick={() => { setOrdersOpen(false); setPage('story'); }}>Our story</a>
              <a href="mailto:hello@skyshop.example">Contact</a>
          </div>
      </footer>
    </>
  );
}
