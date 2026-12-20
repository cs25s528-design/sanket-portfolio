import { useState } from 'react';
import { Download, Printer, GraduationCap, Briefcase, Award, Code, FileText } from 'lucide-react';
import { cvData } from '../data/cvData';

export default function CV() {
  const [activeTab, setActiveTab] = useState('web'); // 'web' or 'pdf'
  const cvUrl = `${import.meta.env.BASE_URL}Sanket_CV.pdf`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ animation: 'fadeIn 0.6s ease' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <h1 style={{ fontSize: '2.2rem' }}>Curriculum Vitae</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn ${activeTab === 'web' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('web')}
          >
            Interactive Web CV
          </button>
          <button
            className={`btn ${activeTab === 'pdf' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('pdf')}
          >
            PDF Version
          </button>
        </div>
      </div>

      {activeTab === 'web' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Action Toolbar */}
          <div className="card" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 24px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              Explore the professional profile of Sanket Sandip Kumbhar
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <a href={cvUrl} download className="btn btn-secondary" style={{ fontSize: '0.88rem' }}>
                <Download size={16} /> Download PDF
              </a>
              <button onClick={handlePrint} className="btn btn-secondary" style={{ fontSize: '0.88rem' }}>
                <Printer size={16} /> Print CV
              </button>
            </div>
          </div>

          {/* CV Summary Card */}
          <div className="card">
            <h2 style={{ fontSize: '1.4rem', marginBottom: '12px' }}>Professional Summary</h2>
            <p style={{ color: 'var(--text-main)', fontSize: '1.05rem', lineHeight: '1.7' }}>
              {cvData.summary}
            </p>
          </div>

          {/* Education & Experience Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '30px'
          }}>
            {/* Education Card */}
            <div className="card">
              <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <GraduationCap size={20} color="var(--primary)" /> Education
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {cvData.education.map((edu, idx) => (
                  <div key={idx} style={{
                    borderLeft: '2px solid var(--secondary)',
                    paddingLeft: '16px'
                  }}>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>{edu.degree}</h3>
                    <div style={{
                      fontSize: '0.88rem',
                      color: 'var(--text-muted)',
                      fontWeight: 500,
                      margin: '4px 0'
                    }}>{edu.institution} | {edu.period}</div>
                    <p style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>{edu.details}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Experience Card */}
            <div className="card">
              <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Briefcase size={20} color="var(--primary)" /> Research Experience
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {cvData.researchExperience.map((exp, idx) => (
                  <div key={idx} style={{
                    borderLeft: '2px solid var(--secondary)',
                    paddingLeft: '16px'
                  }}>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>{exp.role}</h3>
                    <div style={{
                      fontSize: '0.88rem',
                      color: 'var(--text-muted)',
                      fontWeight: 500,
                      margin: '4px 0'
                    }}>{exp.institution} | {exp.period}</div>
                    <ul style={{ paddingLeft: '16px', fontSize: '0.92rem', color: 'var(--text-main)' }}>
                      {exp.highlights.map((h, i) => (
                        <li key={i} style={{ marginBottom: '4px' }}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skills and Awards Card */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '30px'
          }}>
            {/* Skills */}
            <div className="card">
              <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Code size={20} color="var(--primary)" /> Technical Skills
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '0.95rem', color: 'var(--secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>Languages</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {cvData.skills.languages.map((l, i) => (
                      <span key={i} className="pill pill-blue" style={{
                        backgroundColor: '#EAF0F5',
                        color: 'var(--primary)',
                        padding: '4px 10px',
                        fontSize: '0.85rem',
                        borderRadius: 'var(--radius-sm)'
                      }}>{l}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 style={{ fontSize: '0.95rem', color: 'var(--secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>Frameworks &amp; Libraries</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {cvData.skills.frameworks.map((f, i) => (
                      <span key={i} className="pill pill-blue" style={{
                        backgroundColor: '#EAF0F5',
                        color: 'var(--primary)',
                        padding: '4px 10px',
                        fontSize: '0.85rem',
                        borderRadius: 'var(--radius-sm)'
                      }}>{f}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 style={{ fontSize: '0.95rem', color: 'var(--secondary)', textTransform: 'uppercase', marginBottom: '8px' }}>Tools &amp; Infrastructure</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {cvData.skills.tools.map((t, i) => (
                      <span key={i} className="pill pill-blue" style={{
                        backgroundColor: '#EAF0F5',
                        color: 'var(--primary)',
                        padding: '4px 10px',
                        fontSize: '0.85rem',
                        borderRadius: 'var(--radius-sm)'
                      }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Awards */}
            <div className="card">
              <h2 style={{ fontSize: '1.4rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={20} color="var(--primary)" /> Awards &amp; Fellowships
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {cvData.awards.map((award, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid var(--border)',
                    paddingBottom: '10px'
                  }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{award.title}</h3>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{award.venue}</div>
                    </div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--secondary)' }}>{award.year}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: '0', overflow: 'hidden', height: '800px', display: 'flex', flexDirection: 'column' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 20px',
            backgroundColor: 'var(--bg-main)',
            borderBottom: '1px solid var(--border)'
          }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FileText size={16} /> Sanket_CV.pdf
            </span>
            <a href={cvUrl} download className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
              <Download size={14} /> Download File
            </a>
          </div>
          <iframe
            src={cvUrl}
            title="Sanket Sandip Kumbhar CV"
            style={{ width: '100%', height: '100%', border: 'none' }}
          />
        </div>
      )}
    </div>
  );
}
