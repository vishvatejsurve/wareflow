import { BrowserRouter, Routes, Route  } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';

import Dashboard from "./pages/Dashboard";
import Products from './pages/Products';
import Suppliers from "./pages/Suppliers";
import Inventory from "./pages/Inventory";
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import PurchaseOrders from "./pages/PurchaseOrders";

function App() {
  
  return (
     <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/*"
            element={
              <MainLayout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/suppliers" element={<Suppliers />} />
                  <Route path="/inventory" element={<Inventory />} />
                  <Route path="/purchase-orders" element={<PurchaseOrders />} />
                </Routes>
              </MainLayout>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
