import { Route, Routes } from "react-router-dom";
import About from "./pages/about.jsx";
import Contact from "./pages/contact.jsx";
import Dashboard from "./pages/dashboard.jsx";
import Builder from "./pages/builder.jsx";
import Jobs from "./pages/jobs.jsx";
import CoverLetter from "./pages/cover-letter.jsx";
import Interview from "./pages/interview.jsx";
import Home from "./pages/home.jsx";
import Login from "./components/login.jsx";
import Signup from "./components/signup.jsx";
import Navbar from "./components/navbar.jsx";
import Footer from "./components/footer.jsx";
import Features from "./components/features.jsx";
import "./App.css";

const App = () => (
  <div className="app-shell">
    <Navbar />
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/builder" element={<Builder />} />
        <Route path="/cover-letter" element={<CoverLetter />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/features" element={<Features />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </main>
    <Footer />
  </div>
);

export default App;
