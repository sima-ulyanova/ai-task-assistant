const AppHeader = ({ user, onLogout, showActions = true }) => (
  <header className="header">
    <a
      className="header__brand"
      href="/"
      aria-label="AI Task Assistant, на главную"
    >
      <span className="header__brand-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="m6.5 12.5 3.4 3.3 7.8-8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>AI Task Assistant</span>
    </a>
    {showActions && (
      <div className="header__actions">
        <span className="header__account">
          {user?.email}
        </span>
        <button
          className="button button--secondary header__logout"
          type="button"
          onClick={onLogout}
        >
          Выйти
        </button>
      </div>
    )}
  </header>
);

export default AppHeader;
