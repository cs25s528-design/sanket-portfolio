import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isDesktop, setIsDesktop] = useState(true);
  const location = useLocation();

  const toggleMenu = () => setIsOpen(!isOpen);

  useEffect(() => {
    const updateViewport = () => setIsDesktop(window.innerWidth > 900);
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const handleDropdownClick = (dropdownName) => {
    if (activeDropdown === dropdownName) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown(dropdownName);
    }
  };

  const closeAll = () => {
    setIsOpen(false);
    setActiveDropdown(null);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeAll}>
          <img src={`${import.meta.env.BASE_URL}My_photo.jpeg`} alt="Sanket Sandip Kumbhar" className="navbar-avatar" />
          <div className="navbar-title">
            <span className="navbar-name">Sanket S. Kumbhar</span>
            <span className="navbar-subtitle">Computer Vision & Document Analysis Researcher</span>
          </div>
        </Link>

        <button className="hamburger" onClick={toggleMenu} aria-label="Toggle navigation">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`navbar-links ${isOpen ? 'open' : ''}`}>
          <Link 
            to="/" 
            className={`nav-item ${isActive('/') ? 'active' : ''}`}
            onClick={closeAll}
          >
            Home
          </Link>

          {/* Live Docs Dropdown */}
          <div 
            className="nav-dropdown"
            onMouseEnter={() => isDesktop && setActiveDropdown('livedocs')}
            onMouseLeave={() => isDesktop && setActiveDropdown(null)}
          >
            <span 
              className={`nav-item ${location.pathname.startsWith('/live-docs') ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              onClick={() => handleDropdownClick('livedocs')}
            >
              Live Docs <ChevronDown size={14} />
            </span>
            {activeDropdown === 'livedocs' && (
              <div className="dropdown-menu show" onClick={closeAll}>
                <span className="dropdown-section">Classical CV</span>
                <Link to="/live-docs/averaging" className="dropdown-item">Averaging Filter</Link>
                <Link to="/live-docs/gaussian" className="dropdown-item">Gaussian Blur</Link>
                <Link to="/live-docs/median" className="dropdown-item">Median Filter</Link>
                <Link to="/live-docs/thresholding" className="dropdown-item">Thresholding</Link>
                <Link to="/live-docs/canny" className="dropdown-item">Canny Edge Detection</Link>
                <Link to="/live-docs/sobel" className="dropdown-item">Sobel Edge Detection</Link>
                <Link to="/live-docs/laplacian" className="dropdown-item">Laplacian & Marr-Hildreth</Link>
                <Link to="/live-docs/harris" className="dropdown-item">Harris Corner Detection</Link>
                <Link to="/live-docs/nms" className="dropdown-item">Non-maximum Suppression</Link>
                <span className="dropdown-section">Morphology</span>
                <Link to="/live-docs/erosion" className="dropdown-item">Erosion</Link>
                <Link to="/live-docs/dilation" className="dropdown-item">Dilation</Link>
                <Link to="/live-docs/opening" className="dropdown-item">Opening</Link>
                <Link to="/live-docs/closing" className="dropdown-item">Closing</Link>
              </div>
            )}
          </div>

          <Link 
            to="/publications" 
            className={`nav-item ${isActive('/publications') ? 'active' : ''}`}
            onClick={closeAll}
          >
            Publications
          </Link>

          <Link 
            to="/resources" 
            className={`nav-item ${isActive('/resources') ? 'active' : ''}`}
            onClick={closeAll}
          >
            Resources
          </Link>

          <Link 
            to="/cv" 
            className={`nav-item ${isActive('/cv') ? 'active' : ''}`}
            onClick={closeAll}
          >
            CV
          </Link>
        </div>
      </div>
    </nav>
  );
}
