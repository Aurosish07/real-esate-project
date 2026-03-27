import Link from 'next/link';
import { BiBuildingHouse } from 'react-icons/bi';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <h3>
            Prop<span>Vista</span>
          </h3>
          <p>
            Your trusted partner in finding the perfect property. We connect buyers with their dream homes through innovation and expertise.
          </p>
        </div>
        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/properties">Properties</Link></li>
            <li><Link href="/admin/login">Agent Login</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Property Types</h4>
          <ul>
            <li><Link href="/properties?propertyType=Flat">Apartments</Link></li>
            <li><Link href="/properties?propertyType=Villa">Villas</Link></li>
            <li><Link href="/properties?propertyType=House">Houses</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Contact</h4>
          <ul>
            <li><a href="mailto:info@propvista.com">info@propvista.com</a></li>
            <li><a href="tel:+911234567890">+91 123 456 7890</a></li>
            <li><a>Mumbai, India</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2024 PropVista. All rights reserved.</p>
        <p>Crafted with ❤️ for real estate excellence</p>
      </div>
    </footer>
  );
}
