import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { apiRequest, API_BASE_URL } from './lib/api.js';
import { orderStatusLabel, reviewKey } from './lib/formatters.js';
import { resolveProductImage } from './lib/productImages.js';
import SiteHeader from './components/layout/SiteHeader.jsx';
import AdminPage from './pages/AdminPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import VouchersPage from './pages/VouchersPage.jsx';
import StorefrontPage from './pages/StorefrontPage.jsx';
import StoryPage from './pages/StoryPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import SiteFooter from './components/layout/SiteFooter.jsx';
import AppOverlays from './components/overlays/AppOverlays.jsx';

const appPageNames = new Set(['landing', 'shop', 'new-arrivals', 'fashion', 'accessories', 'tech', 'living', 'vouchers', 'story', 'orders', 'wishlist', 'settings', 'admin']);
function pageFromHash() {
  const route = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return appPageNames.has(route) ? route : 'landing';
}



function readSavedState(key, fallback) {
  try {
    const saved = window.localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}
function readSavedValue(key, fallback = '') {
  try { return window.localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function writeSavedValue(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* storage may be unavailable */ }
}
function removeSavedValue(key) {
  try { window.localStorage.removeItem(key); } catch { /* storage may be unavailable */ }
}
const isObjectId = (value) => /^[a-f\d]{24}$/i.test(String(value || ''));

const emptyCouponForm = () => ({ code: '', type: 'percentage', value: '10', minimumSubtotal: '0', maxDiscount: '', usageLimit: '', startsAt: '', expiresAt: '', active: true });
const profileFormFromUser = (account = {}) => ({
  firstName: account?.firstName || '', lastName: account?.lastName || '', email: account?.email || '', phone: account?.phone || '',
  addressLine1: account?.shippingAddress?.addressLine1 || '', addressLine2: account?.shippingAddress?.addressLine2 || '',
  city: account?.shippingAddress?.city || '', province: account?.shippingAddress?.province || '',
  postalCode: account?.shippingAddress?.postalCode || '', country: account?.shippingAddress?.country || 'Philippines',
});
const checkoutAddressFromUser = (account = {}) => ({
  addressLine1: account?.shippingAddress?.addressLine1 || '', addressLine2: account?.shippingAddress?.addressLine2 || '',
  city: account?.shippingAddress?.city || '', province: account?.shippingAddress?.province || '',
  postalCode: account?.shippingAddress?.postalCode || '', country: account?.shippingAddress?.country || 'Philippines',
});
const toLocalDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function cartMapFromResponse(responseData) {
  const cart = {};
  for (const item of responseData?.items || []) {
    const productId = item.productId && typeof item.productId === 'object' ? item.productId._id : item.productId;
    if (productId) cart[String(productId)] = Number(item.quantity) || 1;
  }
  return cart;
}

function mergeCartMaps(first, second, validProductIds) {
  const result = { ...first };
  for (const [id, quantity] of Object.entries(second || {})) {
    if (validProductIds.has(String(id)) && isObjectId(id)) result[id] = (result[id] || 0) + Number(quantity || 0);
  }
  return result;
}

function App() {
  const [page, setPage] = useState(() => pageFromHash());
  const [products, setProducts] = useState([]);
  const [catalogSource, setCatalogSource] = useState('loading');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [shopProductsPage, setShopProductsPage] = useState(1);
  const [cart, setCart] = useState(() => readSavedState('skyshop-cart', {}));
  const [wishlist, setWishlist] = useState(() => readSavedState('skyshop-wishlist', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [detailImageIndex, setDetailImageIndex] = useState(0);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [detailReviews, setDetailReviews] = useState([]);
  const detailRequestRef = useRef(0);
  const [ordersOpen, setOrdersOpen] = useState(() => pageFromHash() === 'orders');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [myReviews, setMyReviews] = useState({});
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewSaving, setReviewSaving] = useState(false);
  const [ordersFilter, setOrdersFilter] = useState('all');
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [savingOrderId, setSavingOrderId] = useState('');
  const [cancellingOrderId, setCancellingOrderId] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('all');
  const [adminStatusDrafts, setAdminStatusDrafts] = useState({});
  const [adminProductQuery, setAdminProductQuery] = useState('');
  const [adminProductsPage, setAdminProductsPage] = useState(1);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [adminUsersError, setAdminUsersError] = useState('');
  const [adminUsersQuery, setAdminUsersQuery] = useState('');
  const [adminUsersPage, setAdminUsersPage] = useState(1);
  const [adminUsersPagination, setAdminUsersPagination] = useState({ total: 0, pages: 1, limit: 20 });
  const [adminSection, setAdminSection] = useState('dashboard');
  const [editingProductId, setEditingProductId] = useState('');
  const [productSaving, setProductSaving] = useState(false);
  const [productImageFile, setProductImageFile] = useState(null);
  const [productImagePreview, setProductImagePreview] = useState('');
  const productImageInputRef = useRef(null);
  const [coupons, setCoupons] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [availableCouponsLoading, setAvailableCouponsLoading] = useState(false);
  const [availableCouponsError, setAvailableCouponsError] = useState('');
  const [couponSaving, setCouponSaving] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState('');
  const [couponForm, setCouponForm] = useState(emptyCouponForm);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponApplying, setCouponApplying] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [productForm, setProductForm] = useState({ name: '', category: 'Fashion', description: '', price: '', oldPrice: '', stock: '', rating: '4.8', reviews: '0', tag: '', image: '', bg: '#e2efff' });
  useEffect(() => {
    if (!productImageFile) { setProductImagePreview(''); return undefined; }
    const previewUrl = URL.createObjectURL(productImageFile);
    setProductImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [productImageFile]);
  useEffect(() => {
    if (!detailProduct) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeProductDetails();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [detailProduct]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const headerSearchInputRef = useRef(null);
  const [sort, setSort] = useState('featured');
  const [theme, setTheme] = useState(() => readSavedState('skyshop-theme', 'light') === 'dark' ? 'dark' : 'light');
  const [notice, setNotice] = useState('');
  const [token, setToken] = useState(() => readSavedValue('skyshop-token'));
  const [user, setUser] = useState(() => readSavedState('skyshop-user', null));
  const isAdmin = user?.role === 'admin';
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [categoriesMenuOpen, setCategoriesMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [cancelOrderTarget, setCancelOrderTarget] = useState(null);
  const profileMenuRef = useRef(null);
  const categoriesMenuRef = useRef(null);
  const [authMode, setAuthMode] = useState('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authForm, setAuthForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' });
  const [accountSection, setAccountSection] = useState('profile');
  const [profileForm, setProfileForm] = useState(() => profileFormFromUser(readSavedState('skyshop-user', null)));
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [instantCheckoutItems, setInstantCheckoutItems] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({
    name: '', email: '', phone: '', addressLine1: '', addressLine2: '', city: '',
    province: '', postalCode: '', country: 'Philippines', paymentMethod: 'cash_on_delivery', notes: '',
  });
  const pendingGuestCart = useRef(null);
  const noticeTimer = useRef(null);

  const showNotice = useCallback((message) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem('skyshop-theme', theme); } catch { /* storage may be unavailable */ }
  }, [theme]);

  useEffect(() => {
    if (accountOpen && user) setProfileForm(profileFormFromUser(user));
  }, [accountOpen, user]);

  useEffect(() => {
    if (!profileMenuOpen) return undefined;
    const closeMenu = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') setProfileMenuOpen(false);
      if (event.type === 'pointerdown' && !profileMenuRef.current?.contains(event.target)) setProfileMenuOpen(false);
    };
    document.addEventListener('pointerdown', closeMenu);
    document.addEventListener('keydown', closeMenu);
    return () => {
      document.removeEventListener('pointerdown', closeMenu);
      document.removeEventListener('keydown', closeMenu);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (!categoriesMenuOpen) return undefined;
    const closeMenu = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') setCategoriesMenuOpen(false);
      if (event.type === 'pointerdown' && !categoriesMenuRef.current?.contains(event.target)) setCategoriesMenuOpen(false);
    };
    document.addEventListener('pointerdown', closeMenu);
    document.addEventListener('keydown', closeMenu);
    return () => {
      document.removeEventListener('pointerdown', closeMenu);
      document.removeEventListener('keydown', closeMenu);
    };
  }, [categoriesMenuOpen]);

  useEffect(() => {
    if (!cancelOrderTarget) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && cancellingOrderId !== cancelOrderTarget._id) setCancelOrderTarget(null);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [cancelOrderTarget, cancellingOrderId]);

  useEffect(() => {
    const syncPage = () => {
      const nextPage = pageFromHash();
      setPage(nextPage);
      setOrdersOpen(nextPage === 'orders');
      setCategory(({ fashion: 'Fashion', accessories: 'Accessories', tech: 'Tech', living: 'Home' })[nextPage] || 'All');
      setShopProductsPage(1);
    };
    window.addEventListener('hashchange', syncPage);
    window.addEventListener('popstate', syncPage);
    return () => {
      window.removeEventListener('hashchange', syncPage);
      window.removeEventListener('popstate', syncPage);
    };
  }, []);

  useEffect(() => {
    if (isAdmin && page !== 'admin') navigatePage('admin');
  }, [isAdmin, page]);

  const reloadProducts = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      const result = await apiRequest('/products?limit=100&sort=featured');
      const apiProducts = (result.data || []).map((product) => ({
        ...product,
        sourceImage: product.image || '',
        image: resolveProductImage(product.image, product.name),
      }));
      setProducts(apiProducts);
      setCatalogSource('api');
      // Drop stale guest cart entries after switching from the original demo IDs to MongoDB IDs.
      if (!readSavedValue('skyshop-token')) {
        const validIds = new Set(apiProducts.map((product) => String(product._id)));
        setCart((previous) => Object.fromEntries(Object.entries(previous).filter(([id]) => validIds.has(String(id)))));
      }
    } catch (error) {
      setProducts([]);
      setCatalogSource('demo');
      setCatalogError(error.message);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const result = await apiRequest('/orders?limit=50');
      setOrders(result.data || []);
      try {
        const reviewResult = await apiRequest('/reviews/mine');
        setMyReviews(Object.fromEntries((reviewResult.data || []).map((review) => [reviewKey(review.orderId, review.productId), review])));
      } catch {
        setMyReviews({});
      }
    } catch (error) {
      setOrdersError(error.message || 'Could not load your orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const loadAdminOrders = useCallback(async () => {
    setAdminLoading(true);
    setAdminError('');
    try {
      const result = await apiRequest('/orders?limit=100');
      setAdminOrders(result.data || []);
    } catch (error) {
      setAdminError(error.message || 'Could not load order data.');
    } finally {
      setAdminLoading(false);
    }
  }, []);

  const loadAdminUsers = useCallback(async () => {
    setAdminUsersLoading(true);
    setAdminUsersError('');
    try {
      const query = new URLSearchParams({ page: String(adminUsersPage), limit: '20', search: adminUsersQuery.trim() });
      const result = await apiRequest(`/users?${query.toString()}`);
      setAdminUsers(result.data || []);
      setAdminUsersPagination(result.pagination || { total: 0, pages: 1, limit: 20 });
    } catch (error) {
      setAdminUsersError(error.message || 'Could not load registered users.');
    } finally {
      setAdminUsersLoading(false);
    }
  }, [adminUsersPage, adminUsersQuery]);

  const loadCoupons = useCallback(async () => {
    setCouponsLoading(true);
    try {
      const result = await apiRequest('/coupons');
      setCoupons(result.data || []);
    } catch (error) {
      showNotice(error.message || 'Could not load coupons.');
    } finally {
      setCouponsLoading(false);
    }
  }, [showNotice]);

  const loadAvailableCoupons = useCallback(async () => {
    setAvailableCouponsLoading(true);
    setAvailableCouponsError('');
    try {
      const result = await apiRequest('/coupons/available');
      setAvailableCoupons(result.data || []);
    } catch (error) {
      setAvailableCouponsError(error.message || 'Could not load vouchers right now.');
    } finally {
      setAvailableCouponsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ordersOpen && token) loadOrders();
  }, [ordersOpen, token, loadOrders]);

  useEffect(() => {
    if (page === 'admin' && token && user?.role === 'admin') loadAdminOrders();
  }, [page, token, user?.role, loadAdminOrders]);

  useEffect(() => {
    if (page === 'admin' && adminSection === 'coupons' && token && user?.role === 'admin') loadCoupons();
  }, [page, adminSection, token, user?.role, loadCoupons]);

  useEffect(() => {
    if (page !== 'admin' || adminSection !== 'users' || !token || user?.role !== 'admin') return undefined;
    const timer = window.setTimeout(loadAdminUsers, adminUsersQuery ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [page, adminSection, token, user?.role, loadAdminUsers, adminUsersQuery]);

  useEffect(() => {
    if (page === 'vouchers') loadAvailableCoupons();
  }, [page, loadAvailableCoupons]);

  useEffect(() => { reloadProducts(); }, [reloadProducts]);

  // Verify any saved login after the app starts.
  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    apiRequest('/auth/me').then((result) => {
      if (!active) return;
      setUser(result.data);
      writeSavedValue('skyshop-user', JSON.stringify(result.data));
    }).catch(() => {
      if (!active) return;
      removeSavedValue('skyshop-token');
      removeSavedValue('skyshop-user');
      setToken('');
      setUser(null);
    });
    return () => { active = false; };
    // Initial session validation only; the endpoint is called again after a new login via the cart sync effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep a signed-in user's cart in MongoDB. On first login, merge valid guest items into their server cart.
  const syncRemoteCart = useCallback(async () => {
    try {
      const result = await apiRequest('/carts/me');
      let serverCart = cartMapFromResponse(result.data);
      const guestCart = pendingGuestCart.current;
      pendingGuestCart.current = null;
      if (guestCart && Object.keys(guestCart).length) {
        const ids = new Set(products.map((product) => String(product._id)));
        const merged = mergeCartMaps(serverCart, guestCart, ids);
        if (Object.keys(merged).length) {
          const saved = await apiRequest('/carts/me', {
            method: 'PUT',
            body: { items: Object.entries(merged).map(([productId, quantity]) => ({ productId, quantity })) },
          });
          serverCart = cartMapFromResponse(saved.data);
        }
      }
      setCart(serverCart);
    } catch (error) {
      if (error.status === 401) {
        removeSavedValue('skyshop-token');
        removeSavedValue('skyshop-user');
        setToken('');
        setUser(null);
        setCart(readSavedState('skyshop-cart', {}));
      }
      showNotice(error.message || 'Could not load your saved cart.');
    }
  }, [products, showNotice]);

  useEffect(() => {
    if (token && catalogSource === 'api') syncRemoteCart();
  }, [token, catalogSource, syncRemoteCart]);

  // If a saved token is rejected, reconcile the local guest cart against the live catalogue.
  useEffect(() => {
    if (token || catalogSource !== 'api') return;
    const validIds = new Set(products.map((product) => String(product._id)));
    setCart((previous) => {
      const next = Object.fromEntries(Object.entries(previous).filter(([id]) => validIds.has(String(id))));
      return Object.keys(next).length === Object.keys(previous).length ? previous : next;
    });
  }, [token, catalogSource, products]);

  // Guest carts stay in localStorage. Signed-in carts are stored in MongoDB instead.
  useEffect(() => {
    if (!token) {
      try { window.localStorage.setItem('skyshop-cart', JSON.stringify(cart)); } catch { /* storage may be unavailable */ }
    }
  }, [cart, token]);
  useEffect(() => {
    try { window.localStorage.setItem('skyshop-wishlist', JSON.stringify(wishlist)); } catch { /* storage may be unavailable */ }
  }, [wishlist]);

  const visibleProducts = useMemo(() => {
    let list = products.filter((product) =>
      (category === 'All' || product.category === category) &&
      product.name.toLowerCase().includes(search.toLowerCase())
    );
    if (page === 'new-arrivals') list = [...list].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    else if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return list;
  }, [products, category, search, sort, page]);
  const shopProductsPageSize = 12;
  const shopProductsPageCount = Math.max(1, Math.ceil(visibleProducts.length / shopProductsPageSize));
  const currentShopProductsPage = Math.min(shopProductsPage, shopProductsPageCount);
  const paginatedProducts = visibleProducts.slice((currentShopProductsPage - 1) * shopProductsPageSize, currentShopProductsPage * shopProductsPageSize);

  const visibleOrders = useMemo(() => orders.filter((order) => {
    if (ordersFilter === 'active') return !['delivered', 'cancelled'].includes(order.status);
    if (ordersFilter === 'delivered' || ordersFilter === 'cancelled') return order.status === ordersFilter;
    return true;
  }), [orders, ordersFilter]);

  const adminFilteredOrders = useMemo(() => adminOrders.filter((order) => (
    adminStatusFilter === 'all' || order.status === adminStatusFilter
  )), [adminOrders, adminStatusFilter]);
  const adminFilteredProducts = useMemo(() => products.filter((product) => {
    const query = adminProductQuery.trim().toLowerCase();
    return !query || [product.name, product.category, product.description].some((value) => String(value || '').toLowerCase().includes(query));
  }), [products, adminProductQuery]);
  const adminProductsPageSize = 10;
  const adminProductsPageCount = Math.max(1, Math.ceil(adminFilteredProducts.length / adminProductsPageSize));
  const currentAdminProductsPage = Math.min(adminProductsPage, adminProductsPageCount);
  const paginatedAdminProducts = adminFilteredProducts.slice(
    (currentAdminProductsPage - 1) * adminProductsPageSize,
    currentAdminProductsPage * adminProductsPageSize,
  );
  const adminStats = useMemo(() => {
    const activeSalesOrders = adminOrders.filter((order) => order.status !== 'cancelled');
    const grossSales = activeSalesOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const deliveredSales = adminOrders.filter((order) => order.status === 'delivered').reduce((sum, order) => sum + Number(order.total || 0), 0);
    const openOrders = adminOrders.filter((order) => !['delivered', 'cancelled'].includes(order.status)).length;
    return {
      grossSales,
      deliveredSales,
      openOrders,
      averageOrder: activeSalesOrders.length ? grossSales / activeSalesOrders.length : 0,
    };
  }, [adminOrders]);
  const monthlySales = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(today.getFullYear(), today.getMonth() - (5 - index), 1);
      const total = adminOrders.reduce((sum, order) => {
        const date = new Date(order.createdAt);
        if (order.status === 'cancelled' || date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) return sum;
        return sum + Number(order.total || 0);
      }, 0);
      return { label: new Intl.DateTimeFormat('en-PH', { month: 'short' }).format(month), total };
    });
  }, [adminOrders]);

  const cartItems = products.filter((product) => cart[product._id]).map((product) => ({ ...product, quantity: cart[product._id] }));
  const checkoutItems = instantCheckoutItems || cartItems;
  const checkoutSubtotal = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const savedProducts = products.filter((product) => wishlist.includes(product._id));
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + Number(quantity || 0), 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const detailImages = detailProduct ? [...new Set([detailProduct.image, ...(Array.isArray(detailProduct.images) ? detailProduct.images : []), ...(Array.isArray(detailProduct.gallery) ? detailProduct.gallery : [])].filter(Boolean).map((image) => resolveProductImage(image, detailProduct.name)))] : [];
  const detailStock = Math.max(0, Number(detailProduct?.stock) || 0);
  const detailAddableStock = Math.max(0, detailStock - Number(cart[detailProduct?._id] || 0));
  const checkoutDiscount = Number(appliedCoupon?.discount || 0);
  const checkoutShippingFee = checkoutSubtotal === 0 || checkoutSubtotal >= 1500 ? 0 : 100;
  const checkoutTotal = Math.max(0, checkoutSubtotal - checkoutDiscount) + checkoutShippingFee;

  function closeProductDetails() {
    detailRequestRef.current += 1;
    setDetailProduct(null);
    setDetailLoading(false);
  }

  async function openProductDetails(product) {
    const requestId = ++detailRequestRef.current;
    setDetailProduct(product);
    setDetailImageIndex(0);
    setDetailQuantity(1);
    setDetailError('');
    setDetailReviews([]);
    if (!isObjectId(product._id) || catalogSource !== 'api') return;
    setDetailLoading(true);
    try {
      const [productResult, reviewsResult] = await Promise.all([
        apiRequest(`/products/${product._id}`),
        apiRequest(`/reviews/product/${product._id}`),
      ]);
      if (requestId === detailRequestRef.current) {
        setDetailProduct({ ...product, ...productResult.data, image: resolveProductImage(productResult.data.image, productResult.data.name) });
        setDetailReviews(reviewsResult.data || []);
      }
    } catch (error) {
      if (requestId === detailRequestRef.current) setDetailError(error.message || 'Could not load full product details.');
    } finally {
      if (requestId === detailRequestRef.current) setDetailLoading(false);
    }
  }

  function openReviewForm(order, item) {
    const productId = typeof item.productId === 'object' ? item.productId?._id : item.productId;
    const existing = myReviews[reviewKey(order._id, productId)];
    setReviewTarget({ orderId: order._id, productId, name: item.name, existing });
    setReviewForm({ rating: existing?.rating || 5, comment: existing?.comment || '' });
  }

  async function submitProductReview(event) {
    event.preventDefault();
    if (!reviewTarget) return;
    setReviewSaving(true);
    try {
      const result = await apiRequest('/reviews', {
        method: 'POST',
        body: { orderId: reviewTarget.orderId, productId: reviewTarget.productId, rating: reviewForm.rating, comment: reviewForm.comment.trim() },
      });
      setMyReviews((previous) => ({ ...previous, [reviewKey(reviewTarget.orderId, reviewTarget.productId)]: result.data }));
      setReviewTarget(null);
      showNotice('Thanks! Your review was saved.');
      await Promise.all([loadOrders(), reloadProducts()]);
      if (detailProduct?._id === reviewTarget.productId) openProductDetails(detailProduct);
    } catch (error) {
      showNotice(error.message || 'Could not save your review.');
    } finally {
      setReviewSaving(false);
    }
  }

  async function addToCart(product, quantityToAdd = 1) {
    const amount = Math.max(1, Number(quantityToAdd) || 1);
    const newQuantity = Number(cart[product._id] || 0) + amount;
    if ((!token || catalogSource !== 'api') && Number.isFinite(Number(product.stock)) && newQuantity > Number(product.stock)) {
      showNotice(`Only ${product.stock} unit(s) of ${product.name} are in stock.`);
      return;
    }
    if (token && catalogSource === 'api' && isObjectId(product._id)) {
      try {
        const result = await apiRequest(`/carts/me/items/${product._id}`, { method: 'PATCH', body: { quantity: newQuantity } });
        setCart(cartMapFromResponse(result.data));
      } catch (error) {
        showNotice(error.message);
        return;
      }
    } else {
      setCart((previous) => ({ ...previous, [product._id]: (previous[product._id] || 0) + amount }));
    }
    showNotice(`${amount} × ${product.name} added to your bag${!token ? ' · sign in to sync across devices' : ''}`);
    setDetailProduct(null);
  }

  async function setCartQuantity(id, quantity) {
    const nextQuantity = Math.max(0, Number(quantity) || 0);
    if (token && catalogSource === 'api' && isObjectId(id)) {
      try {
        const result = await apiRequest(`/carts/me/items/${id}`, { method: 'PATCH', body: { quantity: nextQuantity } });
        setCart(cartMapFromResponse(result.data));
      } catch (error) {
        showNotice(error.message);
      }
      return;
    }
    setCart((previous) => {
      const next = { ...previous };
      if (nextQuantity <= 0) delete next[id];
      else next[id] = nextQuantity;
      return next;
    });
  }

  function changeQty(id, delta) { setCartQuantity(id, (Number(cart[id]) || 0) + delta); }
  function toggleWish(id) { setWishlist((previous) => previous.includes(id) ? previous.filter((savedId) => savedId !== id) : [...previous, id]); }
  function navigatePage(nextPage) {
    setPage(nextPage);
    setOrdersOpen(nextPage === 'orders');
    setCategory(({ fashion: 'Fashion', accessories: 'Accessories', tech: 'Tech', living: 'Home' })[nextPage] || 'All');
    setShopProductsPage(1);
    setMobileMenu(false);
    setMobileSearchOpen(false);
    setProfileMenuOpen(false);
    setCategoriesMenuOpen(false);
    const nextHash = `#/${nextPage}`;
    if (window.location.hash !== nextHash) window.history.pushState(null, '', nextHash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function changeShopProductsPage(nextPage) {
    setShopProductsPage(Math.min(shopProductsPageCount, Math.max(1, nextPage)));
    window.requestAnimationFrame(() => document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function toggleMobileSearch() {
    if (mobileSearchOpen) {
      setMobileSearchOpen(false);
      return;
    }
    setMobileSearchOpen(true);
    window.requestAnimationFrame(() => headerSearchInputRef.current?.focus());
  }

  function goProducts() { navigatePage('shop'); }

  function openOrders() {
    setMobileMenu(false);
    setProfileMenuOpen(false);
    if (!token || !user) {
      setAuthMode('login');
      setAccountOpen(true);
      showNotice('Sign in to view and track your orders.');
      return;
    }
    navigatePage('orders');
  }

  function openAdmin() {
    setMobileMenu(false);
    if (!token || !user) {
      setAuthMode('login');
      setAccountOpen(true);
      showNotice('Sign in with an admin account to open the dashboard.');
      return;
    }
    if (user.role !== 'admin') {
      showNotice('The admin dashboard is only available to admin accounts.');
      return;
    }
    navigatePage('admin');
  }

  async function saveAdminOrderStatus(orderId, currentStatus) {
    const status = adminStatusDrafts[orderId] || currentStatus;
    if (status === currentStatus) return;
    setSavingOrderId(orderId);
    try {
      const result = await apiRequest(`/orders/${orderId}`, { method: 'PATCH', body: { status } });
      setAdminOrders((previous) => previous.map((order) => order._id === orderId ? result.data : order));
      setAdminStatusDrafts((previous) => { const next = { ...previous }; delete next[orderId]; return next; });
      showNotice(`Order #${String(orderId).slice(-8).toUpperCase()} updated to ${orderStatusLabel(status)}.`);
    } catch (error) {
      showNotice(error.message || 'Could not update this order.');
    } finally {
      setSavingOrderId('');
    }
  }

  async function cancelCustomerOrder(order) {
    setCancellingOrderId(order._id);
    try {
      const result = await apiRequest(`/orders/${order._id}/cancel`, { method: 'PATCH' });
      setOrders((previous) => previous.map((item) => item._id === order._id ? result.data : item));
      setCancelOrderTarget(null);
      showNotice(result.message || 'Your order has been cancelled.');
      await reloadProducts();
    } catch (error) {
      setCancelOrderTarget(null);
      showNotice(error.message || 'Could not cancel this order. Please refresh and try again.');
    } finally {
      setCancellingOrderId('');
    }
  }

  function resetProductForm() {
    setEditingProductId('');
    setProductImageFile(null);
    setProductForm({ name: '', category: 'Fashion', description: '', price: '', oldPrice: '', stock: '', rating: '4.8', reviews: '0', tag: '', image: '', bg: '#e2efff' });
  }

  function editProduct(product) {
    setEditingProductId(product._id);
    setProductImageFile(null);
    setProductForm({
      name: product.name || '', category: product.category || 'Fashion', description: product.description || '',
      price: String(product.price ?? ''), oldPrice: product.oldPrice == null ? '' : String(product.oldPrice),
      stock: String(product.stock ?? 0), rating: String(product.rating ?? 0), reviews: String(product.reviews ?? 0),
      tag: product.tag || '', image: product.sourceImage || product.image || '', bg: product.bg || '#e2efff',
    });
    document.getElementById('admin-product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function saveProduct(event) {
    event.preventDefault();
    setProductSaving(true);
    let image = productForm.image.trim();
    try {
      if (productImageFile) {
        const token = window.localStorage.getItem('skyshop-token');
        const uploadResponse = await fetch(`${API_BASE_URL}/products/image`, {
          method: 'POST',
          headers: { 'Content-Type': productImageFile.type, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: productImageFile,
        });
        const uploadResult = await uploadResponse.json().catch(() => ({}));
        if (!uploadResponse.ok) throw new Error(uploadResult.message || 'Could not upload this image.');
        const apiOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
        image = `${apiOrigin}${uploadResult.data.image}`;
        setProductForm((previous) => ({ ...previous, image }));
        setProductImageFile(null);
      }
    } catch (error) {
      setProductSaving(false);
      showNotice(error.message || 'Could not upload this image.');
      return;
    }
    const payload = {
      name: productForm.name.trim(), category: productForm.category, description: productForm.description.trim(),
      price: Number(productForm.price), stock: Number(productForm.stock), rating: Number(productForm.rating),
      reviews: Number(productForm.reviews || 0), tag: productForm.tag.trim(), image, bg: productForm.bg,
      oldPrice: productForm.oldPrice === '' ? null : Number(productForm.oldPrice),
    };
    try {
      const result = await apiRequest(editingProductId ? `/products/${editingProductId}` : '/products', {
        method: editingProductId ? 'PATCH' : 'POST', body: payload,
      });
      resetProductForm();
      await reloadProducts();
      showNotice(result.message || (editingProductId ? 'Product updated.' : 'Product added.'));
    } catch (error) {
      showNotice(error.message || 'Could not save this product.');
    } finally {
      setProductSaving(false);
    }
  }

  function chooseProductImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const supportedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    if (!supportedTypes.includes(file.type)) {
      showNotice('Choose a JPG, PNG, WebP, GIF, or AVIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showNotice('Choose an image smaller than 5 MB.');
      return;
    }
    setProductImageFile(file);
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete “${product.name}”?`)) return;
    try {
      const result = await apiRequest(`/products/${product._id}`, { method: 'DELETE' });
      if (editingProductId === product._id) resetProductForm();
      await reloadProducts();
      showNotice(result.message || 'Product deleted.');
    } catch (error) {
      showNotice(error.message || 'Could not delete this product.');
    }
  }

  function resetCouponForm() {
    setEditingCouponId('');
    setCouponForm(emptyCouponForm());
  }

  function editCoupon(coupon) {
    setEditingCouponId(coupon._id);
    setCouponForm({
      code: coupon.code || '', type: coupon.type || 'percentage', value: String(coupon.value ?? ''),
      minimumSubtotal: String(coupon.minimumSubtotal ?? 0), maxDiscount: coupon.maxDiscount == null ? '' : String(coupon.maxDiscount),
      usageLimit: coupon.usageLimit == null ? '' : String(coupon.usageLimit), startsAt: toLocalDateTime(coupon.startsAt),
      expiresAt: toLocalDateTime(coupon.expiresAt), active: coupon.active !== false,
    });
    document.getElementById('admin-coupon-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function saveCoupon(event) {
    event.preventDefault();
    setCouponSaving(true);
    const payload = {
      ...couponForm,
      code: couponForm.code.trim().toUpperCase(),
      value: Number(couponForm.value),
      minimumSubtotal: Number(couponForm.minimumSubtotal || 0),
      maxDiscount: couponForm.type === 'percentage' && couponForm.maxDiscount !== '' ? Number(couponForm.maxDiscount) : null,
      usageLimit: couponForm.usageLimit !== '' ? Number(couponForm.usageLimit) : null,
      startsAt: couponForm.startsAt ? new Date(couponForm.startsAt).toISOString() : null,
      expiresAt: couponForm.expiresAt ? new Date(couponForm.expiresAt).toISOString() : null,
    };
    try {
      const result = await apiRequest(editingCouponId ? `/coupons/${editingCouponId}` : '/coupons', {
        method: editingCouponId ? 'PATCH' : 'POST', body: payload,
      });
      resetCouponForm();
      await loadCoupons();
      showNotice(result.message || (editingCouponId ? 'Coupon updated.' : 'Coupon created.'));
    } catch (error) {
      showNotice(error.message || 'Could not save this coupon.');
    } finally {
      setCouponSaving(false);
    }
  }

  async function deleteCoupon(coupon) {
    if (!window.confirm(`Delete coupon “${coupon.code}”?`)) return;
    try {
      const result = await apiRequest(`/coupons/${coupon._id}`, { method: 'DELETE' });
      if (editingCouponId === coupon._id) resetCouponForm();
      await loadCoupons();
      showNotice(result.message || 'Coupon deleted.');
    } catch (error) {
      showNotice(error.message || 'Could not delete this coupon.');
    }
  }

  async function applyCheckoutCoupon() {
    setCouponApplying(true);
    setCouponError('');
    try {
      const result = await apiRequest('/coupons/validate', {
        method: 'POST', body: { code: couponCodeInput.trim(), subtotal: checkoutSubtotal },
      });
      setAppliedCoupon(result.data);
      setCouponCodeInput(result.data.code);
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(error.message || 'Could not apply this coupon.');
    } finally {
      setCouponApplying(false);
    }
  }

  async function copyVoucherCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      showNotice(`${code} copied. Enter it at checkout.`);
    } catch {
      setCouponCodeInput(code);
      showNotice(`Use ${code} at checkout.`);
    }
  }

  function openAccount() {
    setProfileMenuOpen((open) => !open);
  }

  async function saveAccountProfile(event) {
    event.preventDefault();
    setProfileSaving(true);
    try {
      const result = await apiRequest('/auth/me', { method: 'PATCH', body: {
        firstName: profileForm.firstName.trim(), lastName: profileForm.lastName.trim(), email: profileForm.email.trim(), phone: profileForm.phone.trim(),
        shippingAddress: {
          addressLine1: profileForm.addressLine1.trim(), addressLine2: profileForm.addressLine2.trim(), city: profileForm.city.trim(),
          province: profileForm.province.trim(), postalCode: profileForm.postalCode.trim(), country: profileForm.country.trim() || 'Philippines',
        },
      } });
      setUser(result.data);
      window.localStorage.setItem('skyshop-user', JSON.stringify(result.data));
      setCheckoutForm((previous) => ({
        ...previous, name: `${result.data.firstName} ${result.data.lastName}`.trim(), email: result.data.email, phone: result.data.phone || '',
        ...checkoutAddressFromUser(result.data),
      }));
      showNotice(result.message || 'Personal information saved.');
    } catch (error) {
      showNotice(error.message || 'Could not save your personal information.');
    } finally {
      setProfileSaving(false);
    }
  }

  async function changeAccountPassword(event) {
    event.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showNotice('Your new passwords do not match.');
      return;
    }
    setPasswordSaving(true);
    try {
      const result = await apiRequest('/auth/me/password', { method: 'PATCH', body: { currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword } });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showNotice(result.message || 'Password changed.');
    } catch (error) {
      showNotice(error.message || 'Could not change your password.');
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthLoading(true);
    try {
      const body = authMode === 'register'
        ? { firstName: authForm.firstName.trim(), lastName: authForm.lastName.trim(), email: authForm.email.trim(), password: authForm.password, phone: authForm.phone.trim() }
        : { email: authForm.email.trim(), password: authForm.password };
      const result = await apiRequest(`/auth/${authMode}`, { method: 'POST', body });
      pendingGuestCart.current = { ...cart };
      writeSavedValue('skyshop-token', result.token);
      writeSavedValue('skyshop-user', JSON.stringify(result.data));
      setToken(result.token);
      setUser(result.data);
      setAuthForm({ firstName: '', lastName: '', email: '', password: '', phone: '' });
      setAccountOpen(false);
      if (result.data.role === 'admin') navigatePage('admin');
      setProfileForm(profileFormFromUser(result.data));
      setCheckoutForm((previous) => ({ ...previous, name: `${result.data.firstName} ${result.data.lastName}`.trim(), email: result.data.email, phone: result.data.phone || '', ...checkoutAddressFromUser(result.data) }));
      if (result.data.role !== 'admin' && instantCheckoutItems?.length) openCheckoutWithItems(instantCheckoutItems, result.data);
      showNotice(result.message || 'You are signed in.');
    } catch (error) {
      showNotice(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function signOut() {
    removeSavedValue('skyshop-token');
    removeSavedValue('skyshop-user');
    setToken('');
    setUser(null);
    setCart({});
    setOrdersOpen(false);
    setPage('landing');
    window.history.replaceState(null, '', window.location.pathname);
    setAccountOpen(false);
    setProfileMenuOpen(false);
    setLogoutConfirmOpen(false);
    showNotice('You have signed out. Your saved server cart is still available when you sign in again.');
  }

  function requestSignOut() {
    setProfileMenuOpen(false);
    setLogoutConfirmOpen(true);
  }

  function openCheckoutWithItems(items, account = user) {
    if (catalogSource !== 'api') {
      showNotice('The backend is unavailable. Start the server and reload products before checking out.');
      return;
    }
    setInstantCheckoutItems(items === cartItems ? null : items);
    setCheckoutForm((previous) => ({
      ...previous,
      name: `${account?.firstName || ''} ${account?.lastName || ''}`.trim(),
      email: account?.email || '',
      phone: account?.phone || '',
      ...checkoutAddressFromUser(account),
    }));
    setCheckoutOpen(true);
  }

  function buyNow(product) {
    if (Number(product.stock) <= 0) {
      showNotice(`${product.name} is currently out of stock.`);
      return;
    }
    const items = [{ ...product, quantity: 1 }];
    setDetailProduct(null);
    setCouponCodeInput('');
    setCouponError('');
    setAppliedCoupon(null);
    if (!token || !user) {
      setInstantCheckoutItems(items);
      setAuthMode('login');
      setAccountOpen(true);
      showNotice('Sign in to continue with your purchase. Your bag will stay unchanged.');
      return;
    }
    openCheckoutWithItems(items);
  }

  function startCheckout() {
    if (!cartItems.length) {
      showNotice('Add a product to your bag before checking out.');
      return;
    }
    if (!token || !user) {
      setCartOpen(false);
      setAuthMode('login');
      setAccountOpen(true);
      showNotice('Sign in or create an account to place your order.');
      return;
    }
    openCheckoutWithItems(cartItems);
  }

  function closeCheckout() {
    if (instantCheckoutItems) {
      setAppliedCoupon(null);
      setCouponCodeInput('');
      setCouponError('');
    }
    setCheckoutOpen(false);
    setInstantCheckoutItems(null);
  }

  async function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (!checkoutItems.length) {
      showNotice('Your bag is empty.');
      setCheckoutOpen(false);
      return;
    }
    setCheckoutLoading(true);
    try {
      const payload = {
        customer: { name: checkoutForm.name.trim(), email: checkoutForm.email.trim(), phone: checkoutForm.phone.trim() },
        shippingAddress: {
          addressLine1: checkoutForm.addressLine1.trim(),
          addressLine2: checkoutForm.addressLine2.trim(),
          city: checkoutForm.city.trim(),
          province: checkoutForm.province.trim(),
          postalCode: checkoutForm.postalCode.trim(),
          country: checkoutForm.country.trim() || 'Philippines',
        },
        items: checkoutItems.map((item) => ({ productId: item._id, quantity: item.quantity })),
        paymentMethod: checkoutForm.paymentMethod,
        notes: checkoutForm.notes.trim(),
        couponCode: appliedCoupon?.code || '',
      };
      const result = await apiRequest('/orders', { method: 'POST', body: payload });
      if (!instantCheckoutItems) setCart({});
      setInstantCheckoutItems(null);
      setCheckoutOpen(false);
      setCartOpen(false);
      setAppliedCoupon(null);
      setCouponCodeInput('');
      navigatePage('orders');
      await reloadProducts();
      showNotice(`Order placed successfully · ${String(result.data?._id || '').slice(-8).toUpperCase()}`);
    } catch (error) {
      showNotice(error.message || 'Checkout failed. Please review your details and try again.');
    } finally {
      setCheckoutLoading(false);
    }
  }

  return (
      <div className="app-shell">
          <SiteHeader
              state={{
                  adminSection,
                  cartCount,
                  categoriesMenuOpen,
                  categoriesMenuRef,
                  headerSearchInputRef,
                  isAdmin,
                  mobileMenu,
                  mobileSearchOpen,
                  page,
                  profileMenuOpen,
                  profileMenuRef,
                  search,
                  user,
                  wishlist,
              }}
              actions={{
                  navigatePage,
                  openAccount,
                  openAdmin,
                  openOrders,
                  requestSignOut,
                  setAccountOpen,
                  setAdminSection,
                  setAdminUsersPage,
                  setAuthMode,
                  setCartOpen,
                  setCategoriesMenuOpen,
                  setMobileMenu,
                  setMobileSearchOpen,
                  setProfileMenuOpen,
                  setSearch,
                  setShopProductsPage,
                  toggleMobileSearch,
              }}
          />

          <main id="top" className={`page-${page} ${ordersOpen ? "orders-mode" : ""} ${page === 'admin' ? 'admin-mode' : ''}`}>
              <AdminPage
                  state={{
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
                  }}
                  actions={{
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
                  }}
              />
              <OrdersPage
                  state={{
                      myReviews,
                      orders,
                      ordersError,
                      ordersFilter,
                      ordersLoading,
                      token,
                      visibleOrders,
                  }}
                  actions={{
                      goProducts,
                      loadOrders,
                      openAccount,
                      openReviewForm,
                      setCancelOrderTarget,
                      setOrdersFilter,
                      setOrdersOpen,
                  }}
              />
              <VouchersPage
                  state={{
                      availableCoupons,
                      availableCouponsError,
                      availableCouponsLoading,
                  }}
                  actions={{
                      copyVoucherCode,
                      loadAvailableCoupons,
                      navigatePage,
                  }}
              />
              <StorefrontPage
                  state={{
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
                  }}
                  actions={{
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
                  }}
              />
              <StoryPage
                  actions={{
                      navigatePage,
                      showNotice,
                  }}
              />
              <SettingsPage
                  state={{
                      accountSection,
                      passwordForm,
                      passwordSaving,
                      profileForm,
                      profileSaving,
                      theme,
                      user,
                  }}
                  actions={{
                      changeAccountPassword,
                      openAccount,
                      requestSignOut,
                      saveAccountProfile,
                      setAccountSection,
                      setPasswordForm,
                      setProfileForm,
                      setTheme,
                  }}
              />
              <WishlistPage
                  state={{
                      savedProducts,
                  }}
                  actions={{
                      navigatePage,
                      openProductDetails,
                      toggleWish,
                  }}
              />
          </main>
          <SiteFooter
              actions={{
                  setOrdersOpen,
                  setPage,
              }}
          />

          <AppOverlays
              toast={{
                  notice,
                  setNotice,
              }}
              logout={{
                  logoutConfirmOpen,
                  setLogoutConfirmOpen,
                  signOut,
              }}
              cancelOrder={{
                  cancelCustomerOrder,
                  cancelOrderTarget,
                  cancellingOrderId,
                  setCancelOrderTarget,
              }}
              account={{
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
              }}
              checkout={{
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
              }}
              review={{
                  reviewForm,
                  reviewSaving,
                  reviewTarget,
                  setReviewForm,
                  setReviewTarget,
                  submitProductReview,
              }}
              productDetail={{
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
              }}
              cart={{
                  cartCount,
                  cartItems,
                  cartOpen,
                  changeQty,
                  goProducts,
                  setCartOpen,
                  setCartQuantity,
                  startCheckout,
                  subtotal,
              }}
          />

          <div className="connection-indicator" title={`API: ${API_BASE_URL}`}>
              <span
                  className={`status-dot ${catalogSource === "api" ? "connected" : ""}`}
              ></span>
              {catalogSource === "api"
                  ? "Server connected"
                  : catalogSource === "loading"
                    ? "Connecting to server…"
                    : "Demo mode · server offline"}
          </div>
      </div>
  );
}

export default App;
