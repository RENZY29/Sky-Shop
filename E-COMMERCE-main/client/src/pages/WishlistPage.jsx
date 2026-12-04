import { ArrowRight, Heart, X } from 'lucide-react';
import { peso } from '../lib/formatters.js';
import { placeholderImage } from '../lib/productImages.js';

export default function WishlistPage({ state, actions }) {
    const {
    savedProducts,
  } = state;
    const {
    navigatePage,
    openProductDetails,
    toggleWish,
  } = actions;

  return (
    <>
      <section className="wishlist-page" aria-labelledby="wishlist-title">
          <div className="settings-page-heading"><span className="eyebrow"><span className="eyebrow-line" /> YOUR SAVED FINDS</span><h1 id="wishlist-title">My <em>wishlist.</em></h1><p>{savedProducts.length ? `${savedProducts.length} saved item${savedProducts.length === 1 ? '' : 's'} for later.` : 'Keep the things you love close.'}</p></div>
          <div className="wishlist-page-content">
              {savedProducts.length ? <div className="wishlist-page-list">{savedProducts.map((product) => <article className="settings-wishlist-item" key={product._id}>
                  <button type="button" className="settings-wishlist-product" onClick={() => openProductDetails(product)}><img src={product.image || placeholderImage} alt="" /><span><strong>{product.name}</strong><small>{product.category} · {peso(product.price)}</small></span></button>
                  <button type="button" className="settings-wishlist-remove" onClick={() => toggleWish(product._id)} aria-label={`Remove ${product.name} from wishlist`}><X size={17} /></button>
              </article>)}</div> : <div className="settings-wishlist-empty"><Heart size={24} /><span>Your wishlist is empty. Save products with the heart icon while browsing.</span><button type="button" className="secondary-button" onClick={() => navigatePage('shop')}>Browse products <ArrowRight size={15} /></button></div>}
          </div>
      </section>
    </>
  );
}
