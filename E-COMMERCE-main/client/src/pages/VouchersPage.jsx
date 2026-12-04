import { ArrowRight, LoaderCircle, Tag } from 'lucide-react';
import { peso } from '../lib/formatters.js';

export default function VouchersPage({ state, actions }) {
    const {
    availableCoupons,
    availableCouponsError,
    availableCouponsLoading,
  } = state;
    const {
    copyVoucherCode,
    loadAvailableCoupons,
    navigatePage,
  } = actions;

  return (
    <>
      <section className="vouchers-page" aria-labelledby="vouchers-title">
          <div className="vouchers-heading">
              <span className="eyebrow"><span className="eyebrow-line" /> A LITTLE THANK-YOU</span>
              <h1 id="vouchers-title">Good finds, <em>better deals.</em></h1>
              <p>Browse active voucher codes and enter one at checkout to save on your order.</p>
          </div>
          {availableCouponsLoading ? (
            <div className="vouchers-state"><LoaderCircle size={22} className="spin-icon" /> Finding your available offers…</div>
          ) : availableCouponsError ? (
            <div className="vouchers-state vouchers-error" role="alert"><p>{availableCouponsError}</p><button className="secondary-button" type="button" onClick={loadAvailableCoupons}>Try again</button></div>
          ) : availableCoupons.length ? (
            <div className="voucher-grid">
              {availableCoupons.map((coupon) => (
                <article className="voucher-card" key={coupon._id}>
                  <div className="voucher-card-top"><span className="voucher-icon"><Tag size={18} /></span><span>AVAILABLE NOW</span></div>
                  <strong className="voucher-value">{coupon.type === 'percentage' ? `${coupon.value}% off` : `${peso(coupon.value)} off`}</strong>
                  <p className="voucher-description">{coupon.minimumSubtotal ? `On orders of ${peso(coupon.minimumSubtotal)} or more` : 'A little something off your order'}{coupon.type === 'percentage' && coupon.maxDiscount != null ? ` · up to ${peso(coupon.maxDiscount)}` : ''}</p>
                  <div className="voucher-code-row"><span>{coupon.code}</span><button type="button" onClick={() => copyVoucherCode(coupon.code)}>Copy code</button></div>
                  {coupon.expiresAt && <small className="voucher-expiry">Valid until {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date(coupon.expiresAt))}</small>}
                </article>
              ))}
            </div>
          ) : (
            <div className="vouchers-empty"><span className="voucher-icon"><Tag size={21} /></span><h2>No vouchers available right now</h2><p>Check back soon for a little extra off your next favorite.</p><button type="button" className="primary-button" onClick={() => navigatePage('shop')}>Explore the collection <ArrowRight size={16} /></button></div>
          )}
      </section>
    </>
  );
}
