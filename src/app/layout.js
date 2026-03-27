import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import './globals.css';

export const metadata = {
  title: 'PropVista – Premium Real Estate',
  description: 'Discover your dream property with PropVista. Browse luxury villas, apartments, and houses across India. Expert agents, seamless experience.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0a1628',
              color: '#f8f9fc',
              borderRadius: '12px',
              padding: '16px',
            },
          }}
        />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
