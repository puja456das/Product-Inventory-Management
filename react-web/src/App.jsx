import { Navigate, Route, Routes } from "react-router-dom";
import { useApp } from "./context/AppContext";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import ProductDetails from "./pages/ProductDetails";
import Categories from "./pages/Categories";
import Inventory from "./pages/Inventory";

function Protected({children}) { const {user}=useApp(); return user?children:<Navigate to="/login" replace/>; }
export default function App() {
 return <Routes>
  <Route path="/login" element={<Login/>}/>
  <Route element={<Protected><DashboardLayout/></Protected>}>
   <Route path="/" element={<Dashboard/>}/>
   <Route path="/products" element={<Products/>}/>
   <Route path="/products/new" element={<AddProduct/>}/>
   <Route path="/products/:id" element={<ProductDetails/>}/>
   <Route path="/products/:id/edit" element={<AddProduct/>}/>
   <Route path="/categories" element={<Categories/>}/>
   <Route path="/inventory" element={<Inventory/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes>;
}
