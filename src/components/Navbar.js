'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HiMenu, HiX } from 'react-icons/hi';
import { BiBuildingHouse } from 'react-icons/bi';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} style={scrolled ? {} : { background: 'rgba(10,22,40,0.7)', backdropFilter: 'blur(10px)' }}>
      <div className="navbar-inner">
        <Link href="/" className="navbar-logo">
          <div className="navbar-logo-icon">
            <BiBuildingHouse />
          </div>
          PropVista
        </Link>

        <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <HiX /> : <HiMenu />}
        </button>

        <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <li>
            <Link href="/" className={isActive('/') ? 'active' : ''} onClick={() => setMenuOpen(false)}>
              Home
            </Link>
          </li>
          <li>
            <Link href="/properties" className={isActive('/properties') ? 'active' : ''} onClick={() => setMenuOpen(false)}>
              Properties
            </Link>
          </li>
          <li>
            <Link href="/admin/login" className="btn btn-primary btn-sm navbar-cta" onClick={() => setMenuOpen(false)}>
              Agent Login
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
