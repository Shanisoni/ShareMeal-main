import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';

export default function App() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <>
      <Header />
      <main>
        <AppRoutes />
      </main>
      <Footer />
    </>
  );
}
