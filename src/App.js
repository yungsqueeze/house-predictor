import React, { useState, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Home, MapPin, Ruler, BedDouble, Bath, Calendar, Car, Waves, ChevronRight, RefreshCw, TrendingUp, Award, Info } from 'lucide-react';
import { predictPrice, LOCATIONS, CONDITIONS, STYLES } from './model';
import './App.css';

const COMPARABLE_HOMES = [
  { address: '142 Maple Grove', beds: 3, baths: 2, sqft: 1850, price: 485000, img: '🏡' },
  { address: '89 Willow Creek Dr', beds: 4, baths: 3, sqft: 2200, price: 612000, img: '🏠' },
  { address: '301 Oak Ridge Ln', beds: 3, baths: 2, sqft: 1650, price: 441000, img: '🏘' },
  { address: '55 Birchwood Ct', beds: 5, baths: 4, sqft: 3100, price: 875000, img: '🏛' },
];

const MARKET_TRENDS = [
  { month: 'Nov', price: 465 },
  { month: 'Dec', price: 471 },
  { month: 'Jan', price: 468 },
  { month: 'Feb', price: 479 },
  { month: 'Mar', price: 488 },
  { month: 'Apr', price: 495 },
];

const fmt = (n) => '$' + n.toLocaleString('en-US');
const fmtK = (n) => n >= 1000000 ? '$' + (n / 1000000).toFixed(2) + 'M' : '$' + Math.round(n / 1000) + 'K';

function SliderInput({ label, icon: Icon, min, max, step, value, onChange, unit, color }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="slider-group">
      <div className="slider-label-row">
        <span className="slider-label"><Icon size={13} /> {label}</span>
        <span className="slider-value" style={{ color }}>{value}{unit}</span>
      </div>
      <div className="slider-track-wrap">
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="slider"
          style={{ '--pct': pct + '%', '--color': color }}
        />
      </div>
    </div>
  );
}

function SelectInput({ label, icon: Icon, value, onChange, options }) {
  return (
    <div className="select-group">
      <label className="select-label"><Icon size={13} /> {label}</label>
      <select className="select-input" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <div className="toggle-row" onClick={() => onChange(!value)}>
      <span className="toggle-label">{label}</span>
      <div className={`toggle ${value ? 'on' : ''}`}>
        <div className="toggle-thumb" />
      </div>
    </div>
  );
}

