import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function TopNav() {
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  if (!token || user?.role !== 'staff') return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ display: 'flex', gap: '1rem', padding: '1rem', background: '#f5f5f5' }}>
      <Link to="/affiliates">Affiliates</Link>
      <Link to="/commissions">Commissions</Link>
      <Link to="/payouts">Payouts</Link>
      <button type="button" onClick={handleLogout}>
        Logout
      </button>
    </nav>
  );
}

export default TopNav;
