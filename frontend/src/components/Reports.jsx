import { useState, useEffect } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const Reports = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(document.documentElement.getAttribute('data-theme') === 'dark');
  const [tableSearch, setTableSearch] = useState('');

  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState((today.getMonth() + 1).toString());
  const [selectedDay, setSelectedDay] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/expenses');
        setExpenses(res.data);
        setLoading(false);
      } catch (err) { console.error(err); setLoading(false); }
    };
    fetchData();
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  const timeFilteredData = expenses.filter(item => {
    const d = new Date(item.created_at);
    const matchYear = d.getFullYear().toString() === selectedYear;
    const matchMonth = (d.getMonth() + 1).toString() === selectedMonth;
    const matchDay = selectedDay === "all" || d.getDate().toString() === selectedDay;
    return matchYear && matchMonth && matchDay;
  });

  const finalFilteredData = timeFilteredData.filter(item =>
    item.title.toLowerCase().includes(tableSearch.toLowerCase())
  );

  const categories = [...new Set(timeFilteredData.map(item => item.category))];
  const categoryTotals = categories.map(cat =>
    timeFilteredData.filter(i => i.category === cat).reduce((sum, i) => sum + parseFloat(i.amount), 0)
  );

  const totalSpend = categoryTotals.reduce((a, b) => a + b, 0);

  const catColors = { Food: '#f59e0b', Tech: 'var(--accent)', Bills: '#8b5cf6', Savings: '#10b981' };
  const catIcons = { Food: '🍔', Tech: '💻', Bills: '📄', Savings: '💰' };

  const chartTextColor = isDark ? '#64748b' : '#94a3b8';
  const chartGridColor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';

  const barData = {
    labels: categories,
    datasets: [{
      label: 'Amount ($)',
      data: categoryTotals,
      backgroundColor: categories.map(c => catColors[c] || 'var(--accent)'),
      borderRadius: 10,
      borderSkipped: false,
    }]
  };

  const barOptions = {
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: {
      callbacks: { label: (ctx) => ` $${ctx.raw.toLocaleString()}` }
    }},
    scales: {
      y: {
        grid: { color: chartGridColor, drawBorder: false },
        ticks: { color: chartTextColor, font: { size: 11, weight: '500' }, callback: (v) => `$${v.toLocaleString()}` },
        border: { display: false }
      },
      x: {
        grid: { display: false },
        ticks: { color: chartTextColor, font: { size: 11, weight: '600' } },
        border: { display: false }
      }
    }
  };

  const years = ["2024", "2025", "2026"];
  const months = [
    { v: "1", n: "January" }, { v: "2", n: "February" }, { v: "3", n: "March" },
    { v: "4", n: "April" }, { v: "5", n: "May" }, { v: "6", n: "June" },
    { v: "7", n: "July" }, { v: "8", n: "August" }, { v: "9", n: "September" },
    { v: "10", n: "October" }, { v: "11", n: "November" }, { v: "12", n: "December" }
  ];
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Loading reports...</p>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        .rep-root * { font-family: 'DM Sans', sans-serif; }
        .rep-mono { font-family: 'DM Mono', monospace; }

        .filter-bar {
          display: flex;
          align-items: center;
          gap: 2px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 6px;
        }

        .filter-select-wrap {
          display: flex;
          flex-direction: column;
          padding: 8px 16px;
          border-radius: 10px;
          background: var(--input-bg);
          min-width: 100px;
        }

        .filter-select-wrap select {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-main);
          background: transparent;
          border: none;
          outline: none;
          cursor: pointer;
          -webkit-appearance: none;
        }

        .panel {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 24px;
          padding: 28px;
        }

        .section-title {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 16px;
        }

        .summary-hero {
          background: linear-gradient(135deg, #0f172a, #1e3a5f);
          border-radius: 24px;
          padding: 32px;
          color: white;
          position: relative;
          overflow: hidden;
        }
        [data-theme='dark'] .summary-hero {
          background: linear-gradient(135deg, #1e293b, #0f2d4a);
          border: 1px solid #334background: 'var(--accent)15'5;
        }
        .summary-hero::after {
          content: '';
          position: absolute;
          right: -30px;
          bottom: -30px;
          width: background: 'var(--accent)15'0px;
          height: background: 'var(--accent)15'0px;
          background: rgba(59,130,246,0.2);
          border-radius: 50%;
          filter: blur(50px);
        }

        .cat-stat-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 0;
          border-bottom: 1px solid var(--border-color);
        }
        .cat-stat-row:last-child { border-bottom: none; }

        .tx-table-row {
          display: grid;
          grid-template-columns: 120px 1fr 100px 120px;
          align-items: center;
          padding: 14px 20px;
          border-bottom: 1px solid var(--border-color);
          transition: background 0.background: 'var(--accent)15's;
        }
        .tx-table-row:last-child { border-bottom: none; }
        .tx-table-row:hover { background: var(--input-bg); }

        .tx-table-header {
          display: grid;
          grid-template-columns: 120px 1fr 100px 120px;
          padding: 12px 20px;
          background: var(--input-bg);
          border-radius: 12px 12px 0 0;
        }

        .search-input {
          padding: 11px 18px 11px 42px;
          border-radius: 12px;
          border: 1.5px solid var(--border-color);
          background: var(--bg-card);
          color: var(--text-main);
          font-size: 13px;
          font-weight: 400;
          outline: none;
          transition: border-color 0.2s;
          font-family: 'DM Sans', sans-serif;
          width: 220px;
          box-sizing: border-box;
        }
        .search-input:focus { border-color: var(--accent); }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.35s ease forwards; }
      `}</style>

      <div className="rep-root" style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: '600', color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Reports
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Analyze your spending patterns.</p>
          </div>

          {/* FILTER BAR */}
          <div className="filter-bar">
            <div className="filter-select-wrap">
              <span style={{ fontSize: '9px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px' }}>Year</span>
              <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div style={{ width: '1px', height: '32px', background: 'var(--border-color)' }}></div>
            <div className="filter-select-wrap">
              <span style={{ fontSize: '9px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px' }}>Month</span>
              <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                {months.map(m => <option key={m.v} value={m.v}>{m.n}</option>)}
              </select>
            </div>
            <div style={{ width: '1px', height: '32px', background: 'var(--border-color)' }}></div>
            <div className="filter-select-wrap">
              <span style={{ fontSize: '9px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '2px' }}>Day</span>
              <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} style={{ color: 'var(--accent)' }}>
                <option value="all">All Days</option>
                {days.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* TOP GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px', marginBottom: '24px' }}>

          {/* SUMMARY HERO */}
          <div className="summary-hero">
            <div style={{ position: 'relative', zIndex: 1 }}>
              <p style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>
                Period Total
              </p>
              <h2 className="rep-mono" style={{ fontSize: '38px', fontWeight: '500', letterSpacing: '-0.02em', color: 'white', marginBottom: '24px' }}>
                ${totalSpend.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Transactions</span>
                  <span className="rep-mono" style={{ fontSize: '12px', color: 'white', fontWeight: '500' }}>{timeFilteredData.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Categories</span>
                  <span className="rep-mono" style={{ fontSize: '12px', color: 'white', fontWeight: '500' }}>{categories.length}</span>
                </div>
                <div style={{ marginTop: '8px' }}>
                  <span style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '0.06em', textTransform: 'uppercase', padding: '4px 12px', borderRadius: '99px', background: 'rgba(59,130,246,0.3)', color: '#93c5fd' }}>
                    Live Data
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* BAR CHART */}
          <div className="panel">
            <p className="section-title">Spending by Category</p>
            <div style={{ height: '220px' }}>
              {timeFilteredData.length > 0 ? (
                <Bar data={barData} options={barOptions} />
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                  No data for this period.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CATEGORY BREAKDOWN */}
        {categories.length > 0 && (
          <div className="panel" style={{ marginBottom: '24px' }}>
            <p className="section-title">Category Breakdown</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
              {categories.map((cat, i) => {
                const total = categoryTotals[i];
                const perc = totalSpend > 0 ? ((total / totalSpend) * 100).toFixed(1) : 0;
                return (
                  <div key={cat} style={{
                    padding: '20px', borderRadius: '16px',
                    background: `${catColors[cat] || 'var(--accent)'}10`,
                    border: `1px solid ${catColors[cat] || 'var(--accent)'}20`
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontSize: '20px' }}>{catIcons[cat] || '💳'}</span>
                      <span className="rep-mono" style={{ fontSize: '12px', fontWeight: '500', color: catColors[cat] || 'var(--accent)' }}>{perc}%</span>
                    </div>
                    <p style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>{cat}</p>
                    <p className="rep-mono" style={{ fontSize: '20px', fontWeight: '500', color: 'var(--text-main)' }}>
                      ${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TRANSACTION TABLE */}
        <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
          {/* Table Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
            <p className="section-title" style={{ margin: 0 }}>Transaction History</p>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>🔍</span>
              <input
                className="search-input"
                placeholder="Search..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Column Headers */}
          <div className="tx-table-header">
            {['Date', 'Description', 'Category', 'Amount'].map(h => (
              <span key={h} style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>{h}</span>
            ))}
          </div>

          {/* Rows */}
          <div>
            {finalFilteredData.length > 0 ? (
              finalFilteredData.map((item, i) => (
                <div key={item.id} className="tx-table-row fade-up" style={{ animationDelay: `${i * 0.03}s` }}>
                  <span className="rep-mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-main)', textTransform: 'capitalize' }}>{item.title}</span>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                    fontSize: '10px', fontWeight: '700', letterSpacing: '0.06em',
                    textTransform: 'uppercase', padding: '3px 10px', borderRadius: '99px',
                    background: `${catColors[item.category] || 'var(--accent)'}background: 'var(--accent)15'`,
                    color: catColors[item.category] || 'var(--accent)',
                    width: 'fit-content'
                  }}>
                    {catIcons[item.category]} {item.category}
                  </span>
                  <span className="rep-mono" style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-main)', textAlign: 'right' }}>
                    ${parseFloat(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                {tableSearch ? `No results for "${tableSearch}"` : 'No transactions for this period.'}
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
};

export default Reports;