export default function App() {
  const [inputs, setInputs] = useState({
    sqft: 2000,
    bedrooms: 3,
    bathrooms: 2,
    location: 'Austin, TX',
    condition: 'Good',
    style: 'Modern',
    yearBuilt: 2005,
    garage: true,
    pool: false,
    lotSize: 0.25,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const resultRef = useRef(null);

  const set = (key) => (val) => setInputs(prev => ({ ...prev, [key]: val }));

  const handlePredict = () => {
    setLoading(true);
    setTimeout(() => {
      setResult(predictPrice(inputs));
      setLoading(false);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, 1200);
  };

  const reset = () => { setResult(null); };

  const rangeData = result ? [
    { label: 'Low', value: result.low, color: '#94a3b8' },
    { label: 'Estimate', value: result.mid, color: '#1a1a2e' },
    { label: 'High', value: result.high, color: '#94a3b8' },
  ] : [];

  return (
    <div className="app">
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-left">
          <div className="badge">🤖 AI-Powered Estimation</div>
          <h1 className="hero-title">
            Know Your Home's<br />
            <em>True Value</em>
          </h1>
          <p className="hero-desc">
            Enter your property details and get an instant AI-generated price estimate based on real estate market data, location factors, and property features.
          </p>
          <div className="hero-stats">
            <div className="hero-stat"><span className="hero-stat-val">98%</span><span className="hero-stat-label">Accuracy Rate</span></div>
            <div className="hero-stat-div" />
            <div className="hero-stat"><span className="hero-stat-val">50K+</span><span className="hero-stat-label">Homes Analyzed</span></div>
            <div className="hero-stat-div" />
            <div className="hero-stat"><span className="hero-stat-val">10</span><span className="hero-stat-label">Markets Covered</span></div>
          </div>
        </div>
        <div className="hero-right">
          <div className="hero-card">
            <div className="hero-card-tag">Latest Estimate</div>
            <p className="hero-card-price">$487,500</p>
            <p className="hero-card-addr">📍 Austin, TX · 3bd · 2ba · 2,000 sqft</p>
            <div className="hero-card-bar">
              <div className="hero-bar-fill" style={{ width: '72%' }} />
            </div>
            <div className="hero-card-row">
              <span>Confidence</span><span className="hero-card-conf">89%</span>
            </div>
          </div>
        </div>
      </section>

      {/* FORM SECTION */}
      <section className="form-section">
        <div className="form-container">
          <div className="form-header">
            <h2 className="form-title">Property Details</h2>
            <p className="form-sub">Adjust the inputs to match your property</p>
          </div>

          <div className="form-grid">
            {/* Left Column — Sliders */}
            <div className="form-col">
              <SliderInput label="Square Footage" icon={Ruler} min={500} max={6000} step={50} value={inputs.sqft} onChange={set('sqft')} unit=" sqft" color="#f97316" />
              <SliderInput label="Bedrooms" icon={BedDouble} min={1} max={8} step={1} value={inputs.bedrooms} onChange={set('bedrooms')} unit=" beds" color="#8b5cf6" />
              <SliderInput label="Bathrooms" icon={Bath} min={1} max={6} step={0.5} value={inputs.bathrooms} onChange={set('bathrooms')} unit=" baths" color="#06b6d4" />
              <SliderInput label="Year Built" icon={Calendar} min={1950} max={2024} step={1} value={inputs.yearBuilt} onChange={set('yearBuilt')} unit="" color="#10b981" />
              <SliderInput label="Lot Size" icon={Home} min={0.1} max={2} step={0.05} value={inputs.lotSize} onChange={set('lotSize')} unit=" acres" color="#f59e0b" />
            </div>

            {/* Right Column — Selects + Toggles */}
            <div className="form-col">
              <SelectInput label="Location" icon={MapPin} value={inputs.location} onChange={set('location')} options={LOCATIONS} />
              <SelectInput label="Condition" icon={Award} value={inputs.condition} onChange={set('condition')} options={CONDITIONS} />
              <SelectInput label="Style" icon={Home} value={inputs.style} onChange={set('style')} options={STYLES} />
              <div className="toggles-section">
                <p className="toggles-title">Amenities</p>
                <Toggle label="🚗 Garage" value={inputs.garage} onChange={set('garage')} />
                <Toggle label="🏊 Swimming Pool" value={inputs.pool} onChange={set('pool')} />
              </div>
            </div>
          </div>

          <button className="predict-btn" onClick={handlePredict} disabled={loading}>
            {loading ? (
              <span className="loading-dots">Analyzing Property<span>.</span><span>.</span><span>.</span></span>
            ) : (
              <><TrendingUp size={18} /> Get Price Estimate <ChevronRight size={18} /></>
            )}
          </button>
        </div>
      </section>

      {/* RESULTS SECTION */}
      {result && (
        <section className="results-section" ref={resultRef}>
          <div className="results-container">
            <div className="results-header">
              <div>
                <p className="results-label">Estimated Value</p>
                <h2 className="results-price">{fmtK(result.mid)}</h2>
                <p className="results-range">Range: {fmtK(result.low)} — {fmtK(result.high)}</p>
              </div>
              <div className="results-right">
                <div className="confidence-ring">
                  <svg viewBox="0 0 80 80" className="ring-svg">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#e2e8f010" strokeWidth="6" />
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#f97316" strokeWidth="6"
                      strokeDasharray={`${result.confidence * 2.01} 201`}
                      strokeLinecap="round" transform="rotate(-90 40 40)" />
                  </svg>
                  <div className="ring-text">
                    <span className="ring-val">{result.confidence}%</span>
                    <span className="ring-label">Confidence</span>
                  </div>
                </div>
                <button className="reset-btn" onClick={reset}><RefreshCw size={14} /> New Estimate</button>
              </div>
            </div>

            <div className="results-grid">
              {/* Price Range Chart */}
              <div className="result-card">
                <h3 className="result-card-title">Price Range</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={rangeData} barSize={48}>
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <YAxis hide />
                    <Tooltip formatter={v => fmt(v)} contentStyle={{ background: '#1a1a2e', border: 'none', borderRadius: 10, color: '#fff' }} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {rangeData.map((entry, i) => (
                        <Cell key={i} fill={i === 1 ? '#f97316' : '#f9731640'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Key Stats */}
              <div className="result-card">
                <h3 className="result-card-title">Key Metrics</h3>
                <div className="metrics-list">
                  <div className="metric-row">
                    <span className="metric-label">Price per sqft</span>
                    <span className="metric-val">${result.pricePerSqft}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Low estimate</span>
                    <span className="metric-val">{fmtK(result.low)}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Mid estimate</span>
                    <span className="metric-val orange">{fmtK(result.mid)}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">High estimate</span>
                    <span className="metric-val">{fmtK(result.high)}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Location</span>
                    <span className="metric-val small">{inputs.location}</span>
                  </div>
                  <div className="metric-row">
                    <span className="metric-label">Condition</span>
                    <span className="metric-val">{inputs.condition}</span>
                  </div>
                </div>
              </div>

              {/* Market Trends */}
              <div className="result-card">
                <h3 className="result-card-title">Market Trend ($/sqft)</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={MARKET_TRENDS} barSize={24}>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis hide domain={[440, 510]} />
                    <Tooltip contentStyle={{ background: '#1a1a2e', border: 'none', borderRadius: 10, color: '#fff' }} formatter={v => ['$' + v + '/sqft', 'Avg Price']} />
                    <Bar dataKey="price" radius={[4, 4, 0, 0]}>
                      {MARKET_TRENDS.map((_, i) => (
                        <Cell key={i} fill={i === MARKET_TRENDS.length - 1 ? '#f97316' : '#f9731630'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Comparable Homes */}
            <div className="comps-section">
              <h3 className="comps-title">Comparable Homes</h3>
              <div className="comps-grid">
                {COMPARABLE_HOMES.map((h, i) => (
                  <div key={i} className="comp-card">
                    <div className="comp-emoji">{h.img}</div>
                    <div className="comp-info">
                      <p className="comp-addr">{h.address}</p>
                      <p className="comp-details">{h.beds}bd · {h.baths}ba · {h.sqft.toLocaleString()} sqft</p>
                    </div>
                    <div className="comp-price">{fmtK(h.price)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="disclaimer">
              <Info size={13} /> This estimate is generated by a machine learning model for informational purposes only. Consult a licensed real estate agent for an official appraisal.
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <p>EstimateIQ — Built with React & ML · <span className="orange">Data Science Portfolio Project</span></p>
      </footer>
    </div>
  );
}
