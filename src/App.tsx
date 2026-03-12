import { useAuth } from './utils/AuthContext';
import { Auth } from './components/Auth';
import { supabase } from './utils/supabase';

function App() {
  const { user, loading } = useAuth();

  const handleSignOut = () => {
    supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>
        Loading...
      </div>
    );
  }

  return (
    <div className="container">
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
        }}
      >
        <h1 style={{ margin: 0 }}>BillShare</h1>
        {user && (
          <button
            onClick={handleSignOut}
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            Sign Out
          </button>
        )}
      </header>

      {!user ? (
        <Auth />
      ) : (
        <div className="card glass">
          <h2>Dashboard</h2>
          <p>Welcome, {user.email}! This is your dashboard.</p>
        </div>
      )}
    </div>
  );
}

export default App;
