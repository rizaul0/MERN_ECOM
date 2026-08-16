import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";

import Home from "./pages/Home.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Otp from "./components/Otp.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import ProductDetails from "./components/ProductDetails.jsx";
import AddProduct from "./components/ADMIN/AddProduct.jsx";
import AdminRoute from "./components/ADMIN/AdminRoute.jsx";
import Cart from "./components/Cart.jsx";
import Profile from "./components/Profile.jsx";
import ProfileEdit from "./components/ProfileEdit.jsx";
import Analytics from "./components/ADMIN/Analytics.jsx";
import Orders from "./components/ADMIN/Orders.jsx";
import Products from "../src/components/Products.jsx";
import Checkout from "./components/Checkout.jsx";
import OrderSuccess from "./components/OrderSuccess.jsx";
import MyOrders from "./components/MyOrders.jsx";



function App() {
  return (
    <Router>

      <Header />

      <Routes>

        {/* Home */}
        <Route
          path="/"
          element={<Home />}
        />
        {/* Products */}
        <Route
          path="/products"
          element={<Products />}
        />
        <Route
  path="/checkout"
  element={<Checkout />}
/>
        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Register */}
        <Route
          path="/register"
          element={<Register />}
        />
        <Route
  path="/my-orders"
  element={<MyOrders />}
/>
        <Route
  path="/orders/:id"
  element={<OrderSuccess />}
/>

        {/* OTP */}
        <Route
          path="/otp"
          element={<Otp />}
        />
        <Route
  path="/profile"
  element={<Profile />}

/>
<Route path="/profile/edit"
element={<ProfileEdit/>}/>
        <Route
  path="/products/:id"
  element={<ProductDetails />}
/>
<Route
path="/cart"
element ={<Cart/>}/>
<Route
  path="/admin/products/add"
  element={
    <AdminRoute>
      <AddProduct />
      
    </AdminRoute>
  }
/>
<Route
  path="/admin/analytics"
  element={
    <AdminRoute>
      <Analytics/>
      
    </AdminRoute>
  }
/>
<Route
  path="/admin/orders"
  element={
    <AdminRoute>
      <Orders/>
      
    </AdminRoute>
  }
/>


      </Routes>

      <Footer />

    </Router>
  );
}

export default App;