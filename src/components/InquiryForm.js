'use client';
import { useState } from 'react';
import { IoCheckmarkCircle, IoSendOutline } from 'react-icons/io5';
import api from '@/lib/api';

export default function InquiryForm({ propertyId, propertyTitle }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/leads', {
        propertyId,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim() || `Interested in ${propertyTitle}`
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="success-message">
        <IoCheckmarkCircle />
        <h3>Inquiry Submitted!</h3>
        <p>Thank you for your interest. Our team will contact you shortly regarding <strong>{propertyTitle}</strong>.</p>
        <button
          className="btn btn-primary btn-sm"
          style={{ marginTop: '16px' }}
          onClick={() => {
            setSubmitted(false);
            setFormData({ name: '', email: '', phone: '', message: '' });
          }}
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="login-error">{error}</div>}
      
      <div className="form-group">
        <label htmlFor="inquiry-name">Full Name *</label>
        <input
          id="inquiry-name"
          type="text"
          name="name"
          className="form-control"
          placeholder="John Doe"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="inquiry-email">Email Address *</label>
        <input
          id="inquiry-email"
          type="email"
          name="email"
          className="form-control"
          placeholder="john@example.com"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="inquiry-phone">Phone Number *</label>
        <input
          id="inquiry-phone"
          type="tel"
          name="phone"
          className="form-control"
          placeholder="+91 98765 43210"
          value={formData.phone}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="inquiry-message">Message</label>
        <textarea
          id="inquiry-message"
          name="message"
          className="form-control"
          placeholder="I'm interested in this property. Please share more details..."
          value={formData.message}
          onChange={handleChange}
          rows={4}
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary btn-lg"
        style={{ width: '100%' }}
        disabled={loading}
      >
        {loading ? (
          <>Submitting...</>
        ) : (
          <>
            <IoSendOutline /> Send Inquiry
          </>
        )}
      </button>
    </form>
  );
}
