'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IoSearchOutline, IoArrowForward, IoShieldCheckmark, IoSpeedometer, IoHeadset } from 'react-icons/io5';
import { BiBuildingHouse } from 'react-icons/bi';
import PropertyCard from '@/components/PropertyCard';
import api from '@/lib/api';

export default function HomePage() {
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/properties');
        setFeaturedProperties(res.data.slice(0, 3));
      } catch (err) {
        console.error('Failed to fetch properties:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <img
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80"
            alt="Luxury property"
          />
        </div>
        <div className="hero-content">
          <div className="hero-tag">
            <BiBuildingHouse /> India&apos;s Premier Property Platform
          </div>
          <h1>
            Find Your <span>Dream</span> Property
          </h1>
          <p className="hero-desc">
            Browse exclusive listings of luxury villas, modern apartments, and elegant houses across India. Your perfect home is just a click away.
          </p>
          <div className="hero-actions">
            <Link href="/properties" className="btn btn-primary btn-lg">
              <IoSearchOutline /> Explore Properties
            </Link>
            <Link href="/admin/login" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }}>
              Agent Portal <IoArrowForward />
            </Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <h3>500+</h3>
              <p>Properties Listed</p>
            </div>
            <div className="hero-stat">
              <h3>200+</h3>
              <p>Happy Clients</p>
            </div>
            <div className="hero-stat">
              <h3>50+</h3>
              <p>Expert Agents</p>
            </div>
            <div className="hero-stat">
              <h3>15+</h3>
              <p>Cities Covered</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section style={{ padding: '100px 24px', background: 'var(--bg)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="section-title" style={{ marginBottom: '12px' }}>Why Choose PropVista</h2>
          <p className="section-subtitle" style={{ margin: '0 auto 60px' }}>
            We make property discovery seamless with cutting-edge technology and expert guidance
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
            {[
              {
                icon: <IoSearchOutline />,
                title: 'Smart Search',
                desc: 'Advanced filters to find exactly what you\'re looking for. Search by location, price, type, and more.'
              },
              {
                icon: <IoShieldCheckmark />,
                title: 'Verified Listings',
                desc: 'Every property is verified by our team ensuring authentic details and transparent pricing.'
              },
              {
                icon: <IoSpeedometer />,
                title: 'Instant Response',
                desc: 'Submit an inquiry and get connected with property agents within minutes.'
              },
              {
                icon: <IoHeadset />,
                title: 'Expert Support',
                desc: 'Our experienced team guides you through every step of your property journey.'
              }
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--bg-card)',
                  padding: '40px 32px',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'var(--transition)',
                  cursor: 'default'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                }}
              >
                <div style={{
                  width: '64px', height: '64px',
                  background: 'rgba(200,165,92,0.1)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.8rem', color: 'var(--accent)',
                  margin: '0 auto 20px'
                }}>
                  {item.icon}
                </div>
                <h3 style={{ fontFamily: "'Inter', sans-serif", fontSize: '1.15rem', fontWeight: 700, marginBottom: '10px', color: 'var(--primary)' }}>
                  {item.title}
                </h3>
                <p style={{ color: 'var(--text-light)', fontSize: '0.95rem', lineHeight: '1.7' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section style={{ padding: '80px 24px 100px', background: 'var(--bg)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 className="section-title">Featured Properties</h2>
              <p className="section-subtitle">Handpicked premium properties for you</p>
            </div>
            <Link href="/properties" className="btn btn-dark">
              View All <IoArrowForward />
            </Link>
          </div>
          {loading ? (
            <div className="loading-container">
              <div className="spinner" />
              <p>Loading properties...</p>
            </div>
          ) : (
            <div className="property-grid">
              {featuredProperties.map((property, i) => (
                <PropertyCard key={property.id} property={property} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '100px 24px',
        background: 'var(--gradient-primary)',
        textAlign: 'center'
      }}>
        <div className="container">
          <h2 style={{ fontSize: '2.5rem', color: 'var(--text-white)', marginBottom: '16px' }}>
            Ready to Find Your Dream Home?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto 36px' }}>
            Browse our exclusive collection of properties and submit an inquiry. Our team responds within hours.
          </p>
          <Link href="/properties" className="btn btn-primary btn-lg">
            <IoSearchOutline /> Start Exploring
          </Link>
        </div>
      </section>
    </>
  );
}
