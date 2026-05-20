import React from "react";
import Home from "./pages/home.jsx";
import { Routes, Route } from "react-router-dom";
import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import Navbar from "./components/navbar.jsx";
import Footer from "./components/footer.jsx";
import Features from "./components/features.jsx";
// import router from "react-router-dom";

const App = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#050816] via-[#0B1120] to-[#111827] pt-16">
      
        <Navbar />
        
        
        

         <Routes>

          

          <Route path="/" element={<Home />} />

          <Route path="/Login" element={<Login/>} />

          <Route path="/Signup" element={<Signup/>} />

          <Route path="/features" element={<Features/>} />

          

          </Routes>

        <Footer />
    

    </div>
  );
};

export default App;