import { ChevronDown, Heart, LockKeyhole, LogOut, Menu, Package, Search, ShoppingBag, UserRound, X } from 'lucide-react';

export default function SiteHeader({ state, actions }) {
    const {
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
  } = state;
    const {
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
  } = actions;

  return (
    <>
      <header className={page === 'admin' || isAdmin ? 'site-header admin-header' : 'site-header'}>
          <button
              className="mobile-menu icon-button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle menu"
          >
              <Menu size={21} />
          </button>
          <a className="brand" href={isAdmin ? '#/admin' : '#/landing'} aria-label={isAdmin ? 'Admin dashboard' : 'SkyShop home'} onClick={(event) => { event.preventDefault(); navigatePage(isAdmin ? 'admin' : 'landing'); }}>
              <span className="brand-mark">
                  <span></span>
                  <span></span>
                  <span></span>
              </span>
              <span>
                  skyshop<span className="brand-period">.</span>
              </span>
          </a>
          <nav className={mobileMenu ? "main-nav nav-open" : "main-nav"}>
              {page === 'admin' || isAdmin ? (
                <>
                  <button className={adminSection === 'dashboard' ? 'nav-orders-link active' : 'nav-orders-link'} type="button" onClick={() => { setAdminSection('dashboard'); setMobileMenu(false); }}>Dashboard</button>
                  <button className={adminSection === 'products' ? 'nav-orders-link active' : 'nav-orders-link'} type="button" onClick={() => { setAdminSection('products'); setMobileMenu(false); }}>Products</button>
                  <button className={adminSection === 'coupons' ? 'nav-orders-link active' : 'nav-orders-link'} type="button" onClick={() => { setAdminSection('coupons'); setMobileMenu(false); }}>Coupons</button>
                  <button className={adminSection === 'users' ? 'nav-orders-link active' : 'nav-orders-link'} type="button" onClick={() => { setAdminSection('users'); setAdminUsersPage(1); setMobileMenu(false); }}>Users</button>
                </>
              ) : (
                <>
              <a className={page === 'landing' ? 'active' : ''} href="#/landing" onClick={(event) => { event.preventDefault(); navigatePage('landing'); }}>Home</a>
              <a className={page === 'shop' ? 'active' : ''} href="#/shop" onClick={(event) => { event.preventDefault(); navigatePage('shop'); }}>Shop all</a>
              <a className={page === 'new-arrivals' ? 'active' : ''} href="#/new-arrivals" onClick={(event) => { event.preventDefault(); navigatePage('new-arrivals'); }}>New arrivals</a>
              <div className="categories-nav-wrap" ref={categoriesMenuRef}>
                <button className={`nav-orders-link categories-nav-trigger ${['fashion', 'accessories', 'tech', 'living'].includes(page) ? 'active' : ''}`} type="button" aria-haspopup="menu" aria-expanded={categoriesMenuOpen} onClick={() => setCategoriesMenuOpen((open) => !open)}>
                  Categories <ChevronDown size={14} className={categoriesMenuOpen ? 'profile-chevron is-open' : 'profile-chevron'} />
                </button>
                {categoriesMenuOpen && <div className="categories-dropdown" role="menu" aria-label="Product categories">
                  {[['fashion', 'Fashion'], ['accessories', 'Accessories'], ['tech', 'Tech'], ['living', 'Home & Living']].map(([route, label]) => <button key={route} type="button" role="menuitem" className={page === route ? 'active' : ''} onClick={() => navigatePage(route)}>{label}</button>)}
                </div>}
              </div>
              <a className={page === 'vouchers' ? 'active' : ''} href="#/vouchers" onClick={(event) => { event.preventDefault(); navigatePage('vouchers'); }}>Vouchers</a>
              <a className={page === 'story' ? 'active' : ''} href="#/story" onClick={(event) => { event.preventDefault(); navigatePage('story'); }}>Our story</a>
              {user?.role === 'admin' && (
                  <button className={page === 'admin' ? 'nav-orders-link active' : 'nav-orders-link'} type="button" onClick={openAdmin}>
                      Admin dashboard
                  </button>
              )}
                </>
              )}
          </nav>
          <div className="header-actions">
              {isAdmin ? null : page === 'admin' ? (
                <button className="admin-view-store" type="button" onClick={() => navigatePage('landing')}>View store</button>
              ) : (
                <>
              <div className={`header-search ${mobileSearchOpen ? 'mobile-search-open' : ''}`} role="search">
                  <button type="button" className="header-search-toggle" onClick={toggleMobileSearch} aria-label={mobileSearchOpen ? 'Close search' : 'Open search'} aria-expanded={mobileSearchOpen}>
                      {mobileSearchOpen ? <X size={18} /> : <Search size={17} />}
                  </button>
                  <input
                      ref={headerSearchInputRef}
                      aria-label="Search products"
                      placeholder="Find your next fave..."
                      value={search}
                      onChange={(event) => {
                          setSearch(event.target.value);
                          setShopProductsPage(1);
                          if (event.target.value) {
                              if (page === 'story' || page === 'orders') {
                                  navigatePage('shop');
                                  if (window.matchMedia('(max-width: 800px)').matches) {
                                      setMobileSearchOpen(true);
                                      window.requestAnimationFrame(() => headerSearchInputRef.current?.focus());
                                  }
                                  window.setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 0);
                              } else {
                                  document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
                              }
                          }
                      }}
                  />
                  <kbd>⌘ K</kbd>
              </div>
                </>
              )}
              {page !== 'admin' && !isAdmin && (
                <button className="bag-button" type="button" onClick={() => setCartOpen(true)} aria-label={`Shopping bag, ${cartCount} items`}>
                    <ShoppingBag size={19} /><span className="bag-count" aria-hidden="true">{cartCount > 9 ? '9+' : cartCount}</span>
                </button>
              )}
              <div className="profile-menu-wrap" ref={profileMenuRef}>
                  <button className="account-button" type="button" onClick={openAccount} aria-haspopup="menu" aria-expanded={profileMenuOpen} aria-label="Open profile menu">
                      <UserRound size={17} /><span>{user ? 'Profile' : 'Account'}</span><ChevronDown size={14} className={profileMenuOpen ? 'profile-chevron is-open' : 'profile-chevron'} />
                  </button>
                  {profileMenuOpen && <div className="profile-dropdown" role="menu" aria-label="Profile menu">
                      {user && <div className="profile-dropdown-user"><strong>{user.firstName} {user.lastName}</strong><span>{user.email}</span></div>}
                      {user ? <>
                          {user.role !== 'admin' && <>
                              <button type="button" role="menuitem" onClick={openOrders}><Package size={16} />My orders</button>
                              <button type="button" role="menuitem" onClick={() => navigatePage('wishlist')}><Heart size={16} />My wishlist{wishlist.length > 0 && <span className="profile-menu-count">{wishlist.length}</span>}</button>
                          </>}
                          {user.role !== 'admin' && <button type="button" role="menuitem" onClick={() => navigatePage('settings')}><UserRound size={16} />Settings</button>}
                          <div className="profile-dropdown-divider" />
                          <button type="button" role="menuitem" className="profile-logout-item" onClick={requestSignOut}><LogOut size={16} />Log out</button>
                      </> : <>
                          <button type="button" role="menuitem" onClick={() => { setProfileMenuOpen(false); setAuthMode('login'); setAccountOpen(true); }}><LockKeyhole size={16} />Sign in</button>
                          <button type="button" role="menuitem" onClick={() => { setProfileMenuOpen(false); setAuthMode('register'); setAccountOpen(true); }}><UserRound size={16} />Create account</button>
                      </>}
                  </div>}
              </div>
          </div>
      </header>
    </>
  );
}
