import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import LiveDocs from './pages/LiveDocs';
import Publications from './pages/Publications';
import Resources from './pages/Resources';
import CV from './pages/CV';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/live-docs" element={<LiveDocs />} />
            <Route path="/live-docs/:demoId" element={<LiveDocs />} />
            <Route path="/publications" element={<Publications />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/cv" element={<CV />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
