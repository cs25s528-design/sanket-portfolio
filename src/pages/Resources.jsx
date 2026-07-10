import { useState } from 'react';
import { Search, ExternalLink, Copy, Check } from 'lucide-react';
import { resources } from '../data/resources';

export default function Resources() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortField, setSortField] = useState('year');
  const [copiedId, setCopiedId] = useState(null);

  // Extract unique categories
  const categories = ['All', ...new Set(resources.map(r => r.category))];

  const handleCopyCitation = (res, index) => {
    const linkText = res.url ? ` URL: ${res.url}` : '';
    const citation = `${res.authors} (${res.year}). "${res.title}." ${res.category}.${linkText}`;
    navigator.clipboard.writeText(citation).then(() => {
      setCopiedId(index);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Filter & Sort
  const filteredResources = resources
    .filter(res => {
      const matchSearch = 
        res.title.toLowerCase().includes(search.toLowerCase()) ||
        res.authors.toLowerCase().includes(search.toLowerCase()) ||
        res.notes.toLowerCase().includes(search.toLowerCase());
      const matchCategory = category === 'All' || res.category === category;
      return matchSearch && matchCategory;
    })
    .sort((a, b) => {
      if (sortField === 'year') {
        return b.year - a.year; // Descending year
      }
      return a.title.localeCompare(b.title); // Ascending title
    });

  return (
    <div style={{ animation: 'fadeIn 0.6s ease' }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Research Resources</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>
        A curated bibliography of foundational research papers in computer vision, image filtering, edge detection, and thresholding.
      </p>

      {/* Control Panel */}
      <div className="card" style={{
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        {/* Search */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '8px 12px',
          flex: '2 1 300px',
          backgroundColor: 'var(--bg-main)'
        }}>
          <Search size={18} color="var(--text-muted)" style={{ marginRight: '8px' }} />
          <input 
            type="text" 
            placeholder="Search papers, authors, keywords..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              width: '100%',
              fontSize: '0.95rem',
              color: 'var(--text-main)'
            }}
          />
        </div>

        {/* Category Filter */}
        <div style={{ flex: '1 1 150px' }}>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              outline: 'none',
              fontSize: '0.92rem',
              backgroundColor: '#fff',
              cursor: 'pointer'
            }}
          >
            {categories.map((cat, idx) => (
              <option key={idx} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Sorting */}
        <div style={{ flex: '1 1 150px' }}>
          <select 
            value={sortField}
            onChange={(e) => setSortField(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              outline: 'none',
              fontSize: '0.92rem',
              backgroundColor: '#fff',
              cursor: 'pointer'
            }}
          >
            <option value="year">Sort by Year (Newest)</option>
            <option value="title">Sort by Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Resources List / Table */}
      <div className="card" style={{ padding: '0', overflowX: 'auto', border: '1px solid var(--border)' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          textAlign: 'left',
          fontSize: '0.92rem'
        }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '16px 20px', color: 'var(--primary)', fontWeight: 600 }}>Paper details</th>
              <th style={{ padding: '16px 20px', color: 'var(--primary)', fontWeight: 600, width: '150px' }}>Category</th>
              <th style={{ padding: '16px 20px', color: 'var(--primary)', fontWeight: 600, width: '80px' }}>Year</th>
              <th style={{ padding: '16px 20px', color: 'var(--primary)', fontWeight: 600, width: '160px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredResources.length > 0 ? (
              filteredResources.map((res, index) => (
                <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '20px' }}>
                    <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--primary)', marginBottom: '4px' }}>
                      {res.title}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      <strong>Authors:</strong> {res.authors}
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', fontStyle: 'italic', margin: '0' }}>
                      {res.notes}
                    </p>
                  </td>
                  <td style={{ padding: '20px' }}>
                    <span className="pill" style={{
                      backgroundColor: 'rgba(41, 76, 107, 0.08)',
                      color: 'var(--secondary)',
                      padding: '4px 10px',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      borderRadius: 'var(--radius-sm)'
                    }}>{res.category}</span>
                  </td>
                  <td style={{ padding: '20px', fontWeight: 600, color: 'var(--secondary)' }}>
                    {res.year}
                  </td>
                  <td style={{ padding: '20px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      {res.url ? (
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ padding: '8px 12px', fontSize: '0.8rem', gap: '4px' }}
                        >
                          <ExternalLink size={14} /> Open
                        </a>
                      ) : (
                        <span
                          className="btn btn-secondary"
                          style={{ padding: '8px 12px', fontSize: '0.8rem', opacity: 0.6, cursor: 'not-allowed' }}
                        >
                          No link
                        </span>
                      )}
                      <button 
                        onClick={() => handleCopyCitation(res, index)} 
                        className="btn btn-secondary" 
                        style={{ padding: '8px 12px', fontSize: '0.8rem', gap: '4px', minWidth: '100px' }}
                      >
                        {copiedId === index ? (
                          <>
                            <Check size={14} color="var(--success)" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={14} /> Cite
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No resources matching the search criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
