'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { IoSearchOutline, IoCloseCircle } from 'react-icons/io5';
import PropertyCard from '@/components/PropertyCard';
import api from '@/lib/api';

function PropertiesContent() {
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    city: '',
    propertyType: searchParams.get('propertyType') || '',
    bedrooms: '',
    minPrice: '',
    maxPrice: ''
  });

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.city) params.city = filters.city;
      if (filters.propertyType) params.propertyType = filters.propertyType;
      if (filters.bedrooms) params.bedrooms = filters.bedrooms;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      const res = await api.get('/properties', { params });
      setProperties(res.data);
    } catch (err) {
      console.error('Failed to fetch properties:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleFilterChange = (e) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProperties();
  };

  const clearFilters = () => {
    setFilters({ search: '', city: '', propertyType: '', bedrooms: '', minPrice: '', maxPrice: '' });
    setTimeout(() => fetchProperties(), 0);
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <>
      <div className="page-header">
        <h1>Explore Properties</h1>
        <p>Find your perfect property from our curated collection of premium listings</p>
      </div>

      <div className="listing-content">
        {/* Filter Bar */}
        <form onSubmit={handleSearch} className="filter-section">
          <div className="filter-grid">
            <div className="form-group">
              <label>Search</label>
              <input
                type="text"
                name="search"
                className="form-control"
                placeholder="Search properties..."
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <select name="city" className="form-control" value={filters.city} onChange={handleFilterChange}>
                <option value="">All Cities</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Delhi">Delhi</option>
                <option value="Pune">Pune</option>
                <option value="Chennai">Chennai</option>
                <option value="Kolkata">Kolkata</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Goa">Goa</option>
                <option value="Jaipur">Jaipur</option>
                <option value="Noida">Noida</option>
              </select>
            </div>
            <div className="form-group">
              <label>Property Type</label>
              <select name="propertyType" className="form-control" value={filters.propertyType} onChange={handleFilterChange}>
                <option value="">All Types</option>
                <option value="Flat">Flat</option>
                <option value="Villa">Villa</option>
                <option value="House">House</option>
              </select>
            </div>
            <div className="form-group">
              <label>Bedrooms</label>
              <select name="bedrooms" className="form-control" value={filters.bedrooms} onChange={handleFilterChange}>
                <option value="">Any</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4 BHK</option>
                <option value="5">5+ BHK</option>
              </select>
            </div>
            <div className="form-group">
              <label>Min Price</label>
              <select name="minPrice" className="form-control" value={filters.minPrice} onChange={handleFilterChange}>
                <option value="">No Min</option>
                <option value="2000000">₹20 Lac</option>
                <option value="5000000">₹50 Lac</option>
                <option value="10000000">₹1 Cr</option>
                <option value="20000000">₹2 Cr</option>
              </select>
            </div>
            <div className="form-group">
              <label>Max Price</label>
              <select name="maxPrice" className="form-control" value={filters.maxPrice} onChange={handleFilterChange}>
                <option value="">No Max</option>
                <option value="5000000">₹50 Lac</option>
                <option value="10000000">₹1 Cr</option>
                <option value="20000000">₹2 Cr</option>
                <option value="50000000">₹5 Cr</option>
              </select>
            </div>
            <div className="form-group" style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                <IoSearchOutline /> Search
              </button>
              {hasActiveFilters && (
                <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters} style={{ padding: '12px' }}>
                  <IoCloseCircle />
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="empty-state">
            <IoSearchOutline />
            <h3 style={{ marginBottom: '8px', color: 'var(--text)' }}>No properties found</h3>
            <p>Try adjusting your filters or search terms</p>
            {hasActiveFilters && (
              <button className="btn btn-primary btn-sm" style={{ marginTop: '16px' }} onClick={clearFilters}>
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <p style={{ marginBottom: '24px', color: 'var(--text-light)' }}>
              Showing <strong>{properties.length}</strong> propert{properties.length === 1 ? 'y' : 'ies'}
            </p>
            <div className="property-grid">
              {properties.map((property, i) => (
                <PropertyCard key={property.id} property={property} index={i} />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="loading-container"><div className="spinner" /><p>Loading properties...</p></div>}>
      <PropertiesContent />
    </Suspense>
  );
}
