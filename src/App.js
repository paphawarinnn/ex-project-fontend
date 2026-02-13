import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import ProductBrowser from './pages/ProductBrowser';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PriceAlert from './pages/PriceAlert';
import ErrorPage from './pages/ErrorPage';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext'; // ✅ import AuthProvider
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from "./pages/ResetPassword";


function App() {
  return (
    <AuthProvider>

      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductBrowser />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/price-alert" element={<PriceAlert />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="*" element={<ErrorPage />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Routes>
      </Router>

    </AuthProvider>
  );
}

export default App;
