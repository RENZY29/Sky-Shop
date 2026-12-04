import { ArrowRight, CalendarDays, Check, LoaderCircle, MapPin, Package, RefreshCw, Star, UserRound, X } from 'lucide-react';
import { orderStatusLabel, orderStatusSteps, peso, reviewKey } from '../lib/formatters.js';
import { resolveProductImage } from '../lib/productImages.js';

export default function OrdersPage({ state, actions }) {
    const {
    myReviews,
    orders,
    ordersError,
    ordersFilter,
    ordersLoading,
    token,
    visibleOrders,
  } = state;
    const {
    goProducts,
    loadOrders,
    openAccount,
    openReviewForm,
    setCancelOrderTarget,
    setOrdersFilter,
    setOrdersOpen,
  } = actions;

  return (
    <>
      <section className="orders-page" aria-labelledby="orders-title">
          <div className="orders-page-heading">
              <div>
                  <div className="eyebrow"><span className="eyebrow-line"></span> YOUR SKYSHOP ACCOUNT</div>
                  <h1 id="orders-title">My <em>orders.</em></h1>
                  <p>See what’s on its way and check the latest status of your purchases.</p>
              </div>
              <button className="secondary-button orders-refresh" type="button" onClick={loadOrders} disabled={ordersLoading}>
                  <RefreshCw size={16} className={ordersLoading ? 'spin-icon' : ''} />
                  Refresh
              </button>
          </div>
          <div className="order-filters" role="tablist" aria-label="Filter orders">
              {[
                ['all', 'All orders'],
                ['active', 'In progress'],
                ['delivered', 'Delivered'],
                ['cancelled', 'Cancelled'],
              ].map(([value, label]) => (
                  <button key={value} type="button" role="tab" aria-selected={ordersFilter === value} className={ordersFilter === value ? 'order-filter active' : 'order-filter'} onClick={() => setOrdersFilter(value)}>
                      {label}
                  </button>
              ))}
          </div>
          {!token ? (
              <div className="orders-empty">
                  <span className="orders-empty-icon"><UserRound size={24} /></span>
                  <h2>Sign in to view your orders.</h2>
                  <p>Your order history is connected to your SkyShop account.</p>
                  <button className="primary-button" type="button" onClick={openAccount}>Sign in <ArrowRight size={16} /></button>
              </div>
          ) : ordersLoading && !orders.length ? (
              <div className="orders-state"><LoaderCircle className="spin-icon" size={22} /> Loading your orders…</div>
          ) : ordersError ? (
              <div className="orders-state orders-error" role="alert">
                  <p>{ordersError}</p>
                  <button type="button" className="secondary-button" onClick={loadOrders}>Try again</button>
              </div>
          ) : visibleOrders.length === 0 ? (
              <div className="orders-empty">
                  <span className="orders-empty-icon"><Package size={24} /></span>
                  <h2>{orders.length ? 'No orders in this section yet.' : 'Your next favorite is waiting.'}</h2>
                  <p>{orders.length ? 'Try another filter to see your order history.' : 'Once you place an order, its status and details will show up here.'}</p>
                  {!orders.length && <button className="primary-button" type="button" onClick={() => { setOrdersOpen(false); goProducts(); }}>Explore the collection <ArrowRight size={16} /></button>}
              </div>
          ) : (
              <div className="orders-list">
                  {visibleOrders.map((order) => {
                    const statusIndex = orderStatusSteps.indexOf(order.status);
                    const fullAddress = [order.shippingAddress?.addressLine1, order.shippingAddress?.addressLine2, order.shippingAddress?.city, order.shippingAddress?.province, order.shippingAddress?.postalCode, order.shippingAddress?.country].filter(Boolean).join(', ');
                    return (
                      <article className="order-card" key={order._id}>
                          <div className="order-card-header">
                              <div>
                                  <span className="order-number-label">ORDER</span>
                                  <h2>#{String(order._id).slice(-8).toUpperCase()}</h2>
                              </div>
                              <span className={`order-status status-${order.status}`}>{orderStatusLabel(order.status)}</span>
                          </div>
                          <div className="order-meta">
                              <span><CalendarDays size={15} /> {order.createdAt ? new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date(order.createdAt)) : 'Date unavailable'}</span>
                              <span>{order.items?.length || 0} item{order.items?.length === 1 ? '' : 's'}</span>
                              <strong>{peso(order.total)}</strong>
                          </div>
                          {order.status === 'cancelled' ? (
                              <div className="order-cancelled-note">This order was cancelled.</div>
                          ) : (
                              <div className="order-tracking" aria-label={`Order status: ${orderStatusLabel(order.status)}`}>
                                  {orderStatusSteps.map((step, index) => (
                                      <div key={step} className={`tracking-step ${statusIndex >= index ? 'is-complete' : ''} ${statusIndex === index ? 'is-current' : ''}`}>
                                          <span className="tracking-dot">{statusIndex > index ? <Check size={12} /> : null}</span>
                                          <span>{orderStatusLabel(step)}</span>
                                      </div>
                                  ))}
                              </div>
                          )}
                          <div className="order-items">
                              {(order.items || []).map((item, index) => (
                                  <div className="order-item" key={`${order._id}-${index}`}>
                                      <img src={resolveProductImage(item.image || item.productId?.image, item.name)} alt={item.name} />
                                      <div className="order-item-copy"><strong>{item.name}</strong><small>Qty {item.quantity}</small>{order.status === 'delivered' && item.productId && (() => { const productId = typeof item.productId === 'object' ? item.productId?._id : item.productId; const existingReview = myReviews[reviewKey(order._id, productId)]; return <button type="button" className="order-review-button" onClick={() => openReviewForm(order, item)}><Star size={13} fill={existingReview ? 'currentColor' : 'none'} />{existingReview ? 'Edit review' : 'Write a review'}</button>; })()}</div>
                                      <b>{peso(item.price * item.quantity)}</b>
                                  </div>
                              ))}
                          </div>
                          <div className="order-card-footer">
                              <span><MapPin size={15} /> {fullAddress || 'Shipping address unavailable'}</span>
                              <span>{order.paymentMethod === 'cash_on_delivery' ? 'Cash on delivery' : order.paymentMethod === 'bank_transfer' ? 'Bank transfer' : 'E-wallet'}</span>
                              {['pending', 'processing'].includes(order.status) && <button type="button" className="order-cancel-button" onClick={() => setCancelOrderTarget(order)}><X size={14} />Cancel order</button>}
                          </div>
                      </article>
                    );
                  })}
              </div>
          )}
      </section>
    </>
  );
}
