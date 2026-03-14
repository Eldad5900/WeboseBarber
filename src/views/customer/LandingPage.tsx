import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import whatsappOriginalIcon from '../../assets/icons/whatsapp-original.svg';

function SocialIcon({ kind }: { kind: 'instagram' | 'facebook' | 'map' }) {
  if (kind === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <path d="M13.4 20v-6h2l.4-2.3h-2.4v-1.5c0-.7.2-1.2 1.2-1.2H16V7h-2c-2.2 0-3.1 1.4-3.1 3.2v1.5H9V14h1.9v6h2.5Z" fill="#0f172a" />
      </svg>
    );
  }

  if (kind === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="16.8" cy="7.5" r="1.1" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s6-5.1 6-10a6 6 0 1 0-12 0c0 4.9 6 10 6 10Zm0-7.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [language, setLanguage] = useState<'he' | 'en'>('he');

  const text = useMemo(
    () =>
      language === 'he'
        ? {
            city: 'ראשון לציון',
            title: 'Elad barber',
            subtitle: 'הזמנת תורים בקליק',
            bookNow: 'הזמן תור',
            about: 'הגעה לתורים',
            aboutText: 'שימו לב, חשוב להגיע בזמן על מנת שלא יווצרו תורים ארוכים.',
            openMenu: 'פתח תפריט',
            closeMenu: 'סגור תפריט',
            adminLogin: 'התחברות כמנהל',
            language: 'שפה',
            hebrew: 'עברית',
            english: 'English',
          }
        : {
            city: 'Rishon LeTsiyon',
            title: 'Elad barber',
            subtitle: 'Book your appointment in seconds',
            bookNow: 'Book Now',
            about: 'Arrival Policy',
            aboutText: 'Please arrive on time so we can avoid delays.',
            openMenu: 'Open menu',
            closeMenu: 'Close menu',
            adminLogin: 'Admin Login',
            language: 'Language',
            hebrew: 'Hebrew',
            english: 'English',
          },
    [language]
  );

  return (
    <div className={`landing-page ${language === 'he' ? 'rtl' : ''}`}>
      <div className="landing-hero">
        <header className="landing-topbar">
          <div className="landing-brand">Webose</div>
          <button
            type="button"
            className="hamburger-button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? text.closeMenu : text.openMenu}
          >
            ☰
          </button>
        </header>

        <div className="landing-card">
          <div className="avatar-circle">BS</div>
          <h1>{text.title}</h1>
          <p className="landing-city">{text.city}</p>
          <p className="landing-subtitle">{text.subtitle}</p>

          <div className="landing-actions">
            <Link to="/booking/verify-phone" className="book-now-button">
              {text.bookNow}
            </Link>
          </div>

          <div className="landing-contact-row">
            <button type="button" className="landing-social-button" aria-label="וואטסאפ" title="וואטסאפ">
              <img src={whatsappOriginalIcon} alt="WhatsApp" />
            </button>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="פייסבוק"
              title="פייסבוק"
            >
              <SocialIcon kind="facebook" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="אינסטגרם"
              title="אינסטגרם"
            >
              <SocialIcon kind="instagram" />
            </a>
            <a
              href="https://www.google.com/maps"
              target="_blank"
              rel="noreferrer"
              aria-label="נווט"
              title="נווט"
            >
              <SocialIcon kind="map" />
            </a>
          </div>
        </div>

        <section className="landing-info-card">
          <h3>{text.about}</h3>
          <p>{text.aboutText}</p>
        </section>
      </div>

      <aside className={`landing-menu ${menuOpen ? 'open' : ''}`}>
        <div className="landing-menu-content">
          <h3>Menu</h3>
          <Link to="/admin/login" onClick={() => setMenuOpen(false)}>
            {text.adminLogin}
          </Link>
          <div className="language-switch">
            <span>{text.language}</span>
            <div className="stack-row">
              <button
                type="button"
                className={language === 'he' ? 'selected' : ''}
                onClick={() => setLanguage('he')}
              >
                {text.hebrew}
              </button>
              <button
                type="button"
                className={language === 'en' ? 'selected' : ''}
                onClick={() => setLanguage('en')}
              >
                {text.english}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
