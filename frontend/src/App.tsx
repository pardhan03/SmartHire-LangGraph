import { useState, useEffect } from 'react';
import './App.css';

interface CandidatePreset {
  id: string;
  title: string;
  experience: string;
  skills: string;
  text: string;
}

interface EvaluationResult {
  experience_level: string;
  skill_match: string;
  response: string;
  application: string;
  timestamp: string;
}

const PRESETS: CandidatePreset[] = [
  {
    id: 'senior-java',
    title: 'Senior Java Dev',
    experience: '10 Years',
    skills: 'Java, Spring Boot',
    text: 'I have 10 years of experience in software engineering with expertise in JAVA'
  },
  {
    id: 'junior-java',
    title: 'Junior Java Dev',
    experience: '1 Year',
    skills: 'Java, SQL',
    text: 'I have 1 year of experience in software engineering with expertise in JAVA'
  },
  {
    id: 'python-match',
    title: 'Python Dev Match',
    experience: 'Mid Level',
    skills: 'Python, Django, FastAPI',
    text: 'I have experience in software engineering with expertise in Python'
  },
  {
    id: 'mid-cpp',
    title: 'Mid C++ Dev',
    experience: '5 Years',
    skills: 'C++, System programming',
    text: 'I have 5 years of experience in software engineering with expertise in C++'
  }
];

