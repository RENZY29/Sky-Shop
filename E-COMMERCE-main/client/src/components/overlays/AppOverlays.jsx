import { ArrowRight, Check, Heart, LoaderCircle, LockKeyhole, LogOut, Minus, Plus, Save, ShoppingBag, Star, Tag, Truck, UserRound, X } from 'lucide-react';
import { peso } from '../../lib/formatters.js';
import { placeholderImage } from '../../lib/productImages.js';

export default function AppOverlays({ toast, logout, cancelOrder, account, checkout, review, productDetail, cart }) {
  const {
    notice,
    setNotice,
  } = toast;
  const {
    logoutConfirmOpen,
    setLogoutConfirmOpen,
    signOut,
  } = logout;
  const {
    cancelCustomerOrder,
    cancelOrderTarget,
    cancellingOrderId,
    setCancelOrderTarget,
  } = cancelOrder;
  const {
    accountOpen,
    accountSection,
    authForm,
    authLoading,
    authMode,
    catalogSource,
    changeAccountPassword,
    handleAuthSubmit,
    passwordForm,
    passwordSaving,
    profileForm,
    profileSaving,
    requestSignOut,
    saveAccountProfile,
    setAccountOpen,
    setAccountSection,
    setAuthForm,
    setAuthMode,
    setPasswordForm,
    setProfileForm,
    user,
  } = account;
  const {
    appliedCoupon,
    applyCheckoutCoupon,
    checkoutDiscount,
    checkoutForm,
    checkoutItems,
    checkoutLoading,
    checkoutOpen,
    checkoutShippingFee,
    checkoutSubtotal,
    checkoutTotal,
    closeCheckout,
    couponApplying,
    couponCodeInput,
    couponError,
    handleCheckoutSubmit,
    setAppliedCoupon,
    setCheckoutForm,
    setCouponCodeInput,
    setCouponError,
  } = checkout;
  const {
    reviewForm,
    reviewSaving,
    reviewTarget,
    setReviewForm,
    setReviewTarget,
    submitProductReview,
  } = review;
  const {
    addToCart,
    buyNow,
    closeProductDetails,
    detailAddableStock,
    detailError,
    detailImageIndex,
    detailImages,
    detailLoading,
    detailProduct,
    detailQuantity,
    detailReviews,
    detailStock,
    setDetailImageIndex,
    setDetailQuantity,
    toggleWish,
    wishlist,
  } = productDetail;
  const {
    cartCount,
    cartItems,
    cartOpen,
    changeQty,
    goProducts,
    setCartOpen,
    setCartQuantity,
    startCheckout,
    subtotal,
  } = cart;
  return (
    <>
      {notice && (
          <div className="toast" role="status">
              <span className="toast-check">
                  <Check size={15} />
              </span>
              {notice}
              <button
                  onClick={() => setNotice("")}
                  aria-label="Dismiss notification"
              >
                  <X size={15} />
              </button>
          </div>
      )}

      {logoutConfirmOpen && (
          <div className="modal-backdrop logout-confirm-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setLogoutConfirmOpen(false); }}>
              <section className="form-modal logout-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title">
                  <span className="logout-confirm-icon"><LogOut size={22} /></span>
                  <h2 id="logout-confirm-title">Log out of SkyShop?</h2>
                  <p>You can sign in again anytime to access your account and orders.</p>
                  <div><button className="secondary-button" type="button" onClick={() => setLogoutConfirmOpen(false)}>Stay signed in</button><button className="logout-confirm-action" type="button" onClick={signOut}>Log out</button></div>
              </section>
          </div>
      )}

      {cancelOrderTarget && (
          <div className="modal-backdrop order-cancel-confirm-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && cancellingOrderId !== cancelOrderTarget._id) setCancelOrderTarget(null); }}>
              <section className="form-modal logout-confirm-modal order-cancel-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="cancel-order-title">
                  <span className="order-cancel-confirm-icon"><X size={22} /></span>
                  <span className="eyebrow">ORDER #{String(cancelOrderTarget._id).slice(-8).toUpperCase()}</span>
                  <h2 id="cancel-order-title">Cancel this order?</h2>
                  <p>Your order will be cancelled and its items returned to stock. You can’t undo this action.</p>
                  <div><button className="secondary-button" type="button" disabled={cancellingOrderId === cancelOrderTarget._id} onClick={() => setCancelOrderTarget(null)}>Keep order</button><button className="logout-confirm-action" type="button" disabled={cancellingOrderId === cancelOrderTarget._id} onClick={() => cancelCustomerOrder(cancelOrderTarget)}>{cancellingOrderId === cancelOrderTarget._id ? <><LoaderCircle size={16} className="spin-icon" /> Cancelling…</> : 'Yes, cancel order'}</button></div>
              </section>
          </div>
      )}

      {accountOpen && (
          <div
              className="modal-backdrop"
              onClick={() => setAccountOpen(false)}
          >
              <section
                  className="form-modal account-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="account-title"
                  onClick={(event) => event.stopPropagation()}
              >
                  <div className="modal-heading">
                      <div>
                          <span className="eyebrow">
                              YOUR SKYSHOP ACCOUNT
                          </span>
                          <h2 id="account-title">
                              {user
                                  ? `Hello, ${user.firstName}!`
                                  : authMode === "login"
                                    ? "Welcome back."
                                    : "Join the good finds."}
                          </h2>
                          <p>
                              {user
                                  ? "Your account is connected to the SkyShop server."
                                  : authMode === "login"
                                    ? "Sign in to sync your bag and place an order."
                                    : "Create an account to save your cart and check out."}
                          </p>
                      </div>
                      <button
                          className="icon-button"
                          onClick={() => setAccountOpen(false)}
                          aria-label="Close account dialog"
                      >
                          <X size={20} />
                      </button>
                  </div>
                  {user ? (
                      <div className="signed-in-panel">
                          <div className="signed-user-icon">
                              <UserRound size={25} />
                          </div>
                          <strong>
                              {user.firstName} {user.lastName}
                          </strong>
                          <span>{user.email}</span>
                          <div className="account-settings-tabs" role="tablist" aria-label="Account settings">
                              <button type="button" role="tab" aria-selected={accountSection === 'profile'} className={accountSection === 'profile' ? 'active' : ''} onClick={() => setAccountSection('profile')}>Personal information</button>
                              <button type="button" role="tab" aria-selected={accountSection === 'password'} className={accountSection === 'password' ? 'active' : ''} onClick={() => setAccountSection('password')}>Change password</button>
                          </div>
                          {accountSection === 'profile' ? (
                              <form className="modal-form account-settings-form" onSubmit={saveAccountProfile}>
                                  <div className="form-grid two-columns">
                                      <label>First name<input autoComplete="given-name" required maxLength={80} value={profileForm.firstName} onChange={(event) => setProfileForm((previous) => ({ ...previous, firstName: event.target.value }))} /></label>
                                      <label>Last name<input autoComplete="family-name" required maxLength={80} value={profileForm.lastName} onChange={(event) => setProfileForm((previous) => ({ ...previous, lastName: event.target.value }))} /></label>
                                  </div>
                                  <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={profileForm.email} onChange={(event) => setProfileForm((previous) => ({ ...previous, email: event.target.value }))} /></label>
                                  <label>Phone number <span className="optional-label">(optional)</span><input autoComplete="tel" maxLength={30} value={profileForm.phone} onChange={(event) => setProfileForm((previous) => ({ ...previous, phone: event.target.value }))} /></label>
                                  <div className="account-address-heading"><strong>Default delivery address</strong><small>Saved here, then filled in automatically at checkout.</small></div>
                                  <label>Address line 1<input autoComplete="address-line1" maxLength={200} value={profileForm.addressLine1} onChange={(event) => setProfileForm((previous) => ({ ...previous, addressLine1: event.target.value }))} placeholder="House no., street, barangay" /></label>
                                  <label>Address line 2 <span className="optional-label">(optional)</span><input autoComplete="address-line2" maxLength={200} value={profileForm.addressLine2} onChange={(event) => setProfileForm((previous) => ({ ...previous, addressLine2: event.target.value }))} placeholder="Apartment, unit, building" /></label>
                                  <div className="form-grid two-columns">
                                      <label>City<input autoComplete="address-level2" maxLength={100} value={profileForm.city} onChange={(event) => setProfileForm((previous) => ({ ...previous, city: event.target.value }))} /></label>
                                      <label>Province<input autoComplete="address-level1" maxLength={100} value={profileForm.province} onChange={(event) => setProfileForm((previous) => ({ ...previous, province: event.target.value }))} /></label>
                                      <label>Postal code<input autoComplete="postal-code" maxLength={20} value={profileForm.postalCode} onChange={(event) => setProfileForm((previous) => ({ ...previous, postalCode: event.target.value }))} /></label>
                                      <label>Country<input autoComplete="country-name" maxLength={100} value={profileForm.country} onChange={(event) => setProfileForm((previous) => ({ ...previous, country: event.target.value }))} /></label>
                                  </div>
                                  <button className="primary-button modal-submit" type="submit" disabled={profileSaving}>{profileSaving ? <LoaderCircle size={17} className="spin-icon" /> : <Save size={16} />}{profileSaving ? 'Saving information…' : 'Save personal information'}</button>
                              </form>
                          ) : (
                              <form className="modal-form account-settings-form" onSubmit={changeAccountPassword}>
                                  <label>Current password<input type="password" autoComplete="current-password" required maxLength={128} value={passwordForm.currentPassword} onChange={(event) => setPasswordForm((previous) => ({ ...previous, currentPassword: event.target.value }))} /></label>
                                  <label>New password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={passwordForm.newPassword} onChange={(event) => setPasswordForm((previous) => ({ ...previous, newPassword: event.target.value }))} /><small>Use at least 8 characters.</small></label>
                                  <label>Confirm new password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm((previous) => ({ ...previous, confirmPassword: event.target.value }))} /></label>
                                  <button className="primary-button modal-submit" type="submit" disabled={passwordSaving}>{passwordSaving ? <LoaderCircle size={17} className="spin-icon" /> : <LockKeyhole size={16} />}{passwordSaving ? 'Changing password…' : 'Change password'}</button>
                              </form>
                          )}
                          <button
                              className="secondary-button account-signout"
                              type="button"
                              onClick={requestSignOut}
                          >
                              <LogOut size={16} /> Sign out · {user.role}
                          </button>
                      </div>
                  ) : (
                      <form
                          className="modal-form"
                          onSubmit={handleAuthSubmit}
                      >
                          {authMode === "register" && (
                              <div className="form-grid two-columns">
                                  <label>
                                      First name
                                      <input
                                          value={authForm.firstName}
                                          onChange={(event) =>
                                              setAuthForm({
                                                  ...authForm,
                                                  firstName:
                                                      event.target.value,
                                              })
                                          }
                                          autoComplete="given-name"
                                          required
                                          maxLength={80}
                                      />
                                  </label>
                                  <label>
                                      Last name
                                      <input
                                          value={authForm.lastName}
                                          onChange={(event) =>
                                              setAuthForm({
                                                  ...authForm,
                                                  lastName:
                                                      event.target.value,
                                              })
                                          }
                                          autoComplete="family-name"
                                          required
                                          maxLength={80}
                                      />
                                  </label>
                              </div>
                          )}
                          <label>
                              Email address
                              <input
                                  type="email"
                                  value={authForm.email}
                                  onChange={(event) =>
                                      setAuthForm({
                                          ...authForm,
                                          email: event.target.value,
                                      })
                                  }
                                  autoComplete="email"
                                  required
                                  maxLength={254}
                              />
                          </label>
                          {authMode === "register" && (
                              <label>
                                  Phone number{" "}
                                  <span className="optional-label">
                                      (optional)
                                  </span>
                                  <input
                                      value={authForm.phone}
                                      onChange={(event) =>
                                          setAuthForm({
                                              ...authForm,
                                              phone: event.target.value,
                                          })
                                      }
                                      autoComplete="tel"
                                      maxLength={30}
                                  />
                              </label>
                          )}
                          <label>
                              Password
                              <input
                                  type="password"
                                  value={authForm.password}
                                  onChange={(event) =>
                                      setAuthForm({
                                          ...authForm,
                                          password: event.target.value,
                                      })
                                  }
                                  autoComplete={
                                      authMode === "login"
                                          ? "current-password"
                                          : "new-password"
                                  }
                                  minLength={8}
                                  maxLength={128}
                                  required
                              />
                              <small>At least 8 characters.</small>
                          </label>
                          <button
                              className="primary-button modal-submit"
                              type="submit"
                              disabled={authLoading}
                          >
                              {authLoading ? (
                                  <LoaderCircle
                                      className="spin-icon"
                                      size={17}
                                  />
                              ) : (
                                  <LockKeyhole size={16} />
                              )}{" "}
                              {authLoading
                                  ? "Please wait…"
                                  : authMode === "login"
                                    ? "Sign in"
                                    : "Create account"}
                          </button>
                          <p className="auth-toggle">
                              {authMode === "login"
                                  ? "New to SkyShop?"
                                  : "Already have an account?"}{" "}
                              <button
                                  type="button"
                                  onClick={() =>
                                      setAuthMode(
                                          authMode === "login"
                                              ? "register"
                                              : "login",
                                      )
                                  }
                              >
                                  {authMode === "login"
                                      ? "Create an account"
                                      : "Sign in"}
                              </button>
                          </p>
                          {catalogSource !== "api" && (
                              <p className="modal-warning">
                                  The backend is currently unavailable.
                                  Start the server before signing in.
                              </p>
                          )}
                      </form>
                  )}
              </section>
          </div>
      )}

      {checkoutOpen && (
          <div
              className="modal-backdrop checkout-backdrop"
              onClick={() => !checkoutLoading && closeCheckout()}
          >
              <section
                  className="form-modal checkout-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="checkout-title"
                  onClick={(event) => event.stopPropagation()}
              >
                  <div className="modal-heading">
                      <div>
                          <span className="eyebrow">ALMOST YOURS</span>
                          <h2 id="checkout-title">Delivery details</h2>
                          <p>
                              Order total is calculated and inventory is
                              checked by the server.
                          </p>
                      </div>
                      <button
                          className="icon-button"
                          onClick={closeCheckout}
                          disabled={checkoutLoading}
                          aria-label="Close checkout"
                      >
                          <X size={20} />
                      </button>
                  </div>
                  <form
                      className="modal-form"
                      onSubmit={handleCheckoutSubmit}
                  >
                      <div className="form-grid two-columns">
                          <label>
                              Full name
                              <input
                                  value={checkoutForm.name}
                                  onChange={(event) =>
                                      setCheckoutForm({
                                          ...checkoutForm,
                                          name: event.target.value,
                                      })
                                  }
                                  required
                                  maxLength={160}
                                  autoComplete="name"
                              />
                          </label>
                          <label>
                              Email
                              <input
                                  type="email"
                                  value={checkoutForm.email}
                                  onChange={(event) =>
                                      setCheckoutForm({
                                          ...checkoutForm,
                                          email: event.target.value,
                                      })
                                  }
                                  required
                                  maxLength={254}
                                  autoComplete="email"
                              />
                          </label>
                      </div>
                      <label>
                          Phone number
                          <input
                              value={checkoutForm.phone}
                              onChange={(event) =>
                                  setCheckoutForm({
                                      ...checkoutForm,
                                      phone: event.target.value,
                                  })
                              }
                              maxLength={30}
                              autoComplete="tel"
                          />
                      </label>
                      <label>
                          Address line 1
                          <input
                              value={checkoutForm.addressLine1}
                              onChange={(event) =>
                                  setCheckoutForm({
                                      ...checkoutForm,
                                      addressLine1: event.target.value,
                                  })
                              }
                              required
                              maxLength={200}
                              autoComplete="address-line1"
                          />
                      </label>
                      <label>
                          Address line 2{" "}
                          <span className="optional-label">(optional)</span>
                          <input
                              value={checkoutForm.addressLine2}
                              onChange={(event) =>
                                  setCheckoutForm({
                                      ...checkoutForm,
                                      addressLine2: event.target.value,
                                  })
                              }
                              maxLength={200}
                              autoComplete="address-line2"
                          />
                      </label>
                      <div className="form-grid two-columns">
                          <label>
                              City
                              <input
                                  value={checkoutForm.city}
                                  onChange={(event) =>
                                      setCheckoutForm({
                                          ...checkoutForm,
                                          city: event.target.value,
                                      })
                                  }
                                  required
                                  maxLength={100}
                                  autoComplete="address-level2"
                              />
                          </label>
                          <label>
                              Province / region
                              <input
                                  value={checkoutForm.province}
                                  onChange={(event) =>
                                      setCheckoutForm({
                                          ...checkoutForm,
                                          province: event.target.value,
                                      })
                                  }
                                  required
                                  maxLength={100}
                                  autoComplete="address-level1"
                              />
                          </label>
                      </div>
                      <div className="form-grid two-columns">
                          <label>
                              Postal code
                              <input
                                  value={checkoutForm.postalCode}
                                  onChange={(event) =>
                                      setCheckoutForm({
                                          ...checkoutForm,
                                          postalCode: event.target.value,
                                      })
                                  }
                                  required
                                  maxLength={20}
                                  autoComplete="postal-code"
                              />
                          </label>
                          <label>
                              Country
                              <input
                                  value={checkoutForm.country}
                                  onChange={(event) =>
                                      setCheckoutForm({
                                          ...checkoutForm,
                                          country: event.target.value,
                                      })
                                  }
                                  required
                                  maxLength={100}
                                  autoComplete="country-name"
                              />
                          </label>
                      </div>
                      <label>
                          Payment method
                          <select
                              value={checkoutForm.paymentMethod}
                              onChange={(event) =>
                                  setCheckoutForm({
                                      ...checkoutForm,
                                      paymentMethod: event.target.value,
                                  })
                              }
                          >
                              <option value="cash_on_delivery">
                                  Cash on delivery
                              </option>
                              <option value="bank_transfer">
                                  Bank transfer
                              </option>
                              <option value="e_wallet">E-wallet</option>
                          </select>
                      </label>
                      <label>
                          Order notes{" "}
                          <span className="optional-label">(optional)</span>
                          <textarea
                              value={checkoutForm.notes}
                              onChange={(event) =>
                                  setCheckoutForm({
                                      ...checkoutForm,
                                      notes: event.target.value,
                                  })
                              }
                              rows={2}
                              maxLength={1000}
                          />
                      </label>
                      <div className="checkout-coupon">
                          <label htmlFor="checkout-coupon-code">Coupon code</label>
                          <div className="checkout-coupon-entry">
                              <input id="checkout-coupon-code" value={couponCodeInput} disabled={couponApplying} onChange={(event) => { setCouponCodeInput(event.target.value.toUpperCase()); setCouponError(''); setAppliedCoupon(null); }} placeholder="Enter promo code" maxLength={32} />
                              {appliedCoupon ? <button type="button" className="coupon-remove-button" onClick={() => { setAppliedCoupon(null); setCouponError(''); }}>Remove</button> : <button type="button" className="coupon-apply-button" disabled={couponApplying || !couponCodeInput.trim()} onClick={applyCheckoutCoupon}>{couponApplying ? <LoaderCircle size={15} className="spin-icon" /> : 'Apply'}</button>}
                          </div>
                          {couponError && <p className="coupon-inline-error" role="alert">{couponError}</p>}
                          {appliedCoupon && <p className="coupon-inline-success"><Tag size={14} /> {appliedCoupon.code} applied · you save {peso(appliedCoupon.discount)}</p>}
                      </div>
                      <div className="checkout-summary">
                          {checkoutItems.map((item) => <div className="checkout-total-row checkout-item-row" key={item._id}><span>{item.name} × {item.quantity}</span><span>{peso(item.price * item.quantity)}</span></div>)}
                          <div className="checkout-total-row"><span>{checkoutItems.reduce((sum, item) => sum + item.quantity, 0)} item(s) · Subtotal</span><span>{peso(checkoutSubtotal)}</span></div>
                          {appliedCoupon && <div className="checkout-total-row coupon-discount-row"><span>Coupon · {appliedCoupon.code}</span><span>−{peso(checkoutDiscount)}</span></div>}
                          <div className="checkout-total-row"><span>Shipping</span><span>{checkoutShippingFee ? peso(checkoutShippingFee) : 'Free'}</span></div>
                          <div className="checkout-total-row checkout-grand-total"><strong>Total</strong><strong>{peso(checkoutTotal)}</strong></div>
                      </div>
                      <button
                          className="primary-button modal-submit"
                          type="submit"
                          disabled={checkoutLoading}
                      >
                          {checkoutLoading ? (
                              <LoaderCircle
                                  className="spin-icon"
                                  size={17}
                              />
                          ) : (
                              <ShoppingBag size={16} />
                          )}{" "}
                          {checkoutLoading
                              ? "Placing order…"
                              : "Place order"}
                      </button>
                  </form>
              </section>
          </div>
      )}

      {reviewTarget && (
          <div className="modal-backdrop review-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !reviewSaving) setReviewTarget(null); }}>
              <section className="form-modal review-modal" role="dialog" aria-modal="true" aria-labelledby="review-title">
                  <div className="modal-heading"><div><span className="eyebrow">YOUR VERIFIED PURCHASE</span><h2 id="review-title">{reviewTarget.existing ? 'Edit your review' : 'Write a review'}</h2><p>{reviewTarget.name}</p></div><button className="icon-button" type="button" disabled={reviewSaving} onClick={() => setReviewTarget(null)} aria-label="Close review form"><X size={20} /></button></div>
                  <form className="modal-form" onSubmit={submitProductReview}>
                      <div className="review-rating-field"><span>Your rating</span><div role="radiogroup" aria-label="Choose a rating">{[1,2,3,4,5].map((rating) => <button key={rating} type="button" role="radio" aria-checked={reviewForm.rating === rating} aria-label={`${rating} star${rating === 1 ? '' : 's'}`} onClick={() => setReviewForm((previous) => ({ ...previous, rating }))}><Star size={29} fill={reviewForm.rating >= rating ? 'currentColor' : 'none'} /></button>)}</div></div>
                      <label htmlFor="product-review-comment">Your review<textarea id="product-review-comment" value={reviewForm.comment} onChange={(event) => setReviewForm((previous) => ({ ...previous, comment: event.target.value }))} placeholder="What did you think about this item?" minLength={2} maxLength={1000} required rows={5} /></label>
                      <button className="primary-button modal-submit" type="submit" disabled={reviewSaving}>{reviewSaving ? <LoaderCircle size={17} className="spin-icon" /> : <Star size={16} />}{reviewSaving ? 'Saving review…' : 'Save review'}</button>
                  </form>
              </section>
          </div>
      )}

      {detailProduct && (
          <div className="product-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeProductDetails(); }}>
              <section className="product-detail-modal" role="dialog" aria-modal="true" aria-labelledby="product-detail-title">
                  <button className="icon-button product-detail-close" type="button" onClick={closeProductDetails} aria-label="Close product details"><X size={21} /></button>
                  <div className="product-detail-gallery">
                      <div className="product-detail-main-image" style={{ background: detailProduct.bg || '#e2efff' }}>
                          <img src={detailImages[detailImageIndex] || placeholderImage} alt={detailProduct.name} />
                          {detailProduct.tag && <span className="product-detail-tag">{detailProduct.tag}</span>}
                      </div>
                      {detailImages.length > 1 && <div className="product-detail-thumbnails" aria-label="Product images">{detailImages.map((image, index) => <button key={`${image}-${index}`} type="button" className={detailImageIndex === index ? 'product-detail-thumbnail active' : 'product-detail-thumbnail'} onClick={() => setDetailImageIndex(index)} aria-label={`Show product image ${index + 1}`}><img src={image} alt="" /></button>)}</div>}
                  </div>
                  <div className="product-detail-content">
                      <span className="eyebrow"><span className="eyebrow-line" /> {detailProduct.category || 'PRODUCT'}</span>
                      <h2 id="product-detail-title">{detailProduct.name}</h2>
                      <div className="product-detail-rating">{Number(detailProduct.reviews) > 0 ? <><Star size={16} fill="currentColor" /> {Number(detailProduct.rating).toFixed(1)}<span>({detailProduct.reviews} reviews)</span></> : <span>New · No reviews yet</span>}</div>
                      <div className="product-detail-price">{peso(detailProduct.price)}{detailProduct.oldPrice && <del>{peso(detailProduct.oldPrice)}</del>}</div>
                      <p className="product-detail-description">{detailProduct.description || 'More details for this item will be available soon.'}</p>
                      <section className="product-detail-reviews" aria-label="Customer reviews"><h3>Customer reviews <span>({Number(detailProduct.reviews) || 0})</span></h3>{detailReviews.length ? detailReviews.slice(0, 3).map((review) => <article key={review._id}><div><strong>{[review.userId?.firstName, review.userId?.lastName].filter(Boolean).join(' ') || 'Verified customer'}</strong><span><Star size={12} fill="currentColor" /> {review.rating}</span></div><p>{review.comment}</p></article>) : <p className="product-detail-no-reviews">No reviews yet. Customers can review this item after delivery.</p>}</section>
                      <dl className="product-detail-facts"><div><dt>Category</dt><dd>{detailProduct.category || '—'}</dd></div><div><dt>Brand</dt><dd>{detailProduct.brand || 'Not specified'}</dd></div></dl>
                      {Array.isArray(detailProduct.sizes) && detailProduct.sizes.length > 0 && <div className="product-detail-variants"><strong>Available sizes</strong><div>{detailProduct.sizes.map((size) => <span key={String(size.label || size)}>{typeof size === 'object' ? size.label : size}</span>)}</div></div>}
                      {Array.isArray(detailProduct.colors) && detailProduct.colors.length > 0 && <div className="product-detail-variants"><strong>Available colors</strong><div>{detailProduct.colors.map((color) => <span key={String(color.name || color)}>{typeof color === 'object' ? color.name : color}</span>)}</div></div>}
                      <div className={`product-detail-stock ${detailStock === 0 ? 'is-out' : detailStock <= 5 ? 'is-low' : ''}`}><span />{detailStock === 0 ? 'Out of stock' : detailStock <= 5 ? `Only ${detailStock} left in stock` : 'In stock'}</div>
                      {detailError && <p className="product-detail-error" role="status">{detailError}</p>}
                      <div className="product-detail-actions">
                          <div className="product-detail-quantity" aria-label="Quantity selector"><button type="button" onClick={() => setDetailQuantity((quantity) => Math.max(1, quantity - 1))} disabled={detailQuantity <= 1} aria-label="Decrease quantity"><Minus size={16} /></button><span>{detailQuantity}</span><button type="button" onClick={() => setDetailQuantity((quantity) => Math.min(detailAddableStock, quantity + 1))} disabled={detailQuantity >= detailAddableStock} aria-label="Increase quantity"><Plus size={16} /></button></div>
                          <button type="button" className="primary-button product-detail-add" disabled={detailLoading || detailAddableStock <= 0 || detailQuantity > detailAddableStock} onClick={() => addToCart(detailProduct, detailQuantity)}>{detailLoading ? <LoaderCircle size={17} className="spin-icon" /> : <ShoppingBag size={17} />}{detailLoading ? 'Loading…' : 'Add to bag'}</button>
                          <button type="button" className="product-detail-buy" disabled={detailLoading || detailStock <= 0} onClick={() => buyNow(detailProduct)}><ArrowRight size={16} />Buy now</button>
                          <button type="button" className={wishlist.includes(detailProduct._id) ? 'product-detail-wish wished' : 'product-detail-wish'} onClick={() => toggleWish(detailProduct._id)} aria-label={wishlist.includes(detailProduct._id) ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={20} fill={wishlist.includes(detailProduct._id) ? 'currentColor' : 'none'} /></button>
                      </div>
                      {detailAddableStock > 0 && <small className="product-detail-remaining">{detailAddableStock} available to add</small>}
                  </div>
              </section>
          </div>
      )}

      {cartOpen && (
          <div
              className="drawer-backdrop"
              onClick={() => setCartOpen(false)}
          >
              <aside
                  className="cart-drawer"
                  onClick={(event) => event.stopPropagation()}
              >
                  <div className="drawer-header">
                      <div>
                          <span className="eyebrow">YOUR LITTLE FINDS</span>
                          <h2>
                              Your bag <span>({cartCount})</span>
                          </h2>
                      </div>
                      <button
                          className="icon-button"
                          onClick={() => setCartOpen(false)}
                          aria-label="Close cart"
                      >
                          <X size={21} />
                      </button>
                  </div>
                  {cartItems.length === 0 ? (
                      <div className="cart-empty">
                          <div className="empty-bag">
                              <ShoppingBag size={29} />
                          </div>
                          <h3>Your bag is taking a little nap.</h3>
                          <p>Find something lovely to bring home.</p>
                          <button
                              className="primary-button"
                              onClick={() => {
                                  setCartOpen(false);
                                  goProducts();
                              }}
                          >
                              Explore the collection{" "}
                              <ArrowRight size={16} />
                          </button>
                      </div>
                  ) : (
                      <>
                          <div className="cart-items">
                              {cartItems.map((item) => (
                                  <div className="cart-item" key={item._id}>
                                      <img
                                          src={
                                              item.image || placeholderImage
                                          }
                                          alt={item.name}
                                      />
                                      <div className="cart-item-info">
                                          <h3>{item.name}</h3>
                                          <small>
                                              {item.category} · {item.stock}{" "}
                                              in stock
                                          </small>
                                          <b>{peso(item.price)}</b>
                                          <div className="quantity-control">
                                              <button
                                                  onClick={() =>
                                                      changeQty(
                                                          item._id,
                                                          -1,
                                                      )
                                                  }
                                                  aria-label="Decrease quantity"
                                              >
                                                  <Minus size={13} />
                                              </button>
                                              <span>{item.quantity}</span>
                                              <button
                                                  onClick={() =>
                                                      changeQty(item._id, 1)
                                                  }
                                                  aria-label="Increase quantity"
                                                  disabled={
                                                      item.quantity >=
                                                      item.stock
                                                  }
                                              >
                                                  <Plus size={13} />
                                              </button>
                                          </div>
                                      </div>
                                      <button
                                          className="remove-item"
                                          onClick={() =>
                                              setCartQuantity(item._id, 0)
                                          }
                                          aria-label={`Remove ${item.name}`}
                                      >
                                          <X size={15} />
                                      </button>
                                  </div>
                              ))}
                          </div>
                          <div className="cart-footer">
                              <div className="shipping-progress">
                                  <Truck size={16} />
                                  {subtotal >= 1500
                                      ? "You unlocked free shipping!"
                                      : `You’re ${peso(1500 - subtotal)} away from free shipping`}
                                  <div className="progress-track">
                                      <span
                                          style={{
                                              width: `${Math.min(100, (subtotal / 1500) * 100)}%`,
                                          }}
                                      />
                                  </div>
                              </div>
                              <div className="subtotal-row">
                                  <span>Subtotal</span>
                                  <b>{peso(subtotal)}</b>
                              </div>
                              <small className="checkout-note">
                                  Shipping fee is confirmed by the server
                                  when you place your order.
                              </small>
                              <button
                                  className="primary-button checkout-button"
                                  onClick={startCheckout}
                              >
                                  Continue to checkout{" "}
                                  <ArrowRight size={17} />
                              </button>
                          </div>
                      </>
                  )}
              </aside>
          </div>
      )}
    </>
  );
}
