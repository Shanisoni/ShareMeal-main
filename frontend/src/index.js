import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/fonts.css';
import './styles/tokens.css';
import './index.css';
import './axiosConfig';
import './interceptors/authInterceptor';
import App from './App';
import { AuthProvider } from './hooks/useAuth';
import CartProvider from './hooks/useCart';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
          <ToastContainer
            position="bottom-right"
            theme="dark"
            autoClose={3000}
            limit={2}
            hideProgressBar
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
