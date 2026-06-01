import { useState } from 'react';
import { Map } from './components/Map';
import { AuthModal } from './components/AuthModal';
import { MedicalID } from './components/MedicalID';

function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('safemap_token')
  );
  const [user, setUser] = useState<any | null>(null);
  const [showMedical, setShowMedical] = useState(false);

  function handleAuth(t: string, u: any) {
    localStorage.setItem('safemap_token', t);
    setToken(t);
    setUser(u);
  }

  return (
    <div className="w-full h-screen">

      {!token && <AuthModal onAuth={handleAuth} />}

      <Map
        token={token}
        user={user}
        onOpenMedical={() => setShowMedical(true)}
      />

      {showMedical && token && (
        <MedicalID
          token={token}
          onClose={() => setShowMedical(false)}
        />
      )}
    </div>
  );
}

export default App;