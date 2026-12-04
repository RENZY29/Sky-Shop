import { ArrowRight, Clock3, DollarSign, ImagePlus, LoaderCircle, LockKeyhole, Package, Plus, RefreshCw, Save, Search, Tag, TrendingUp, UserRound } from 'lucide-react';
import { peso } from '../lib/formatters.js';
import { placeholderImage, resolveProductImage } from '../lib/productImages.js';

export default function AdminPage({ state, actions }) {
    const {
    adminError,
    adminFilteredOrders,
    adminFilteredProducts,
    adminLoading,
    adminOrders,
    adminProductQuery,
    adminProductsPageCount,
    adminProductsPageSize,
    adminSection,
    adminStats,
    adminStatusDrafts,
    adminStatusFilter,
    adminUsers,
    adminUsersError,
    adminUsersLoading,
    adminUsersPage,
    adminUsersPagination,
    adminUsersQuery,
    catalogLoading,
    catalogSource,
    couponForm,
    couponSaving,
    coupons,
    couponsLoading,
    currentAdminProductsPage,
    monthlySales,
    paginatedAdminProducts,
    productForm,
    productImageFile,
    productImageInputRef,
    productImagePreview,
    productSaving,
    products,
    savingOrderId,
    user,
  } = state;
    const {
    chooseProductImage,
    deleteCoupon,
    deleteProduct,
    editCoupon,
    editProduct,
    editingCouponId,
    editingProductId,
    loadAdminOrders,
    loadAdminUsers,
    loadCoupons,
    openAccount,
    reloadProducts,
    resetCouponForm,
    resetProductForm,
    saveAdminOrderStatus,
    saveCoupon,
    saveProduct,
    setAdminProductQuery,
    setAdminProductsPage,
    setAdminStatusDrafts,
    setAdminStatusFilter,
    setAdminUsersPage,
    setAdminUsersQuery,
    setCouponForm,
    setProductForm,
  } = actions;

  return (
    <>
      <section className="admin-page" aria-labelledby="admin-title">
          {user?.role !== 'admin' ? (
              <div className="orders-empty admin-access-message">
                  <span className="orders-empty-icon"><LockKeyhole size={24} /></span>
                  <h2>Admin access required.</h2>
                  <p>Sign in with an admin account to view store statistics and manage orders.</p>
                  <button className="primary-button" type="button" onClick={openAccount}>Sign in <ArrowRight size={16} /></button>
              </div>
          ) : (
              <>
                  <div className="admin-heading">
                      <div>
                          <div className="eyebrow"><span className="eyebrow-line" /> STORE MANAGEMENT</div>
                          <h1 id="admin-title">{adminSection === 'dashboard' ? <>Admin <em>dashboard.</em></> : adminSection === 'products' ? <>Product <em>catalog.</em></> : adminSection === 'coupons' ? <>Coupon <em>offers.</em></> : <>Customer <em>accounts.</em></>}</h1>
                          <p>{adminSection === 'dashboard' ? 'Track sales performance and update order status.' : adminSection === 'products' ? 'Add, edit, and manage products in your store.' : adminSection === 'coupons' ? 'Create discounts and control when shoppers can use them.' : 'View the people who have registered for SkyShop.'}</p>
                      </div>
                      {adminSection === 'dashboard' ? (
                          <button type="button" className="secondary-button orders-refresh" onClick={loadAdminOrders} disabled={adminLoading}>
                              <RefreshCw size={16} className={adminLoading ? 'spin-icon' : ''} /> Refresh data
                          </button>
                      ) : adminSection === 'products' ? (
                          <button type="button" className="secondary-button orders-refresh" onClick={reloadProducts} disabled={catalogLoading}>
                              <RefreshCw size={16} className={catalogLoading ? 'spin-icon' : ''} /> Refresh products
                          </button>
                      ) : adminSection === 'coupons' ? (
                          <button type="button" className="secondary-button orders-refresh" onClick={loadCoupons} disabled={couponsLoading}>
                              <RefreshCw size={16} className={couponsLoading ? 'spin-icon' : ''} /> Refresh coupons
                          </button>
                      ) : (
                          <button type="button" className="secondary-button orders-refresh" onClick={loadAdminUsers} disabled={adminUsersLoading}>
                              <RefreshCw size={16} className={adminUsersLoading ? 'spin-icon' : ''} /> Refresh users
                          </button>
                      )}
                  </div>
                  {adminSection === 'dashboard' ? (
                    <>
                  <div className="admin-stat-grid">
                      <article className="admin-stat-card"><span className="admin-stat-icon"><DollarSign size={18} /></span><small>Gross sales</small><strong>{peso(adminStats.grossSales)}</strong><span>Excludes cancelled orders</span></article>
                      <article className="admin-stat-card"><span className="admin-stat-icon"><TrendingUp size={18} /></span><small>Delivered sales</small><strong>{peso(adminStats.deliveredSales)}</strong><span>Orders marked delivered</span></article>
                      <article className="admin-stat-card"><span className="admin-stat-icon"><Clock3 size={18} /></span><small>Open orders</small><strong>{adminStats.openOrders}</strong><span>Awaiting delivery</span></article>
                      <article className="admin-stat-card"><span className="admin-stat-icon"><Package size={18} /></span><small>Products listed</small><strong>{products.length}</strong><span>In the store catalog</span></article>
                  </div>
                  <div className="admin-sales-panel">
                      <div className="admin-panel-heading"><div><h2>Sales overview</h2><p>Gross order totals for the last six months</p></div><strong>Avg. order {peso(adminStats.averageOrder)}</strong></div>
                      <div className="sales-bars" role="img" aria-label="Monthly gross order totals for the last six months">
                          {monthlySales.map((month) => {
                            const maxSales = Math.max(1, ...monthlySales.map((item) => item.total));
                            return <div className="sales-bar-column" key={`${month.label}-${month.total}`} title={`${month.label}: ${peso(month.total)}`}><span className="sales-bar-value">{month.total ? peso(month.total) : '—'}</span><div className="sales-bar-track"><span style={{ height: `${month.total ? Math.max(8, (month.total / maxSales) * 100) : 0}%` }} /></div><small>{month.label}</small></div>;
                          })}
                      </div>
                      <p className="admin-revenue-note">Sales are gross order totals, not net profit. Product cost data is not recorded yet.</p>
                  </div>
                  <div className="admin-orders-heading">
                      <div><h2>Manage orders</h2><p>{adminOrders.length} order{adminOrders.length === 1 ? '' : 's'} in the system</p></div>
                      <label className="admin-status-filter">Status
                          <select value={adminStatusFilter} onChange={(event) => setAdminStatusFilter(event.target.value)}>
                              <option value="all">All statuses</option>
                              <option value="pending">Order placed</option>
                              <option value="processing">Preparing</option>
                              <option value="shipped">On the way</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                          </select>
                      </label>
                  </div>
                  {adminLoading && !adminOrders.length ? <div className="orders-state"><LoaderCircle className="spin-icon" size={22} /> Loading store data…</div>
                    : adminError ? <div className="orders-state orders-error" role="alert"><p>{adminError}</p><button className="secondary-button" type="button" onClick={loadAdminOrders}>Try again</button></div>
                      : adminFilteredOrders.length ? (
                          <div className="admin-order-list">
                              {adminFilteredOrders.map((order) => {
                                const fullAddress = [
                                  order.shippingAddress?.addressLine1,
                                  order.shippingAddress?.addressLine2,
                                  order.shippingAddress?.city,
                                  order.shippingAddress?.province,
                                  order.shippingAddress?.postalCode,
                                  order.shippingAddress?.country,
                                ].filter(Boolean).join(', ');
                                return (
                                  <article className="admin-order-row" key={order._id}>
                                      <div className="admin-order-main"><strong>#{String(order._id).slice(-8).toUpperCase()}</strong><span>{order.customer?.name || 'Customer'}</span><small>{order.customer?.email || order.userId?.email || ''}</small>
                                          <div className="admin-order-delivery"><small>Ship to: {fullAddress || 'Shipping address unavailable'}</small><small>Phone: {order.customer?.phone || 'Phone unavailable'}</small></div>
                                      </div>
                                      <div className="admin-order-meta"><span>{order.createdAt ? new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date(order.createdAt)) : 'Date unavailable'}</span><span>{order.items?.length || 0} item{order.items?.length === 1 ? '' : 's'}</span><strong>{peso(order.total)}</strong></div>
                                      <div className="admin-order-actions">
                                          <select aria-label={`Status for order ${String(order._id).slice(-8)}`} value={adminStatusDrafts[order._id] || order.status} disabled={order.status === 'cancelled'} onChange={(event) => setAdminStatusDrafts((previous) => ({ ...previous, [order._id]: event.target.value }))}>
                                              <option value="pending">Order placed</option><option value="processing">Preparing</option><option value="shipped">On the way</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option>
                                          </select>
                                          <button className="primary-button admin-save-button" type="button" disabled={order.status === 'cancelled' || savingOrderId === order._id || !adminStatusDrafts[order._id] || adminStatusDrafts[order._id] === order.status} onClick={() => saveAdminOrderStatus(order._id, order.status)}>
                                              {savingOrderId === order._id ? <LoaderCircle size={15} className="spin-icon" /> : <Save size={15} />} Save
                                          </button>
                                      </div>
                                  </article>
                                );
                              })}
                          </div>
                      ) : <div className="orders-empty"><h2>No orders match this status.</h2><p>Try another filter or check again after a new order comes in.</p></div>}
                    </>
                  ) : adminSection === 'products' ? (
                    <section className="admin-products-workspace" aria-label="Product management">
                        <form className="admin-product-form" id="admin-product-form" onSubmit={saveProduct}>
                            <div className="admin-product-form-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> CATALOG CRUD</span><h2>{editingProductId ? 'Edit product' : 'Add a product'}</h2></div>{editingProductId && <button type="button" className="admin-cancel-edit" onClick={resetProductForm}>Cancel edit</button>}</div>
                            <div className="admin-product-fields">
                                <label className="admin-field-wide">Product name<input required minLength="2" maxLength="120" value={productForm.name} onChange={(event) => setProductForm((previous) => ({ ...previous, name: event.target.value }))} placeholder="e.g. Everyday Tote" /></label>
                                <label>Category<select value={productForm.category} onChange={(event) => setProductForm((previous) => ({ ...previous, category: event.target.value }))}><option>Fashion</option><option>Accessories</option><option>Tech</option><option>Home</option></select></label>
                                <label>Price (₱)<input required type="number" min="0" max="1000000000" step="0.01" value={productForm.price} onChange={(event) => setProductForm((previous) => ({ ...previous, price: event.target.value }))} /></label>
                                <label>Old price (₱)<input type="number" min={((Math.round(Number(productForm.price || 0) * 100) + 1) / 100).toFixed(2)} max="1000000000" step="0.01" value={productForm.oldPrice} onChange={(event) => setProductForm((previous) => ({ ...previous, oldPrice: event.target.value }))} /></label>
                                <label>Stock<input required type="number" min="0" max={Number.MAX_SAFE_INTEGER} step="1" value={productForm.stock} onChange={(event) => setProductForm((previous) => ({ ...previous, stock: event.target.value }))} /></label>
                                <label>Rating<input type="number" min="0" max="5" step="0.1" value={productForm.rating} onChange={(event) => setProductForm((previous) => ({ ...previous, rating: event.target.value }))} /></label>
                                <label>Reviews<input type="number" min="0" step="1" value={productForm.reviews} onChange={(event) => setProductForm((previous) => ({ ...previous, reviews: event.target.value }))} /></label>
                                <label>Product tag<input maxLength="40" value={productForm.tag} onChange={(event) => setProductForm((previous) => ({ ...previous, tag: event.target.value }))} placeholder="New, Bestseller…" /></label>
                                <div className="admin-field-wide admin-product-image-field">
                                    <span>Product image</span>
                                    <input ref={productImageInputRef} className="admin-product-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={chooseProductImage} aria-label="Choose a product image from your device" />
                                    <div className="admin-product-image-picker">
                                        <img src={productImagePreview || (productForm.image ? resolveProductImage(productForm.image, productForm.name) : placeholderImage)} alt={productImageFile?.name || (productForm.image ? 'Current product image' : 'Product image preview')} />
                                        <div className="admin-product-image-picker-copy"><strong>{productImageFile?.name || (productForm.image ? 'Current image' : 'No image selected')}</strong><small>{productImageFile ? `${(productImageFile.size / (1024 * 1024)).toFixed(2)} MB · ready to upload` : 'Choose an image from your device. JPG, PNG, WebP, GIF, or AVIF · max 5 MB.'}</small></div>
                                        <button type="button" className="secondary-button admin-choose-image" onClick={() => productImageInputRef.current?.click()}><ImagePlus size={17} />{productImageFile || productForm.image ? 'Change image' : 'Choose image'}</button>
                                    </div>
                                    <small>The image is uploaded to the store when you save this product.</small>
                                </div>
                                <label>Image background<input type="color" value={productForm.bg} onChange={(event) => setProductForm((previous) => ({ ...previous, bg: event.target.value }))} /></label>
                                <label className="admin-field-wide">Description<textarea required maxLength="1000" rows="3" value={productForm.description} onChange={(event) => setProductForm((previous) => ({ ...previous, description: event.target.value }))} placeholder="Describe this product" /></label>
                            </div>
                            <button className="primary-button admin-product-submit" type="submit" disabled={productSaving || catalogSource !== 'api'}>{productSaving ? <LoaderCircle size={16} className="spin-icon" /> : <Save size={16} />}{editingProductId ? 'Save changes' : 'Add product'}</button>
                        </form>
                        <div className="admin-products-list-heading">
                            <div><h2>Store products</h2><p>Manage the items available in your catalog.</p></div>
                            <div className="admin-inventory-toolbar">
                                <label className="admin-inventory-search"><Search size={15} /><input value={adminProductQuery} onChange={(event) => { setAdminProductQuery(event.target.value); setAdminProductsPage(1); }} placeholder="Search products" aria-label="Search admin products" /></label>
                                <button type="button" className="primary-button admin-add-product-shortcut" onClick={() => { resetProductForm(); document.getElementById('admin-product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}><Plus size={15} />Add product</button>
                            </div>
                        </div>
                        <div className="admin-inventory-count">Showing {adminFilteredProducts.length ? (currentAdminProductsPage - 1) * adminProductsPageSize + 1 : 0}–{Math.min(currentAdminProductsPage * adminProductsPageSize, adminFilteredProducts.length)} of {adminFilteredProducts.length} matching products ({products.length} total)</div>
                        {catalogLoading ? <div className="orders-state"><LoaderCircle className="spin-icon" size={22} /> Loading products…</div> : (
                            <div className="admin-product-list">
                                {paginatedAdminProducts.map((product) => (
                                    <article className="admin-product-row" key={product._id}>
                                        <img src={product.image || placeholderImage} alt={product.name} />
                                        <div className="admin-product-summary">
                                            <div className="admin-product-name-line"><strong>{product.name}</strong><span className="admin-product-category">{product.category}</span></div>
                                            <div className="admin-product-stock-line"><b>{peso(product.price)}</b><small className={product.stock <= 5 ? 'admin-stock-pill low-stock' : 'admin-stock-pill'}>{product.stock <= 5 && <span className="stock-warning-dot" />} {product.stock} in stock</small></div>
                                        </div>
                                        <div className="admin-product-actions"><button type="button" className="secondary-button" onClick={() => editProduct(product)}>Edit</button><button type="button" className="admin-delete-button" onClick={() => deleteProduct(product)}>Delete</button></div>
                                    </article>
                                ))}
                                {!adminFilteredProducts.length && <div className="admin-inventory-empty"><Package size={22} /><strong>{products.length ? 'No matching products' : 'No products loaded yet'}</strong><span>{products.length ? 'Try a different product name or category.' : 'Add your first product to start building the catalog.'}</span></div>}
                            </div>
                        )}
                        {!catalogLoading && adminFilteredProducts.length > adminProductsPageSize && <div className="admin-users-pagination admin-products-pagination"><span>Page {currentAdminProductsPage} of {adminProductsPageCount} · 10 products per page</span><div><button className="secondary-button" type="button" onClick={() => setAdminProductsPage((current) => Math.max(1, current - 1))} disabled={currentAdminProductsPage <= 1}>Previous</button><button className="secondary-button" type="button" onClick={() => setAdminProductsPage((current) => Math.min(adminProductsPageCount, current + 1))} disabled={currentAdminProductsPage >= adminProductsPageCount}>Next</button></div></div>}
                    </section>
                  ) : adminSection === 'coupons' ? (
                    <section className="admin-coupons-workspace" aria-label="Coupon management">
                      <form className="admin-product-form" id="admin-coupon-form" onSubmit={saveCoupon}>
                        <div className="admin-product-form-heading">
                          <div><span className="eyebrow"><span className="eyebrow-line" /> PROMOTION CRUD</span><h2>{editingCouponId ? 'Edit coupon' : 'Create a coupon'}</h2></div>
                          {editingCouponId && <button type="button" className="admin-cancel-edit" onClick={resetCouponForm}>Cancel edit</button>}
                        </div>
                        <div className="admin-product-fields admin-coupon-fields">
                          <label>Coupon code<input required minLength="3" maxLength="32" pattern="[A-Za-z0-9_-]+" value={couponForm.code} onChange={(event) => setCouponForm((previous) => ({ ...previous, code: event.target.value.toUpperCase() }))} placeholder="e.g. BLUE15" /></label>
                          <label>Discount type<select value={couponForm.type} onChange={(event) => setCouponForm((previous) => ({ ...previous, type: event.target.value }))}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed amount (₱)</option></select></label>
                          <label>{couponForm.type === 'percentage' ? 'Percent off' : 'Amount off (₱)'}<input required type="number" min="0.01" max={couponForm.type === 'percentage' ? '100' : undefined} step="0.01" value={couponForm.value} onChange={(event) => setCouponForm((previous) => ({ ...previous, value: event.target.value }))} /></label>
                          <label>Minimum spend (₱)<input type="number" min="0" step="1" value={couponForm.minimumSubtotal} onChange={(event) => setCouponForm((previous) => ({ ...previous, minimumSubtotal: event.target.value }))} /></label>
                          {couponForm.type === 'percentage' && <label>Discount cap (₱)<input type="number" min="0" step="1" value={couponForm.maxDiscount} onChange={(event) => setCouponForm((previous) => ({ ...previous, maxDiscount: event.target.value }))} placeholder="No cap" /></label>}
                          <label>Use limit<input type="number" min="1" step="1" value={couponForm.usageLimit} onChange={(event) => setCouponForm((previous) => ({ ...previous, usageLimit: event.target.value }))} placeholder="Unlimited" /></label>
                          <label>Starts at<input type="datetime-local" value={couponForm.startsAt} onChange={(event) => setCouponForm((previous) => ({ ...previous, startsAt: event.target.value }))} /></label>
                          <label>Expires at<input type="datetime-local" value={couponForm.expiresAt} onChange={(event) => setCouponForm((previous) => ({ ...previous, expiresAt: event.target.value }))} /></label>
                          <label className="admin-coupon-active"><input type="checkbox" checked={couponForm.active} onChange={(event) => setCouponForm((previous) => ({ ...previous, active: event.target.checked }))} /> Coupon is active</label>
                        </div>
                        <button className="primary-button admin-product-submit" type="submit" disabled={couponSaving}>{couponSaving ? <LoaderCircle size={16} className="spin-icon" /> : <Save size={16} />}{editingCouponId ? 'Save changes' : 'Create coupon'}</button>
                      </form>
                      <div className="admin-products-list-heading admin-coupons-heading"><div><h2>Coupons</h2><p>{coupons.length} offer{coupons.length === 1 ? '' : 's'} in your promotion list.</p></div></div>
                      {couponsLoading && !coupons.length ? <div className="orders-state"><LoaderCircle className="spin-icon" size={22} /> Loading coupons…</div> : coupons.length ? (
                        <div className="admin-coupon-list">
                          {coupons.map((coupon) => {
                            const expired = coupon.expiresAt && new Date(coupon.expiresAt) <= new Date();
                            const exhausted = coupon.usageLimit != null && coupon.usageCount >= coupon.usageLimit;
                            const isAvailable = coupon.active && !expired && !exhausted && (!coupon.startsAt || new Date(coupon.startsAt) <= new Date());
                            return <article className="admin-coupon-row" key={coupon._id}>
                              <span className="admin-coupon-icon"><Tag size={18} /></span>
                              <div className="admin-coupon-main"><strong>{coupon.code}</strong><span>{coupon.type === 'percentage' ? `${coupon.value}% off` : `${peso(coupon.value)} off`}{coupon.minimumSubtotal ? ` · min. spend ${peso(coupon.minimumSubtotal)}` : ''}</span></div>
                              <div className="admin-coupon-meta"><span>{coupon.usageCount || 0}{coupon.usageLimit == null ? ' uses' : ` / ${coupon.usageLimit} uses`}</span><small className={isAvailable ? 'coupon-status active' : 'coupon-status'}>{isAvailable ? 'Active' : expired ? 'Expired' : exhausted ? 'Limit reached' : coupon.active ? 'Scheduled' : 'Paused'}</small></div>
                              <div className="admin-product-actions"><button type="button" className="secondary-button" onClick={() => editCoupon(coupon)}>Edit</button><button type="button" className="admin-delete-button" onClick={() => deleteCoupon(coupon)}>Delete</button></div>
                            </article>;
                          })}
                        </div>
                      ) : <div className="admin-inventory-empty"><Tag size={22} /><strong>No coupons yet</strong><span>Create your first promo code above to offer customers a checkout discount.</span></div>}
                    </section>
                  ) : (
                    <section className="admin-users-workspace" aria-label="Registered users">
                      <div className="admin-users-toolbar">
                        <div><strong>{adminUsersPagination.total}</strong><span>registered account{adminUsersPagination.total === 1 ? '' : 's'}</span></div>
                        <label className="admin-users-search"><Search size={16} /><input value={adminUsersQuery} onChange={(event) => { setAdminUsersQuery(event.target.value); setAdminUsersPage(1); }} placeholder="Search name or email" aria-label="Search users" /></label>
                      </div>
                      {adminUsersLoading && !adminUsers.length ? <div className="orders-state"><LoaderCircle className="spin-icon" size={22} /> Loading registered users…</div>
                        : adminUsersError ? <div className="orders-state orders-error" role="alert"><p>{adminUsersError}</p><button type="button" className="secondary-button" onClick={loadAdminUsers}>Try again</button></div>
                          : adminUsers.length ? (
                            <>
                              <div className="admin-users-list-head"><span>ACCOUNT</span><span>PHONE</span><span>JOINED</span><span>ACCESS</span></div>
                              <div className="admin-users-list">
                                {adminUsers.map((account) => (
                                  <article className="admin-user-row" key={account._id}>
                                    <div className="admin-user-identity"><span className="admin-user-avatar">{`${account.firstName || ''} ${account.lastName || ''}`.trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || <UserRound size={16} />}</span><div><strong>{`${account.firstName || ''} ${account.lastName || ''}`.trim() || 'Unnamed user'}</strong><span>{account.email}</span></div></div>
                                    <span className="admin-user-phone">{account.phone || 'Not provided'}</span>
                                    <span className="admin-user-joined">{account.createdAt ? new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date(account.createdAt)) : '—'}</span>
                                    <div className="admin-user-access"><span className={`admin-user-role ${account.role === 'admin' ? 'is-admin' : ''}`}>{account.role === 'admin' ? 'Admin' : 'Customer'}</span><span className={`admin-user-active ${account.isActive ? 'is-active' : ''}`}>{account.isActive ? 'Active' : 'Inactive'}</span></div>
                                  </article>
                                ))}
                              </div>
                              {adminUsersPagination.pages > 1 && <div className="admin-users-pagination"><span>Page {adminUsersPage} of {adminUsersPagination.pages}</span><div><button className="secondary-button" type="button" onClick={() => setAdminUsersPage((current) => Math.max(1, current - 1))} disabled={adminUsersPage <= 1}>Previous</button><button className="secondary-button" type="button" onClick={() => setAdminUsersPage((current) => Math.min(adminUsersPagination.pages, current + 1))} disabled={adminUsersPage >= adminUsersPagination.pages}>Next</button></div></div>}
                            </>
                          ) : <div className="admin-inventory-empty"><UserRound size={22} /><strong>No registered users found</strong><span>{adminUsersQuery ? 'Try a different name or email.' : 'New customer accounts will appear here.'}</span></div>}
                    </section>
                  )}
              </>
          )}
      </section>
    </>
  );
}
