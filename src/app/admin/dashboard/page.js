'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  IoLogOutOutline, IoRefreshOutline, IoFunnelOutline, IoPeopleOutline,
  IoCheckmarkDoneOutline, IoTimeOutline, IoCloseCircleOutline, IoSearchOutline,
  IoTrashOutline, IoEyeOutline, IoClose, IoSendOutline, IoChatbubbleOutline,
  IoPersonOutline, IoCallOutline, IoMailOutline, IoHomeOutline, IoFlameOutline,
  IoSnowOutline, IoTrendingUpOutline, IoStatsChartOutline, IoPersonAddOutline,
  IoGlobeOutline, IoHandLeftOutline, IoWalkOutline, IoPhonePortraitOutline
} from 'react-icons/io5';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState(null);
  const [leadDetail, setLeadDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [noteLoading, setNoteLoading] = useState(false);
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/admin/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    fetchLeads();
    if (parsedUser.role === 'admin') {
      fetchAgents();
    }
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await api.get('/leads');
      setLeads(res.data);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const res = await api.get('/leads/agents/list');
      setAgents(res.data);
    } catch (err) {
      console.error('Failed to fetch agents:', err);
    }
  };

  const openLeadDetail = async (lead) => {
    setSelectedLead(lead);
    setDetailLoading(true);
    try {
      const res = await api.get(`/leads/${lead.id}`);
      setLeadDetail(res.data);
    } catch (err) {
      toast.error('Failed to load lead details');
      setSelectedLead(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedLead(null);
    setLeadDetail(null);
    setNewNote('');
  };

  const updateLeadField = async (leadId, field, value) => {
    try {
      await api.put(`/leads/${leadId}`, { [field]: value });
      setLeads(prev =>
        prev.map(lead =>
          lead.id === leadId ? { ...lead, [field]: value } : lead
        )
      );
      if (leadDetail && leadDetail.id === leadId) {
        setLeadDetail(prev => ({ ...prev, [field]: value }));
      }
      toast.success(`Lead ${field} updated`);
    } catch (err) {
      toast.error(`Failed to update ${field}`);
    }
  };

  const assignAgent = async (leadId, agentId) => {
    try {
      const res = await api.put(`/leads/${leadId}`, { agentId: agentId || null });
      const agent = agentId ? agents.find(a => a.id === agentId) : null;
      setLeads(prev =>
        prev.map(lead =>
          lead.id === leadId ? { ...lead, agentId, assignedAgent: agent } : lead
        )
      );
      if (leadDetail && leadDetail.id === leadId) {
        setLeadDetail(prev => ({ ...prev, agentId, assignedAgent: agent }));
      }
      toast.success(agentId ? 'Agent assigned' : 'Agent unassigned');
    } catch (err) {
      toast.error('Failed to assign agent');
    }
  };

  const deleteLead = async (leadId) => {
    if (!confirm('Are you sure you want to delete this lead? This action cannot be undone.')) return;
    try {
      await api.delete(`/leads/${leadId}`);
      setLeads(prev => prev.filter(l => l.id !== leadId));
      if (selectedLead?.id === leadId) closeModal();
      toast.success('Lead deleted');
    } catch (err) {
      toast.error('Failed to delete lead');
    }
  };

  const addNote = async () => {
    if (!newNote.trim() || !leadDetail) return;
    setNoteLoading(true);
    try {
      const res = await api.post(`/leads/${leadDetail.id}/notes`, { content: newNote.trim() });
      setLeadDetail(prev => ({
        ...prev,
        notes: [res.data, ...(prev.notes || [])]
      }));
      setNewNote('');
      toast.success('Note added');
    } catch (err) {
      toast.error('Failed to add note');
    } finally {
      setNoteLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/admin/login');
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const formatPrice = (price) => {
    if (!price) return '—';
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} Lac`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const getStatusClass = (status) => `status-select status-${status?.toLowerCase()}`;
  const getPriorityClass = (priority) => `priority-badge priority-${priority?.toLowerCase()}`;

  const getSourceIcon = (source) => {
    switch(source) {
      case 'Website': return <IoGlobeOutline />;
      case 'Referral': return <IoPeopleOutline />;
      case 'Walk-in': return <IoWalkOutline />;
      case 'Social Media': return <IoPhonePortraitOutline />;
      case 'Phone': return <IoCallOutline />;
      default: return <IoGlobeOutline />;
    }
  };

  // Filters
  const filteredLeads = leads.filter(l => {
    if (statusFilter && l.status !== statusFilter) return false;
    if (priorityFilter && l.priority !== priorityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !l.name?.toLowerCase().includes(q) &&
        !l.email?.toLowerCase().includes(q) &&
        !l.phone?.includes(q) &&
        !l.property?.title?.toLowerCase().includes(q)
      ) return false;
    }
    return true;
  });

  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === 'New').length,
    contacted: leads.filter(l => l.status === 'Contacted').length,
    visit: leads.filter(l => l.status === 'Visit').length,
    negotiation: leads.filter(l => l.status === 'Negotiation').length,
    closed: leads.filter(l => l.status === 'Closed').length,
    lost: leads.filter(l => l.status === 'Lost').length,
    hot: leads.filter(l => l.priority === 'Hot').length,
    conversionRate: leads.length > 0
      ? ((leads.filter(l => l.status === 'Closed').length / leads.filter(l => l.status !== 'Lost').length) * 100).toFixed(1)
      : 0
  };

  const isAdmin = user?.role === 'admin';

  return (
    <>
      {/* Admin Header */}
      <div className="admin-header">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1>CRM Dashboard</h1>
              <p>
                Welcome back, {user?.name || 'Admin'}!
                <span style={{ marginLeft: '8px', padding: '2px 10px', background: 'rgba(200,165,92,0.2)', borderRadius: '100px', fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>
                  {user?.role?.toUpperCase()}
                </span>
              </p>
            </div>
            <button className="btn btn-outline btn-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'white' }} onClick={handleLogout}>
              <IoLogOutOutline /> Logout
            </button>
          </div>

          {/* Stats Row */}
          <div className="admin-stats">
            <div className="admin-stat-card">
              <h3>{stats.total}</h3>
              <p><IoPeopleOutline style={{ verticalAlign: 'middle' }} /> Total Leads</p>
            </div>
            <div className="admin-stat-card">
              <h3>{stats.new}</h3>
              <p><IoTimeOutline style={{ verticalAlign: 'middle' }} /> New</p>
            </div>
            <div className="admin-stat-card">
              <h3>{stats.hot}</h3>
              <p><IoFlameOutline style={{ verticalAlign: 'middle', color: '#ef4444' }} /> Hot Leads</p>
            </div>
            <div className="admin-stat-card">
              <h3>{stats.negotiation}</h3>
              <p><IoHandLeftOutline style={{ verticalAlign: 'middle' }} /> Negotiation</p>
            </div>
            <div className="admin-stat-card">
              <h3>{stats.closed}</h3>
              <p><IoCheckmarkDoneOutline style={{ verticalAlign: 'middle' }} /> Closed</p>
            </div>
            <div className="admin-stat-card conversion-badge">
              <h3 style={{ color: 'var(--success)' }}>{stats.conversionRate}%</h3>
              <p><IoTrendingUpOutline style={{ verticalAlign: 'middle' }} /> Conversion</p>
            </div>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="admin-content">
        <div className="leads-table-card">
          <div className="leads-table-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <h2><IoStatsChartOutline style={{ verticalAlign: 'middle', marginRight: '8px' }} />All Leads</h2>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="table-search"
                placeholder="Search name, email, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="form-control"
                style={{ width: 'auto', padding: '8px 36px 8px 12px', fontSize: '0.85rem' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Visit">Visit</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Closed">Closed</option>
                <option value="Lost">Lost</option>
              </select>
              <select
                className="form-control"
                style={{ width: 'auto', padding: '8px 36px 8px 12px', fontSize: '0.85rem' }}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="">All Priority</option>
                <option value="Hot">🔥 Hot</option>
                <option value="Warm">🌡️ Warm</option>
                <option value="Cold">❄️ Cold</option>
              </select>
              <button className="btn btn-dark btn-sm" onClick={fetchLeads}>
                <IoRefreshOutline /> Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading-container" style={{ padding: '60px' }}>
              <div className="spinner" />
              <p>Loading leads...</p>
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="empty-state" style={{ padding: '60px' }}>
              <IoPeopleOutline />
              <h3 style={{ color: 'var(--text)', marginBottom: '8px' }}>
                {searchQuery || statusFilter || priorityFilter ? 'No matching leads' : 'No leads yet'}
              </h3>
              <p>{searchQuery || statusFilter || priorityFilter ? 'Try adjusting your filters' : 'When visitors submit inquiries, they will appear here.'}</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="leads-table">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Contact</th>
                    <th>Property</th>
                    <th>Priority</th>
                    <th>Source</th>
                    <th>Status</th>
                    {isAdmin && <th>Agent</th>}
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="clickable-row">
                      <td onClick={() => openLeadDetail(lead)}>
                        <span className="lead-name">{lead.name}</span>
                      </td>
                      <td onClick={() => openLeadDetail(lead)}>
                        <div className="lead-contact">
                          <div><IoMailOutline style={{ verticalAlign: 'middle', marginRight: '4px', fontSize: '0.8rem' }} />{lead.email}</div>
                          <div><IoCallOutline style={{ verticalAlign: 'middle', marginRight: '4px', fontSize: '0.8rem' }} />{lead.phone}</div>
                        </div>
                      </td>
                      <td onClick={() => openLeadDetail(lead)}>
                        <span className="lead-property">
                          {lead.property?.title || 'N/A'}
                        </span>
                        {lead.property?.city && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {lead.property.city} • {lead.property.propertyType}
                          </div>
                        )}
                      </td>
                      <td>
                        <select
                          className={`form-control ${getPriorityClass(lead.priority)}`}
                          style={{ width: 'auto', padding: '4px 24px 4px 8px', fontSize: '0.75rem', fontWeight: 700, border: 'none', background: 'transparent' }}
                          value={lead.priority || 'Warm'}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateLeadField(lead.id, 'priority', e.target.value);
                          }}
                        >
                          <option value="Hot">🔥 Hot</option>
                          <option value="Warm">🌡️ Warm</option>
                          <option value="Cold">❄️ Cold</option>
                        </select>
                      </td>
                      <td onClick={() => openLeadDetail(lead)}>
                        <span className="source-badge">
                          {getSourceIcon(lead.source)} <span style={{ marginLeft: '4px' }}>{lead.source || 'Website'}</span>
                        </span>
                      </td>
                      <td>
                        <select
                          className={getStatusClass(lead.status)}
                          value={lead.status}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateLeadField(lead.id, 'status', e.target.value);
                          }}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Visit">Visit</option>
                          <option value="Negotiation">Negotiation</option>
                          <option value="Closed">Closed</option>
                          <option value="Lost">Lost</option>
                        </select>
                      </td>
                      {isAdmin && (
                        <td>
                          <select
                            className="form-control"
                            style={{ width: 'auto', padding: '4px 24px 4px 8px', fontSize: '0.8rem' }}
                            value={lead.agentId || ''}
                            onChange={(e) => {
                              e.stopPropagation();
                              assignAgent(lead.id, e.target.value);
                            }}
                          >
                            <option value="">Unassigned</option>
                            {agents.map(agent => (
                              <option key={agent.id} value={agent.id}>{agent.name}</option>
                            ))}
                          </select>
                        </td>
                      )}
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-light)', whiteSpace: 'nowrap' }}>
                        {formatDate(lead.createdAt)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button className="action-btn view" title="View Details" onClick={(e) => { e.stopPropagation(); openLeadDetail(lead); }}>
                            <IoEyeOutline />
                          </button>
                          {isAdmin && (
                            <button className="action-btn" title="Delete Lead" onClick={(e) => { e.stopPropagation(); deleteLead(lead.id); }}>
                              <IoTrashOutline />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Table footer with count */}
          {!loading && filteredLeads.length > 0 && (
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                Showing {filteredLeads.length} of {leads.length} leads
              </span>
              <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  🔥 {stats.hot} Hot  •  📊 {stats.conversionRate}% Conversion Rate
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== LEAD DETAIL MODAL ===== */}
      {selectedLead && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Lead Details</h2>
              <button className="modal-close" onClick={closeModal}><IoClose /></button>
            </div>

            {detailLoading ? (
              <div className="loading-container" style={{ padding: '40px' }}>
                <div className="spinner" />
                <p>Loading details...</p>
              </div>
            ) : leadDetail ? (
              <div className="modal-body">
                {/* Contact Info */}
                <div className="modal-section">
                  <h3><IoPersonOutline /> Contact Information</h3>
                  <div className="modal-info-grid">
                    <div className="modal-info-item">
                      <label>Full Name</label>
                      <span>{leadDetail.name}</span>
                    </div>
                    <div className="modal-info-item">
                      <label>Email</label>
                      <span>{leadDetail.email}</span>
                    </div>
                    <div className="modal-info-item">
                      <label>Phone</label>
                      <span>{leadDetail.phone}</span>
                    </div>
                    <div className="modal-info-item">
                      <label>Source</label>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {getSourceIcon(leadDetail.source)} {leadDetail.source || 'Website'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lead Status */}
                <div className="modal-section">
                  <h3><IoFunnelOutline /> Lead Pipeline</h3>
                  <div className="modal-info-grid">
                    <div className="modal-info-item">
                      <label>Status</label>
                      <select
                        className={getStatusClass(leadDetail.status)}
                        value={leadDetail.status}
                        onChange={(e) => updateLeadField(leadDetail.id, 'status', e.target.value)}
                        style={{ marginTop: '4px' }}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Visit">Visit</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Closed">Closed</option>
                        <option value="Lost">Lost</option>
                      </select>
                    </div>
                    <div className="modal-info-item">
                      <label>Priority</label>
                      <select
                        className={`form-control ${getPriorityClass(leadDetail.priority)}`}
                        style={{ padding: '6px 12px', fontSize: '0.85rem', fontWeight: 600, border: 'none', background: 'transparent', marginTop: '4px' }}
                        value={leadDetail.priority || 'Warm'}
                        onChange={(e) => updateLeadField(leadDetail.id, 'priority', e.target.value)}
                      >
                        <option value="Hot">🔥 Hot</option>
                        <option value="Warm">🌡️ Warm</option>
                        <option value="Cold">❄️ Cold</option>
                      </select>
                    </div>
                    <div className="modal-info-item">
                      <label>Assigned Agent</label>
                      <span>{leadDetail.assignedAgent?.name || 'Unassigned'}</span>
                    </div>
                    <div className="modal-info-item">
                      <label>Inquiry Date</label>
                      <span>{formatDate(leadDetail.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Message */}
                {leadDetail.message && (
                  <div className="modal-section">
                    <h3><IoChatbubbleOutline /> Inquiry Message</h3>
                    <div style={{ background: 'var(--bg)', padding: '16px', borderRadius: 'var(--radius-sm)', fontStyle: 'italic', color: 'var(--text-light)', lineHeight: 1.7 }}>
                      &ldquo;{leadDetail.message}&rdquo;
                    </div>
                  </div>
                )}

                {/* Property Info */}
                {leadDetail.property && (
                  <div className="modal-section">
                    <h3><IoHomeOutline /> Property Interest</h3>
                    <div style={{ display: 'flex', gap: '16px', background: 'var(--bg)', padding: '16px', borderRadius: 'var(--radius-sm)', alignItems: 'center' }}>
                      {leadDetail.property.imageUrl && (
                        <img src={leadDetail.property.imageUrl} alt="" style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} />
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{leadDetail.property.title}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>{leadDetail.property.address}, {leadDetail.property.city}</div>
                        <div style={{ color: 'var(--accent)', fontWeight: 700, marginTop: '4px' }}>{formatPrice(leadDetail.property.price)}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="modal-section">
                  <h3><IoChatbubbleOutline /> Notes & Activity ({leadDetail.notes?.length || 0})</h3>
                  
                  {/* Add Note */}
                  <div className="note-input-row" style={{ marginBottom: '16px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Add a note about this lead..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addNote()}
                    />
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={addNote}
                      disabled={noteLoading || !newNote.trim()}
                    >
                      <IoSendOutline />
                    </button>
                  </div>

                  {/* Notes List */}
                  {leadDetail.notes?.length > 0 ? (
                    <div className="notes-list">
                      {leadDetail.notes.map((note) => (
                        <div key={note.id} className="note-item">
                          <div className="note-item-header">
                            <span className="note-item-author">
                              {note.author?.name || 'Unknown'}
                              <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: '6px', fontSize: '0.75rem' }}>
                                ({note.author?.role})
                              </span>
                            </span>
                            <span className="note-item-date">{formatDate(note.createdAt)}</span>
                          </div>
                          <p>{note.content}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                      No notes yet. Add the first note above.
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
                  {isAdmin && (
                    <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)' }} onClick={() => deleteLead(leadDetail.id)}>
                      <IoTrashOutline /> Delete Lead
                    </button>
                  )}
                  <button className="btn btn-sm btn-dark" style={{ marginLeft: 'auto' }} onClick={closeModal}>
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
