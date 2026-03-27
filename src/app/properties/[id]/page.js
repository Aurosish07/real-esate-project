'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { IoLocationOutline, IoBedOutline, IoWaterOutline, IoResizeOutline, IoArrowBack, IoCheckmarkCircle } from 'react-icons/io5';
import { BiBuildingHouse } from 'react-icons/bi';
import InquiryForm from '@/components/InquiryForm';
import api from '@/lib/api';

export default function PropertyDetailPage() {
  const params = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await api.get(`/properties/${params.id}`);
        setProperty(res.data);
      } catch (err) {
        console.error('Failed to fetch property:', err);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchProperty();
  }, [params.id]);

  const formatPrice = (price) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} Lac`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh', paddingTop: '120px' }}>
        <div className="spinner" />
        <p>Loading property details...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="empty-state" style={{ minHeight: '100vh', paddingTop: '120px' }}>
        <BiBuildingHouse style={{ fontSize: '4rem' }} />
        <h3 style={{ color: 'var(--text)', marginBottom: '8px' }}>Property Not Found</h3>
        <p>The property you&apos;re looking for doesn&apos;t exist or has been removed.</p>
        <Link href="/properties" className="btn btn-primary btn-sm" style={{ marginTop: '16px' }}>
          <IoArrowBack /> Back to Listings
        </Link>
      </div>
    );
  }

  const images = property.images?.length > 0 ? property.images : [property.imageUrl];

  return (
    <>
      {/* Hero Image */}
      <div className="detail-hero">
        <img src={images[activeImage]} alt={property.title} />
        <div className="detail-hero-overlay" />
        <div className="detail-hero-content">
          <Link href="/properties" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent)', marginBottom: '16px', fontSize: '0.9rem' }}>
            <IoArrowBack /> Back to Listings
          </Link>
          <h1>{property.title}</h1>
          <div className="location">
            <IoLocationOutline />
            {property.address}, {property.city}
          </div>
        </div>
      </div>

      {/* Gallery thumbnails */}
      {images.length > 1 && (
        <div className="container" style={{ marginTop: '20px' }}>
          <div className="gallery">
            {images.map((img, i) => (
              <div
                key={i}
                className={`gallery-item ${i === activeImage ? 'active' : ''}`}
                onClick={() => setActiveImage(i)}
              >
                <img src={img} alt={`${property.title} - Image ${i + 1}`} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="detail-content" style={{ marginTop: images.length > 1 ? '0' : '-40px' }}>
        <div className="detail-grid">
          {/* Main Content */}
          <div className="detail-main">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
              <div className="detail-price">{formatPrice(property.price)}</div>
              <span className={`badge badge-${property.status?.toLowerCase()}`} style={{ fontSize: '0.9rem', padding: '6px 16px' }}>
                {property.status}
              </span>
            </div>

            <div className="detail-features">
              <div className="detail-feature">
                <div className="detail-feature-icon"><IoBedOutline /></div>
                <span className="detail-feature-value">{property.bedrooms}</span>
                <span className="detail-feature-label">Bedrooms</span>
              </div>
              <div className="detail-feature">
                <div className="detail-feature-icon"><IoWaterOutline /></div>
                <span className="detail-feature-value">{property.bathrooms}</span>
                <span className="detail-feature-label">Bathrooms</span>
              </div>
              <div className="detail-feature">
                <div className="detail-feature-icon"><IoResizeOutline /></div>
                <span className="detail-feature-value">{property.area}</span>
                <span className="detail-feature-label">Sq. Ft.</span>
              </div>
              <div className="detail-feature">
                <div className="detail-feature-icon"><BiBuildingHouse /></div>
                <span className="detail-feature-value">{property.propertyType}</span>
                <span className="detail-feature-label">Type</span>
              </div>
            </div>

            <div className="detail-description">
              <h2>About This Property</h2>
              <p>{property.description}</p>
            </div>

            {property.amenities?.length > 0 && (
              <div className="detail-amenities">
                <h2>Amenities</h2>
                <div className="amenities-grid">
                  {property.amenities.map((amenity, i) => (
                    <div key={i} className="amenity-tag">
                      <IoCheckmarkCircle style={{ color: 'var(--accent)' }} />
                      {amenity}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Inquiry Form */}
          <div className="detail-sidebar">
            <div className="inquiry-card">
              <h3>Interested in this property?</h3>
              <p className="subtitle">Fill the form below and our agent will reach out to you shortly.</p>
              <InquiryForm propertyId={property.id} propertyTitle={property.title} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