function App() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('python-match');
  const [inputText, setInputText] = useState<string>(PRESETS[2].text);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [history, setHistory] = useState<EvaluationResult[]>([]);
  const [apiStatus, setApiStatus] = useState<'connected' | 'loading' | 'disconnected'>('loading');

  // Verify backend API connection on load
  useEffect(() => {
    const checkConnection = async () => {
      try {
        setApiStatus('loading');
        // Simple fetch to verify server status
        const response = await fetch('http://localhost:8000/api/screen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ application: 'test' })
        });
        if (response.ok || response.status === 500 || response.status === 422) {
          // 500/422 means FastAPI is up but input failed validation (which is expected for empty/test input)
          setApiStatus('connected');
        } else {
          setApiStatus('disconnected');
        }
      } catch (err) {
        setApiStatus('disconnected');
      }
    };

    checkConnection();
    // Check every 10 seconds
    const interval = setInterval(checkConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectPreset = (preset: CandidatePreset) => {
    setSelectedPresetId(preset.id);
    setInputText(preset.text);
  };

  const handleEvaluate = async () => {
    if (!inputText.trim()) return;

    setLoading(true);
    setResult(null);
    
    // Simulate LangGraph flow steps with timeouts for rich visual feedback
    setLoadingStep(1); // Categorize Experience
    await new Promise(r => setTimeout(r, 650));
    
    setLoadingStep(2); // Assess Skillset
    await new Promise(r => setTimeout(r, 650));
    
    setLoadingStep(3); // Route decision
    await new Promise(r => setTimeout(r, 500));

    try {
      const response = await fetch('http://localhost:8000/api/screen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ application: inputText })
      });

      if (!response.ok) {
        throw new Error('API server returned an error');
      }

      const data = await response.json();
      
      const newResult: EvaluationResult = {
        experience_level: data.experience_level,
        skill_match: data.skill_match,
        response: data.response,
        application: inputText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      setLoadingStep(4); // Node output complete
      await new Promise(r => setTimeout(r, 300));
      
      setResult(newResult);
      setHistory(prev => [newResult, ...prev]);
    } catch (error) {
      console.error(error);
      alert('Failed to connect to the LangGraph Backend. Please verify that the backend API server is running on http://localhost:8000');
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  // Helper to determine path classes in the diagram
  const getOutcomeClass = () => {
    if (!result) return '';
    const cleanResponse = result.response.toLowerCase();
    if (cleanResponse.includes('shortlisted') || cleanResponse.includes('interview')) {
      return 'shortlist';
    } else if (cleanResponse.includes('escalat') || cleanResponse.includes('recruiter') || cleanResponse.includes('senior-level')) {
      return 'escalate';
    } else {
      return 'reject';
    }
  };

  const outcomeType = getOutcomeClass();

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand-section">
          <div className="logo-glow">SH</div>
          <div>
            <h1 className="brand-title">SmartHire</h1>
            <p className="brand-subtitle">AI Recruitment Screening Pipeline (LangGraph & Ollama)</p>
          </div>
        </div>
        <div className="status-badge">
          <div className={`status-dot ${apiStatus === 'loading' ? 'loading' : apiStatus === 'disconnected' ? 'disconnected' : ''}`} />
          <span>
            Backend API: {apiStatus === 'connected' ? 'Connected' : apiStatus === 'loading' ? 'Checking Connection...' : 'Disconnected (Port 8000)'}
          </span>
        </div>
      </header>

      {/* Main Grid */}
      <main className="dashboard-grid">
        
        {/* Left Side: Input, Presets & Graph Diagram */}
        <section className="glass-panel">
          <h2 className="panel-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
            </svg>
            Candidate Assessment Setup
          </h2>

          <div className="section-label">Select Test Case Presets</div>
          <div className="presets-grid">
            {PRESETS.map(preset => (
              <button
                key={preset.id}
                type="button"
                className={`preset-card ${selectedPresetId === preset.id ? 'active' : ''}`}
                onClick={() => handleSelectPreset(preset)}
                disabled={loading}
              >
                <div className="preset-title">{preset.title}</div>
                <div className="preset-meta">
                  <span>{preset.experience}</span>
                  <span>{preset.skills}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="editor-container">
            <div className="section-label">Candidate Pitch / Profile Text</div>
            <div className="textarea-wrapper">
              <textarea
                className="profile-textarea"
                placeholder="Paste candidate application description, skills pitch, and years of experience here..."
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  setSelectedPresetId(''); // clear preset highlight since user modified it
                }}
                disabled={loading}
              />
            </div>
            <div className="textarea-footer">
              <span>Ensure experience and skills details are included.</span>
              <span>{inputText.length} chars</span>
            </div>
          </div>

          <button
            type="button"
            className="action-btn"
            onClick={handleEvaluate}
            disabled={loading || !inputText.trim() || apiStatus === 'disconnected'}
          >
            {loading ? (
              <>
                <div className="spinner" />
                <span>Running Screening Graph...</span>
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>Trigger Candidate Screening</span>
              </>
            )}
          </button>

          {/* Flowchart Visualization */}
          <div className="graph-visualization">
            <div className="graph-title">LangGraph Visual Workflow</div>
            
            <div className="graph-nodes-container">
              {/* Start node */}
              <div className="graph-row">
                <div className={`graph-node ${(loading && loadingStep >= 1) || result ? 'completed' : ''}`}>
                  <span>START</span>
                </div>
              </div>

              <div className={`graph-arrow-down ${(loading && loadingStep >= 1) || result ? 'completed' : ''}`} />

              {/* Categorize Experience Node */}
              <div className="graph-row">
                <div className={`graph-node ${loading && loadingStep === 1 ? 'active' : (loading && loadingStep > 1) || result ? 'completed' : ''}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                  <span>categorize_experience</span>
                </div>
              </div>

              <div className={`graph-arrow-down ${loading && loadingStep >= 2 ? 'active' : result ? 'completed' : ''}`} />

              {/* Assess Skillset Node */}
              <div className="graph-row">
                <div className={`graph-node ${loading && loadingStep === 2 ? 'active' : (loading && loadingStep > 2) || result ? 'completed' : ''}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/></svg>
                  <span>assess_skillset</span>
                </div>
              </div>

              <div className={`graph-arrow-down ${loading && loadingStep >= 3 ? 'active' : result ? 'completed' : ''}`} />

              {/* Routing decision node */}
              <div className="graph-row">
                <div className={`graph-node ${loading && loadingStep === 3 ? 'active' : result ? 'completed' : ''}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 22 12 12 22 2 12 12 2"/></svg>
                  <span>route_application</span>
                </div>
              </div>

              {/* Branch lines */}
              <div className="graph-branches">
                <div className={`branch-line ${loading && loadingStep >= 3 ? 'active' : result && outcomeType === 'shortlist' ? 'completed' : ''}`} />
                <div className={`branch-line ${loading && loadingStep >= 3 ? 'active' : result && outcomeType === 'escalate' ? 'completed' : ''}`} />
                <div className={`branch-line ${loading && loadingStep >= 3 ? 'active' : result && outcomeType === 'reject' ? 'completed' : ''}`} />
              </div>

              {/* Target branches */}
              <div className="graph-row" style={{ gap: '10px' }}>
                <div className={`graph-node ${result && outcomeType === 'shortlist' ? 'highlight-outcome green' : ''}`} style={{ fontSize: '11px' }}>
                  <span>schedule_hr_interview</span>
                </div>
                <div className={`graph-node ${result && outcomeType === 'escalate' ? 'highlight-outcome yellow' : ''}`} style={{ fontSize: '11px' }}>
                  <span>escalate_to_recruiter</span>
                </div>
                <div className={`graph-node ${result && outcomeType === 'reject' ? 'highlight-outcome red' : ''}`} style={{ fontSize: '11px' }}>
                  <span>reject_application</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Screening Results & History */}
        <section className="results-pane">
          
          <div className="glass-panel" style={{ flexGrow: 1 }}>
            <h2 className="panel-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
              Screening Outcome
            </h2>

            {/* Empty / Placeholder State */}
            {!loading && !result && (
              <div className="placeholder-view">
                <div className="pulse-loader">
                  <div className="pulse-circle" />
                  <div className="pulse-circle" />
                  <div className="pulse-circle" />
                  <span className="pulse-logo">Ollama</span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>Awaiting Screening Process</h3>
                <p style={{ fontSize: '14px', maxWidth: '300px' }}>Select a preset or input your own candidate pitch, then run the evaluation to see outcomes.</p>
              </div>
            )}

            {/* Step Loading Stepper State */}
            {loading && (
              <div className="placeholder-view">
                <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>Evaluating Candidate Profile</h3>
                <p style={{ fontSize: '14px' }}>Executing LangGraph agent nodes locally via Llama 3.2...</p>
                
                <div className="stepper-container">
                  <div className={`step-row ${loadingStep === 1 ? 'active' : loadingStep > 1 ? 'completed' : ''}`}>
                    <div className="step-dot">{loadingStep > 1 ? '✓' : '1'}</div>
                    <span>Categorizing candidate experience level...</span>
                  </div>
                  
                  <div className={`step-row ${loadingStep === 2 ? 'active' : loadingStep > 2 ? 'completed' : ''}`}>
                    <div className="step-dot">{loadingStep > 2 ? '✓' : '2'}</div>
                    <span>Matching skills against Python Developer JD...</span>
                  </div>
                  
                  <div className={`step-row ${loadingStep === 3 ? 'active' : loadingStep > 3 ? 'completed' : ''}`}>
                    <div className="step-dot">{loadingStep > 3 ? '✓' : '3'}</div>
                    <span>Determining decision routing branch...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Evaluation Result View */}
            {!loading && result && (
              <div className="output-card">
                
                {/* Badges Row */}
                <div className="badges-row">
                  <div className="metric-badge">
                    <div className="metric-title">Experience Level</div>
                    <div className="metric-value">
                      <span className={`badge ${
                        result.experience_level.toLowerCase().includes('senior') ? 'senior' : 
                        result.experience_level.toLowerCase().includes('mid') ? 'mid' : 'entry'
                      }`}>
                        {result.experience_level}
                      </span>
                    </div>
                  </div>

                  <div className="metric-badge">
                    <div className="metric-title">Python Developer Skillset</div>
                    <div className="metric-value">
                      <span className={`badge ${result.skill_match.toLowerCase().includes('no') ? 'nomatch' : 'match'}`}>
                        {result.skill_match}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Final Decision Box */}
                <div className={`outcome-box ${outcomeType}`}>
                  <div className={`outcome-icon ${outcomeType}`}>
                    {outcomeType === 'shortlist' && (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                    {outcomeType === 'escalate' && (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="17" x2="12.01" y2="17" />
                      </svg>
                    )}
                    {outcomeType === 'reject' && (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    )}
                  </div>
                  
                  <div className="outcome-content">
                    <span className="outcome-label">Pipeline Decision</span>
                    <h3 className="outcome-title">
                      {outcomeType === 'shortlist' && 'Candidate Shortlisted'}
                      {outcomeType === 'escalate' && 'Escalated to Lead Recruiter'}
                      {outcomeType === 'reject' && 'Application Rejected'}
                    </h3>
                    <p className="outcome-desc">{result.response}</p>
                  </div>
                </div>

                {/* Scanned Text View */}
                <div style={{ textAlign: 'left', background: 'rgba(7,9,19,0.3)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px' }}>
                  <div className="section-label" style={{ marginBottom: '8px' }}>Evaluated Text</div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{result.application}</p>
                </div>
              </div>
            )}
          </div>

          {/* Scan History */}
          {history.length > 0 && (
            <div className="glass-panel history-section">
              <h3 className="panel-title" style={{ fontSize: '16px', marginBottom: '16px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Screening History ({history.length})
              </h3>
              
              <div className="history-list">
                {history.map((item, idx) => {
                  const itemType = item.response.toLowerCase().includes('shortlist') || item.response.toLowerCase().includes('interview')
                    ? 'shortlist' 
                    : item.response.toLowerCase().includes('escalat') 
                    ? 'escalate' 
                    : 'reject';

                  return (
                    <div 
                      key={idx} 
                      className="history-item"
                      onClick={() => setResult(item)}
                    >
                      <div className="history-info">
                        <div className="history-text-preview">{item.application}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Scan time: {item.timestamp}</div>
                      </div>
                      
                      <div className="history-badges">
                        <span className={`badge ${
                          item.experience_level.toLowerCase().includes('senior') ? 'senior' : 
                          item.experience_level.toLowerCase().includes('mid') ? 'mid' : 'entry'
                        }`}>
                          {item.experience_level.split('-')[0]}
                        </span>
                        
                        <span className={`badge ${item.skill_match.toLowerCase().includes('no') ? 'nomatch' : 'match'}`}>
                          {item.skill_match}
                        </span>

                        <span className={`badge outcome-${itemType}`}>
                          {itemType === 'shortlist' && 'Shortlist'}
                          {itemType === 'escalate' && 'Escalate'}
                          {itemType === 'reject' && 'Reject'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
