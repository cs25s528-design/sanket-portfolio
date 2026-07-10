import { Link } from 'react-router-dom';
import { Mail, BookOpen, Layers, Terminal, Database, ExternalLink, Link2, ShieldCheck } from 'lucide-react';
import { cvData } from '../data/cvData';

export default function Home() {
  const researchInterests = [
    { name: "Document Image Analysis", desc: "Layout parsing, document digitization and structural segmentation.", icon: <Layers size={22} /> },
    { name: "Handwritten Text Understanding", desc: "Deciphering cursive, degraded, and historical scripts.", icon: <BookOpen size={22} /> },
    { name: "Text-Line Segmentation", desc: "Isolating irregular and overlapping text line bundles.", icon: <Terminal size={22} /> },
    { name: "Word Segmentation", desc: "Precision character region and word bonding estimation.", icon: <Database size={22} /> },
    { name: "Pattern Recognition", desc: "Automatic detection and classification of visual patterns.", icon: <Layers size={22} /> },
    { name: "Character-level Palaeography", desc: "Analyzing historical scripts at the character level.", icon: <ShieldCheck size={22} /> }
  ];

  return (
    <div style={{ animation: 'fadeIn 0.6s ease' }}>
      {/* Hero Section */}
      <section style={{
        display: 'flex',
        alignItems: 'center',
        gap: '40px',
        padding: '40px 0',
        borderBottom: '1px solid var(--border)',
        flexWrap: 'wrap'
      }}>
        <div style={{ flex: '1 1 300px', display: 'flex', justifyContent: 'center' }}>
          <img 
            src={`${import.meta.env.BASE_URL}My_photo.jpeg`} 
            alt="Sanket Sandip Kumbhar" 
            style={{
              width: '240px',
              height: '240px',
              borderRadius: 'var(--radius-lg)',
              objectFit: 'cover',
              border: '4px solid var(--primary)',
              boxShadow: 'var(--shadow-lg)'
            }}
          />
        </div>
        <div style={{ flex: '2 1 400px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Sanket Sandip Kumbhar</h1>
          <p style={{
            fontSize: '1.2rem',
            color: 'var(--secondary)',
            fontWeight: 500,
            marginBottom: '16px'
          }}>
            Researcher in Computer Vision &amp; Scanned Document Analysis
          </p>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '1.05rem', lineHeight: '1.7' }}>
            I am a researcher working in computer vision, document image analysis, handwritten document understanding, text-line segmentation, Pattern Recognition, OCR, medical-record digitization, and deep-learning-based visual recognition.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/publications" className="btn btn-primary">View Publications</Link>
            <Link to="/resources" className="btn btn-secondary">Research Resources</Link>
            <a href={`${import.meta.env.BASE_URL}Sanket_CV.pdf`} download className="btn btn-secondary" style={{ gap: '8px' }}>
              Download CV
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section style={{ padding: '50px 0', borderBottom: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          About My Research
        </h2>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-main)', lineHeight: '1.8' }}>
          I work on the application of computer vision and deep learning to scanned, handwritten, and historical documents. My research focuses on extracting structured information from complex documents through text detection, line segmentation, Pattern Recognition, OCR, multimodal models, and explainable deep-learning systems.
        </p>
      </section>

      {/* Research Interests */}
      <section style={{ padding: '50px 0', borderBottom: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '24px' }}>Research Interests</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {researchInterests.map((interest, idx) => (
            <div key={idx} className="card" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{
                backgroundColor: 'rgba(23, 50, 77, 0.08)',
                color: 'var(--primary)',
                padding: '10px',
                borderRadius: 'var(--radius-sm)'
              }}>
                {interest.icon}
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '6px' }}>{interest.name}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{interest.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section style={{ padding: '50px 0' }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '24px' }}>Contact Information</h2>
        <div className="card" style={{
          display: 'flex',
          gap: '30px',
          flexWrap: 'wrap',
          background: 'linear-gradient(to right, #ffffff, var(--bg-main))'
        }}>
          <div style={{ flex: '1 1 300px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '12px' }}>Address</h3>
            <p style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
              <strong>India</strong><br />
              Sathernagar Road, Kundal,<br />
              Sangli District, Maharashtra, India - 416309
            </p>
          </div>
          <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Digital Profiles</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {cvData.personalInfo.email && (
                <a href={`mailto:${cvData.personalInfo.email}`} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                  <Mail size={16} /> Email
                </a>
              )}
              <a href={cvData.personalInfo.github} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                <ExternalLink size={16} /> GitHub
              </a>
              <a href={cvData.personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                <Link2 size={16} /> LinkedIn
              </a>
              <a href={cvData.personalInfo.scholar} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                <BookOpen size={16} /> Scholar
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
