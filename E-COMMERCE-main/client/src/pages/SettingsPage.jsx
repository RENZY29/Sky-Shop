import { ArrowRight, LoaderCircle, LockKeyhole, LogOut, MapPin, Moon, Save, SlidersHorizontal, Sun, UserRound } from 'lucide-react';

export default function SettingsPage({ state, actions }) {
    const {
    accountSection,
    passwordForm,
    passwordSaving,
    profileForm,
    profileSaving,
    theme,
    user,
  } = state;
    const {
    changeAccountPassword,
    openAccount,
    requestSignOut,
    saveAccountProfile,
    setAccountSection,
    setPasswordForm,
    setProfileForm,
    setTheme,
  } = actions;

  return (
    <>
      <section className="settings-page" aria-labelledby="settings-title">
          <div className="settings-page-heading"><span className="eyebrow"><span className="eyebrow-line" /> YOUR SKYSHOP ACCOUNT</span><h1 id="settings-title">Account <em>settings.</em></h1><p>Manage your profile, password, and display preferences.</p></div>
          {!user ? (
              <div className="settings-signin"><h2>Sign in to manage your settings.</h2><p>Your saved details make future checkouts faster.</p><button className="primary-button" type="button" onClick={openAccount}>Sign in <ArrowRight size={16} /></button></div>
          ) : (
              <div className="settings-layout">
                  <aside className="settings-sidebar">
                      <div className="settings-account-summary"><span className="signed-user-icon"><UserRound size={24} /></span><strong>{user.firstName} {user.lastName}</strong><span>{user.email}</span></div>
                      <nav className="settings-menu" aria-label="Settings sections">
                          <button type="button" className={accountSection === 'profile' ? 'active' : ''} onClick={() => setAccountSection('profile')}><UserRound size={17} />Personal information</button>
                          <button type="button" className={accountSection === 'password' ? 'active' : ''} onClick={() => setAccountSection('password')}><LockKeyhole size={17} />Change password</button>
                          <button type="button" className={accountSection === 'preferences' ? 'active' : ''} onClick={() => setAccountSection('preferences')}><SlidersHorizontal size={17} />Preferences</button>
                      </nav>
                      <button className="secondary-button settings-signout" type="button" onClick={requestSignOut}><LogOut size={16} />Sign out</button>
                  </aside>
                  <div className="settings-panel">
                      {accountSection === 'profile' ? (
                          <form className="settings-form" onSubmit={saveAccountProfile}>
                              <div className="settings-panel-heading"><div><h2>Personal information</h2><p>Saved details will be filled in automatically when you check out.</p></div><span className="settings-panel-icon"><UserRound size={20} /></span></div>
                              <div className="settings-fields">
                                  <label>First name<input autoComplete="given-name" required maxLength={80} value={profileForm.firstName} onChange={(event) => setProfileForm((previous) => ({ ...previous, firstName: event.target.value }))} /></label>
                                  <label>Last name<input autoComplete="family-name" required maxLength={80} value={profileForm.lastName} onChange={(event) => setProfileForm((previous) => ({ ...previous, lastName: event.target.value }))} /></label>
                                  <label className="settings-field-wide">Email address<input type="email" autoComplete="email" required maxLength={254} value={profileForm.email} onChange={(event) => setProfileForm((previous) => ({ ...previous, email: event.target.value }))} /></label>
                                  <label className="settings-field-wide">Phone number <span className="optional-label">(optional)</span><input autoComplete="tel" maxLength={30} value={profileForm.phone} onChange={(event) => setProfileForm((previous) => ({ ...previous, phone: event.target.value }))} /></label>
                              </div>
                              <div className="settings-address-heading"><div><h3>Default delivery address</h3><p>Use this address automatically for your next order.</p></div><MapPin size={19} /></div>
                              <div className="settings-fields">
                                  <label className="settings-field-wide">Address line 1<input autoComplete="address-line1" maxLength={200} value={profileForm.addressLine1} onChange={(event) => setProfileForm((previous) => ({ ...previous, addressLine1: event.target.value }))} placeholder="House no., street, barangay" /></label>
                                  <label className="settings-field-wide">Address line 2 <span className="optional-label">(optional)</span><input autoComplete="address-line2" maxLength={200} value={profileForm.addressLine2} onChange={(event) => setProfileForm((previous) => ({ ...previous, addressLine2: event.target.value }))} placeholder="Apartment, unit, building" /></label>
                                  <label>City<input autoComplete="address-level2" maxLength={100} value={profileForm.city} onChange={(event) => setProfileForm((previous) => ({ ...previous, city: event.target.value }))} /></label>
                                  <label>Province<input autoComplete="address-level1" maxLength={100} value={profileForm.province} onChange={(event) => setProfileForm((previous) => ({ ...previous, province: event.target.value }))} /></label>
                                  <label>Postal code<input autoComplete="postal-code" maxLength={20} value={profileForm.postalCode} onChange={(event) => setProfileForm((previous) => ({ ...previous, postalCode: event.target.value }))} /></label>
                                  <label>Country<input autoComplete="country-name" maxLength={100} value={profileForm.country} onChange={(event) => setProfileForm((previous) => ({ ...previous, country: event.target.value }))} /></label>
                              </div>
                              <div className="settings-form-footer"><span>Your changes are saved to your SkyShop account.</span><button className="primary-button" type="submit" disabled={profileSaving}>{profileSaving ? <LoaderCircle size={17} className="spin-icon" /> : <Save size={16} />}{profileSaving ? 'Saving…' : 'Save changes'}</button></div>
                          </form>
                      ) : accountSection === 'password' ? (
                          <form className="settings-form settings-password-form" onSubmit={changeAccountPassword}>
                              <div className="settings-panel-heading"><div><h2>Change password</h2><p>Choose a new password to keep your account secure.</p></div><span className="settings-panel-icon"><LockKeyhole size={20} /></span></div>
                              <div className="settings-password-fields">
                                  <label>Current password<input type="password" autoComplete="current-password" required maxLength={128} value={passwordForm.currentPassword} onChange={(event) => setPasswordForm((previous) => ({ ...previous, currentPassword: event.target.value }))} /></label>
                                  <label>New password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={passwordForm.newPassword} onChange={(event) => setPasswordForm((previous) => ({ ...previous, newPassword: event.target.value }))} /><small>Use at least 8 characters.</small></label>
                                  <label>Confirm new password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm((previous) => ({ ...previous, confirmPassword: event.target.value }))} /></label>
                              </div>
                              <div className="settings-form-footer"><span>Your password is encrypted before it is saved.</span><button className="primary-button" type="submit" disabled={passwordSaving}>{passwordSaving ? <LoaderCircle size={17} className="spin-icon" /> : <LockKeyhole size={16} />}{passwordSaving ? 'Changing…' : 'Update password'}</button></div>
                          </form>
                      ) : (
                          <div className="settings-form settings-preferences-form">
                              <div className="settings-panel-heading"><div><h2>Preferences</h2><p>Personalize your SkyShop experience.</p></div><span className="settings-panel-icon"><SlidersHorizontal size={20} /></span></div>
                              <section className="settings-preference-card">
                                  <span className="settings-preference-icon">{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</span>
                                  <div><strong>Dark mode</strong><p>{theme === 'dark' ? 'A darker look that is easier on the eyes.' : 'Switch to a darker look whenever you want.'}</p></div>
                                  <button type="button" role="switch" aria-checked={theme === 'dark'} className={theme === 'dark' ? 'settings-theme-switch is-on' : 'settings-theme-switch'} onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}><span /></button>
                              </section>
                          </div>
                      )}
                  </div>
              </div>
          )}
      </section>
    </>
  );
}
