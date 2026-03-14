import { NavLink } from 'react-router-dom';

const adminLinks = [
  { label: 'דאשבורד', to: '/admin' },
  { label: 'יומן', to: '/admin/calendar' },
  { label: 'אנליטיקה', to: '/admin/analytics' },
  { label: 'ניהול תורים', to: '/admin/settings' },
];

export function AdminNav() {
  return (
    <nav>
      <ul className="nav-list">
        {adminLinks.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to}>{link.label}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
