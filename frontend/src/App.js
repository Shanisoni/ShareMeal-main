import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import SaveCode from './components/SaveCode/SaveCode';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { pathname, search } = useLocation();
  const { recoveryCode } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <>
      <Header />
      <main>{recoveryCode ? <SaveCode /> : <AppRoutes />}</main>
      <Footer />
    </>
  );
}
