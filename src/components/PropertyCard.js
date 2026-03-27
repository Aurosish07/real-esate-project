import Link from 'next/link';
import { IoBedOutline, IoWaterOutline, IoResizeOutline, IoLocationOutline } from 'react-icons/io5';

export default function PropertyCard({ property, index = 0 }) {
  const formatPrice = (price) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} Lac`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  return (
    <Link href={`/properties/${property.id}`}>
      <div
        className="property-card"
        style={{ animationDelay: `${index * 0.1}s` }}
      >
        <div className="property-card-image">
          <img
            src={property.imageUrl || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80'}
            alt={property.title}
            loading="lazy"
          />
          <span
            className={`property-card-badge badge-${property.status?.toLowerCase()}`}
            style={{
              background: property.status === 'Available' ? 'rgba(16,185,129,0.9)' : 
                         property.status === 'Sold' ? 'rgba(239,68,68,0.9)' : 'rgba(245,158,11,0.9)',
              color: 'white'
            }}
          >
            {property.status}
          </span>
          <div className="property-card-price">
            {formatPrice(property.price)}
          </div>
        </div>
        <div className="property-card-body">
          <div className="property-card-type">{property.propertyType}</div>
          <h3 className="property-card-title">{property.title}</h3>
          <div className="property-card-location">
            <IoLocationOutline />
            {property.address}, {property.city}
          </div>
          <div className="property-card-features">
            <div className="property-card-feature">
              <IoBedOutline />
              <span>{property.bedrooms} Beds</span>
            </div>
            <div className="property-card-feature">
              <IoWaterOutline />
              <span>{property.bathrooms} Baths</span>
            </div>
            <div className="property-card-feature">
              <IoResizeOutline />
              <span>{property.area} sqft</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
