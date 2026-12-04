import { ArrowRight, ChevronDown, Headphones, Heart, LoaderCircle, Package, ShieldCheck, ShoppingBag, SlidersHorizontal, Star, Truck } from 'lucide-react';
import { categories } from '../lib/catalog.js';
import { localImage, placeholderImage } from '../lib/productImages.js';
import { peso } from '../lib/formatters.js';

export default function StorefrontPage({ state, actions }) {
    const {
    catalogError,
    catalogLoading,
    catalogSource,
    category,
    currentShopProductsPage,
    page,
    paginatedProducts,
    products,
    shopProductsPageCount,
    shopProductsPageSize,
    sort,
    visibleProducts,
    wishlist,
  } = state;
    const {
    addToCart,
    buyNow,
    changeShopProductsPage,
    goProducts,
    navigatePage,
    openProductDetails,
    reloadProducts,
    setCategory,
    setSearch,
    setShopProductsPage,
    setSort,
    toggleWish,
  } = actions;

  return (
    <>
      <section className="hero-wrap">
          <div className="hero-copy">
              <div className="eyebrow">
                  <span className="eyebrow-line"></span> GOOD FINDS,
                  GOOD FEELS
              </div>
              <h1>
                  Little things.
                  <br />
                  <em>Lovely finds.</em>
              </h1>
              <p className="hero-description">
                  Thoughtful everyday essentials that bring a little
                  more joy to your every day. Go on, find your new
                  favorite.
              </p>
              <div className="hero-actions">
                  <button
                      className="primary-button"
                      onClick={goProducts}
                  >
                      Explore the collection <ArrowRight size={17} />
                  </button>
                  {/* <div className="social-proof">
                      <div className="avatar-stack">
                          <span>J</span>
                          <span>M</span>
                          <span>A</span>
                      </div>
                      <div>
                          <div className="proof-stars">★★★★★</div>
                          <small>Loved by 2,400+ happy shoppers</small>
                      </div>
                  </div> */}
              </div>
              <div className="hero-footnote">
                  <span className="footnote-icon">
                      <Truck size={16} />
                  </span>{" "}
                  Made for everyday. Picked with care.
              </div>
          </div>
          <div className="hero-art">
              <div className="hero-sun"></div>
              <div className="hero-sticker sticker-top">
                  a little
                  <br />
                  something <span>♡</span>
              </div>
              <div className="hero-photo">
                  <img
                      className="hero-cloud-image"
                      src={localImage("hero")}
                      alt=""
                  />
                  <div className="photo-label">
                      <span className="photo-label-dot"></span> THE
                      EVERYDAY EDIT <span>01 / 04</span>
                  </div>
              </div>
              <div className="hero-sticker sticker-bottom">
                  <span className="sparkle-doodle">✳</span>
                  <span>
                      Good things
                      <br />
                      are here.
                  </span>
              </div>
              <div className="hero-orbit"></div>
          </div>
      </section>
      <section className="benefit-strip">
          <div>
              <span className="benefit-icon">
                  <Truck size={18} />
              </span>
              <span>
                  <b>Free shipping</b>
                  <small>On orders ₱1,500+</small>
              </span>
          </div>
          <div>
              <span className="benefit-icon">
                  <ShieldCheck size={18} />
              </span>
              <span>
                  <b>Easy, secure checkout</b>
                  <small>Shop with peace of mind</small>
              </span>
          </div>
          <div>
              <span className="benefit-icon">
                  <Package size={18} />
              </span>
              <span>
                  <b>Packed with care</b>
                  <small>A little joy, delivered</small>
              </span>
          </div>
          <div>
              <span className="benefit-icon">
                  <Headphones size={18} />
              </span>
              <span>
                  <b>Here to help</b>
                  <small>Real people, kind answers</small>
              </span>
          </div>
      </section>

      <section className="shop-section" id="shop">
          <div className="section-heading">
              <div>
                  <div className="eyebrow">
                      <span className="eyebrow-line"></span> YOUR NEXT
                      FAVORITE
                  </div>
                  <h2>
                      {page === 'fashion' ? <>Everyday <em>style.</em></> : page === 'living' ? <>A happier <em>home.</em></> : page === 'accessories' ? <>Little <em>extras.</em></> : page === 'tech' ? <>Everyday <em>tech.</em></> : page === 'new-arrivals' ? <>Fresh <em>finds.</em></> : <>Good things, <em>right this way.</em></>}
                  </h2>
                  <p>{page === 'fashion' ? 'Easy favorites, made to wear and love.' : page === 'living' ? 'Little upgrades for the spaces you call home.' : page === 'accessories' ? 'The finishing touches for your everyday.' : page === 'tech' ? 'Useful tech picks for work, rest, and play.' : page === 'new-arrivals' ? 'The latest finds, freshly added to the store.' : 'Little upgrades for your everyday routine.'}</p>
              </div>
              <a
                  className="text-link"
                  href="#/shop"
                  onClick={(event) => { event.preventDefault(); setSearch(""); navigatePage('shop'); }}
              >
                  See everything <ArrowRight size={16} />
              </a>
          </div>
          <div className="shop-toolbar">
              <div className="category-pills">
                  {categories.map((item) => (
                      <button
                          key={item}
                          className={
                              category === item
                                  ? "category-pill selected"
                                  : "category-pill"
                          }
                          onClick={() => {
                            setCategory(item);
                            setShopProductsPage(1);
                            if (item === 'Fashion') navigatePage('fashion');
                            else if (item === 'Accessories') navigatePage('accessories');
                            else if (item === 'Tech') navigatePage('tech');
                            else if (item === 'Home') navigatePage('living');
                            else if (item === 'All') navigatePage('shop');
                          }}
                      >
                          {item}
                      </button>
                  ))}
              </div>
              <label className="sort-select">
                  <SlidersHorizontal size={15} />
                  <select
                      value={page === 'new-arrivals' ? 'newest' : sort}
                      onChange={(event) => { setSort(event.target.value); setShopProductsPage(1); }}
                      aria-label="Sort products"
                  >
                      {page === 'new-arrivals' ? <option value="newest">Newest first</option> : <option value="featured">Featured</option>}
                      <option value="low">Price: low to high</option>
                      <option value="high">Price: high to low</option>
                      <option value="rating">Top rated</option>
                  </select>
                  <ChevronDown size={14} />
              </label>
          </div>
          {catalogLoading && (
              <div className="api-loading">
                  <LoaderCircle size={17} className="spin-icon" />{" "}
                  Loading products from SkyShop server…
              </div>
          )}
          {catalogSource === "error" && !catalogLoading && (
              <div className="api-fallback" role="alert">
                  Unable to load products from the server.
                  <button onClick={reloadProducts}>Try again</button>
                  <small>{catalogError}</small>
              </div>
          )}
          {catalogSource === "api"
              ? "Server connected"
              : catalogSource === "loading"
                ? "Connecting to server…"
                : "Server offline"}
          <div className="product-grid" id="product-grid">
              {paginatedProducts.map((product) => (
                  <article className="product-card product-card-clickable" key={product._id} tabIndex={0} onClick={() => openProductDetails(product)} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openProductDetails(product); } }} aria-label={`View details for ${product.name}`}>
                      <div
                          className="product-image-wrap"
                          style={{
                              background: product.bg || "#e2efff",
                          }}
                      >
                          <img
                              src={product.image || placeholderImage}
                              alt={product.name}
                              loading="lazy"
                          />
                          <div className="product-tags">
                              {product.tag && (
                                  <span className="product-tag">
                                      {product.tag}
                                  </span>
                              )}
                              {product.oldPrice && (
                                  <span className="sale-tag">SALE</span>
                              )}
                          </div>
                          <button
                              className={
                                  wishlist.includes(product._id)
                                      ? "wish-button wished"
                                      : "wish-button"
                              }
                              onClick={(event) => { event.stopPropagation(); toggleWish(product._id); }}
                              aria-label={
                                  wishlist.includes(product._id)
                                      ? "Remove from wishlist"
                                      : "Add to wishlist"
                              }
                          >
                              <Heart
                                  size={17}
                                  fill={
                                      wishlist.includes(product._id)
                                          ? "currentColor"
                                          : "none"
                                  }
                              />
                          </button>
                      </div>
                      <div className="product-details">
                          <div className="product-category">
                              {product.category}
                          </div>
                          <div className="product-title-row">
                              <h3>{product.name}</h3>
                              <div className="rating">
                                  {Number(product.reviews) > 0 ? <><Star size={12} fill="currentColor" /> {Number(product.rating).toFixed(1)}</> : <span className="rating-new">New</span>}
                              </div>
                          </div>
                          <p className="product-description">
                              {product.description}
                          </p>
                          <div className="price-row">
                              <span className="price">
                                  {peso(product.price)}
                              </span>
                              {product.oldPrice && (
                                  <span className="old-price">
                                      {peso(product.oldPrice)}
                                  </span>
                              )}
                          </div>
                          <small className="stock-note">
                              {product.stock > 0
                                  ? `${product.stock} in stock`
                                  : "Currently unavailable"}
                          </small>
                          <div className="product-card-actions">
                              <button type="button" className="product-card-action-button add-to-bag" disabled={product.stock <= 0} onClick={(event) => { event.stopPropagation(); addToCart(product); }}><ShoppingBag size={14} />Add to bag</button>
                              <button type="button" className="product-card-action-button buy-now" disabled={product.stock <= 0} onClick={(event) => { event.stopPropagation(); buyNow(product); }}><ArrowRight size={14} />Buy now</button>
                          </div>
                      </div>
                  </article>
              ))}
          </div>
          {!catalogLoading &&
              visibleProducts.length === 0 &&
              catalogSource !== "api" && (
                  <div className="empty-state">
                      <span>☁</span>
                      <h3>No finds just yet</h3>
                      <p>
                          Try another search or category. Your next
                          favorite is out there.
                      </p>
                      <button
                          className="primary-button"
                          onClick={() => {
                              setSearch("");
                              setCategory("All");
                              setShopProductsPage(1);
                          }}
                      >
                          Clear filters <ArrowRight size={16} />
                      </button>
                  </div>
              )}
          {!catalogLoading &&
              catalogSource === "api" &&
              products.length > 0 &&
              visibleProducts.length === 0 && (
                  <div className="empty-state">
                      <span>☁</span>
                      <h3>No matching finds</h3>
                      <p>Try another search or category.</p>
                      <button
                          className="primary-button"
                          onClick={() => {
                              setSearch("");
                              setCategory("All");
                              setShopProductsPage(1);
                          }}
                      >
                          Clear filters <ArrowRight size={16} />
                      </button>
                  </div>
              )}
          {!catalogLoading && visibleProducts.length > shopProductsPageSize && <nav className="store-pagination" aria-label="Product pages"><span>Showing {(currentShopProductsPage - 1) * shopProductsPageSize + 1}–{Math.min(currentShopProductsPage * shopProductsPageSize, visibleProducts.length)} of {visibleProducts.length} products</span><div><button type="button" className="secondary-button" onClick={() => changeShopProductsPage(currentShopProductsPage - 1)} disabled={currentShopProductsPage <= 1}>Previous</button><span className="store-pagination-page">Page {currentShopProductsPage} of {shopProductsPageCount}</span><button type="button" className="secondary-button" onClick={() => changeShopProductsPage(currentShopProductsPage + 1)} disabled={currentShopProductsPage >= shopProductsPageCount}>Next</button></div></nav>}
          <div className="collection-note">
              <span className="note-star">✳</span>
              <span>
                  <b>Good taste. No guesswork.</b>
                  <small>
                      Small-batch finds and everyday favorites, all in
                      one happy place.
                  </small>
              </span>
              <button
                  onClick={() => navigatePage('story')}
              >
                  A little more about us <ArrowRight size={15} />
              </button>
          </div>
      </section>
    </>
  );
}
