import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const DemoNotice = () => {
  const { user } = useAuth();
  const [blocked, setBlocked] = useState(0);

  useEffect(() => {
    const onBlocked = () => setBlocked((count) => count + 1);
    window.addEventListener('demo_read_only', onBlocked);
    return () => window.removeEventListener('demo_read_only', onBlocked);
  }, []);

  useEffect(() => {
    if (!blocked) return;
    const timer = setTimeout(() => setBlocked(0), 4000);
    return () => clearTimeout(timer);
  }, [blocked]);

  if (!user?.isDemo) return null;

  return (
    <div
      role="status"
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full border text-xs font-medium text-white shadow-lg transition-colors pointer-events-none whitespace-nowrap ${
        blocked ? 'bg-[#c2410c] border-[#f97316]' : 'bg-[#161616] border-white/20'
      }`}
    >
      {blocked ? 'Not saved: demo accounts are read-only' : 'Demo account with sample data, read-only'}
    </div>
  );
};

export default DemoNotice;
