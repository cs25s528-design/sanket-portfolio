import { useState } from 'react';
import { FileText, Code, Link, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { publications } from '../data/publications';

export default function Publications() {
  const [activeType, setActiveType] = useState('All');
  const [expandedAbstract, setExpandedAbstract] = useState({});
  const [expandedBibtex, setExpandedBibtex] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const toggleAbstract = (id) => {
    setExpandedAbstract(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleBibtex = (id) => {
    setExpandedBibtex(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyBibtex = (bib, id) => {
    navigator.clipboard.writeText(bib).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Unique publication types
  const pubTypes = ['All', ...new Set(publications.map(p => p.type))];

  // Filtering
  const filteredPubs = publications.filter(pub => {
    return activeType === 'All' || pub.type === activeType;
  });

  // Grouping by year
  const years = [...new Set(filteredPubs.map(p => p.year))].sort((a, b) => b - a);

  return (
    <div style={{ animation: 'fadeIn 0.6s ease' }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Publications</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>
        Verified academic papers, journal articles, and conference publications will be listed here after publication metadata is added.
      </p>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
        marginBottom: '30px',
        borderBottom: '1px solid var(--border)',
        paddingBottom: '12px'
      }}>
        {pubTypes.map((type, idx) => (
          <button 
            key={idx}
            className={`btn ${activeType === type ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 16px', fontSize: '0.88rem' }}
            onClick={() => setActiveType(type)}
          >
            {type === 'All' ? 'All' : `${type}s`}
          </button>
        ))}
      </div>

      {/* Publications Grouped by Year */}
      {years.length > 0 ? (
        years.map(year => (
          <div key={year} style={{ marginBottom: '40px' }}>
            <h2 style={{
              fontSize: '1.5rem',
              color: 'var(--primary)',
              borderBottom: '2px solid var(--primary)',
              paddingBottom: '6px',
              marginBottom: '20px',
              fontWeight: 700
            }}>{year}</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {filteredPubs
                .filter(p => p.year === year)
                .map(pub => (
                  <div key={pub.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <span className="pill" style={{
                        backgroundColor: 'rgba(23, 50, 77, 0.06)',
                        color: 'var(--primary)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-sm)'
                      }}>{pub.type}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        {pub.venue}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: 600 }}>
                      {pub.title}
                    </h3>

                    <div style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>
                      {pub.authors}
                    </div>

                    {/* Keywords */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                      {pub.keywords.map((kw, i) => (
                        <span key={i} style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          backgroundColor: 'var(--bg-main)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border)'
                        }}>#{kw}</span>
                      ))}
                    </div>

                    {/* Action Panel */}
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap',
                      marginTop: '8px',
                      alignItems: 'center'
                    }}>
                      <button 
                        onClick={() => toggleAbstract(pub.id)}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.85rem', padding: '6px 12px', gap: '4px' }}
                      >
                        {expandedAbstract[pub.id] ? (
                          <>Hide Abstract <ChevronUp size={14} /></>
                        ) : (
                          <>Show Abstract <ChevronDown size={14} /></>
                        )}
                      </button>

                      <button 
                        onClick={() => toggleBibtex(pub.id)}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.85rem', padding: '6px 12px', gap: '4px' }}
                      >
                        BibTeX
                      </button>

                      {pub.paperUrl && (
                        <a href={pub.paperUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '6px 12px', gap: '4px' }}>
                          <FileText size={14} /> Paper
                        </a>
                      )}

                      {pub.codeUrl && (
                        <a href={pub.codeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '6px 12px', gap: '4px' }}>
                          <Code size={14} /> Code
                        </a>
                      )}

                      {pub.doi && (
                        <a href={pub.doi} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '6px 12px', gap: '4px' }}>
                          <Link size={14} /> DOI
                        </a>
                      )}
                    </div>

                    {/* Abstract Drawer */}
                    {expandedAbstract[pub.id] && (
                      <div style={{
                        padding: '16px',
                        backgroundColor: 'var(--bg-main)',
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: '4px solid var(--secondary)',
                        fontSize: '0.9rem',
                        lineHeight: '1.6',
                        color: 'var(--text-main)',
                        marginTop: '8px',
                        animation: 'slideDown 0.3s ease'
                      }}>
                        <strong>Abstract:</strong> {pub.abstract}
                      </div>
                    )}

                    {expandedBibtex[pub.id] && (
                      <div style={{
                        padding: '16px',
                        backgroundColor: '#1E293B',
                        color: '#E2E8F0',
                        borderRadius: 'var(--radius-sm)',
                        fontFamily: 'monospace',
                        fontSize: '0.85rem',
                        whiteSpace: 'pre-wrap',
                        position: 'relative',
                        marginTop: '8px'
                      }}>
                        <button 
                          onClick={() => handleCopyBibtex(pub.bibtex, pub.id)}
                          className="btn btn-secondary"
                          style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            padding: '4px 8px',
                            fontSize: '0.75rem',
                            backgroundColor: '#334155',
                            borderColor: '#475569',
                            color: '#fff',
                            gap: '4px'
                          }}
                        >
                          {copiedId === pub.id ? (
                            <><Check size={12} color="#10B981" /> Copied</>
                          ) : (
                            <><Copy size={12} /> Copy</>
                          )}
                        </button>
                        {pub.bibtex}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))
      ) : (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
          No verified publications have been added yet.
        </div>
      )}
    </div>
  );
}
