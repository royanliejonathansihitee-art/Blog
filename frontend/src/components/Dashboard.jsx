import { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [selectedWallet, setSelectedWallet] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successAnim, setSuccessAnim] = useState(false);

  // --- LOGIKA WARNA & GRADASI (Disesuaikan dengan gambar kartu Roy) ---
  const getWalletColor = (colorName) => {
    if (colorName?.includes('blue')) return '#2563eb';
    if (colorName?.includes('indigo')) return '#4338ca';
    if (colorName?.includes('emerald')) return '#059669';
    if (colorName?.includes('rose')) return '#e11d48';
    if (colorName?.includes('amber')) return '#d97706';
    return '#2563eb'; 
  };

  const getWalletGradient = (colorName) => {
    if (colorName?.includes('blue')) return 'linear-gradient(135deg, #1e3a34 0%, #3d4a26 50%, #8e732c 100%)'; 
    if (colorName?.includes('indigo')) return 'linear-gradient(135deg, #2a4d44 0%, #3e5e4a 50%, #5d4a4a 100%)'; 
    if (colorName?.includes('emerald')) return 'linear-gradient(135deg, #22c55e 0%, #16a34a 50%, #b45309 100%)'; 
    if (colorName?.includes('rose')) return 'linear-gradient(135deg, #2d5a43 0%, #8b4a4a 100%)'; 
    if (colorName?.includes('amber')) return 'linear-gradient(135deg, #4d5d2a 0%, #b48a2c 100%)'; 
    return 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)'; 
  };

  const themeGradient = wallets.length > 0 && wallets[0]
    ? getWalletGradient(wallets[0].color) 
    : 'linear-gradient(135deg, #1e3a34 0%, #8e732c 100%)';

  const fetchData = async () => {
    try {
      const resExp = await axios.get('http://localhost:5000/api/expenses');
      const resWal = await axios.get('http://localhost:5000/api/wallets');
      const resGoal = await axios.get('http://localhost:5000/api/goals');
      setExpenses(resExp.data);
      setWallets(resWal.data);
      setGoals(resGoal.data);
      if (resWal.data.length > 0) setSelectedWallet(resWal.data[0].id);
    } catch (err) {
      console.error("Gagal ambil data", err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const getForecast = () => {
    if (goals.length === 0 || expenses.length === 0) return "Set your savings goal first.";
    const activeGoal = goals[0];
    const savingsHistory = expenses.filter(e => e.category === 'Savings');
    if (savingsHistory.length < 2) return "Save more consistently for a prediction.";
    const totalSaved = savingsHistory.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const avgSaving = totalSaved / savingsHistory.length;
    const remaining = parseFloat(activeGoal.target_amount) - parseFloat(activeGoal.current_amount);
    if (remaining <= 0) return `Goal achieved — ${activeGoal.name} ✓`;
    const transactionsNeeded = Math.ceil(remaining / avgSaving);
    return `${transactionsNeeded} more deposits to reach ${activeGoal.name}`;
  };

  const addExpense = async (e) => {
    e.preventDefault();
    if (!title || !amount) return;
    setIsSubmitting(true);
    try {
      await axios.post('http://localhost:5000/api/expenses', {
        title, amount: parseFloat(amount), category, walletId: selectedWallet
      });
      setTitle(''); setAmount('');
      setSuccessAnim(true);
      setTimeout(() => setSuccessAnim(false), 2000);
      fetchData();
    } catch (err) {
      alert("Error saving data!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteExpense = async (id) => {
    if (window.confirm("Remove this transaction?")) {
      try { await axios.delete(`http://localhost:5000/api/expenses/${id}`); fetchData(); }
      catch (err) { alert("Error deleting!"); }
    }
  };

  const filteredExpenses = expenses.filter(exp =>
    exp.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBalance = wallets.reduce((sum, w) => sum + parseFloat(w.balance), 0);
  const totalSpending = expenses.filter(e => e.category !== 'Savings').reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const totalSavings = expenses.filter(e => e.category === 'Savings').reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const categoryIcon = { Food: '🍔', Tech: '💻', Bills: '📄', Savings: '💰' };
  const categoryColor = { Food: '#f59e0b', Tech: '#3b82f6', Bills: '#8b5cf6', Savings: '#10b981' };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

        .dash-root * { font-family: 'DM Sans', sans-serif; }
        .dash-mono { font-family: 'DM Mono', monospace; }

        .stat-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 20px;
          padding: 24px 28px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .form-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 24px;
          padding: 28px;
          position: sticky;
          top: 100px;
        }

        .field-label {
          display: block;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 8px;
        }

        .field-input {
          width: 100%;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1.5px solid var(--border-color);
          background: var(--input-bg);
          color: var(--text-main);
          font-size: 14px;
          font-weight: 500;
          outline: none;
          transition: border-color 0.2s;
          box-sizing: border-box;
        }

        .tx-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-radius: 16px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          transition: background 0.15s;
          width: 100%; /* MEMASTIKAN LEBAR PENUH */
          box-sizing: border-box;
        }

        .tx-delete {
          opacity: 0;
          transition: opacity 0.2s;
          font-size: 11px;
          color: #ef4444;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 10px;
          border-radius: 8px;
          border: 1px solid #fecaca;
          background: #fff5f5;
        }
        .tx-row:hover .tx-delete { opacity: 1; }

        .cat-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 3px 10px;
          border-radius: 20px;
        }

        .submit-btn {
          width: 100%;
          padding: 14px;
          background: #1d4ed8;
          color: white;
          font-size: 14px;
          font-weight: 600;
          border-radius: 14px;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .search-input {
          width: 100%;
          padding: 13px 18px 13px 46px;
          border-radius: 14px;
          border: 1.5px solid var(--border-color);
          background: var(--bg-card);
          color: var(--text-main);
          box-sizing: border-box;
        }

        .progress-bar-bg {
          width: 100%;
          height: 6px;
          background: var(--border-color);
          border-radius: 99px;
          overflow: hidden;
          margin-top: 8px;
        }
        .progress-bar-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 1s ease;
        }

        .forecast-card {
          border-radius: 20px;
          padding: 24px;
          background: ${themeGradient};
          color: white;
          position: relative;
          overflow: hidden;
        }

        .section-title {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 16px;
        }

        .divider {
          height: 1px;
          background: var(--border-color);
          margin: 20px 0;
        }

        .balance-hero {
          background: ${themeGradient};
          border-radius: 32px;
          padding: 40px;
          color: white;
          margin-bottom: 28px;
          position: relative;
          overflow: hidden;
        }

        /* --- FIX UNTUK LIST KE BAWAH --- */
        .tx-list-container { 
          display: flex; 
          flex-direction: column; 
          gap: 8px; 
          width: 100%; 
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.4s ease forwards; }
      `}</style>

      <div className="dash-root" style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px 80px' }}>

        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '26px', fontWeight: '600', color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Overview
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Your financial summary at a glance.
          </p>
        </div>

        <div className="balance-hero">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={{ fontSize: '11px', fontWeight: '500', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>
              Total Balance
            </p>
            <h2 className="dash-mono" style={{ fontSize: '44px', fontWeight: '500', letterSpacing: '-0.03em', marginBottom: '28px', color: 'white' }}>
              ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div style={{ display: 'flex', gap: '32px' }}>
              <div>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: '500', textTransform: 'uppercase' }}>Spending</p>
                <p className="dash-mono" style={{ fontSize: '18px', fontWeight: '500', color: '#f87171' }}>
                  −${totalSpending.toLocaleString()}
                </p>
              </div>
              <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
              <div>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: '500', textTransform: 'uppercase' }}>Saved</p>
                <p className="dash-mono" style={{ fontSize: '18px', fontWeight: '500', color: '#34d399' }}>
                  +${totalSavings.toLocaleString()}
                </p>
              </div>
              <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
              <div>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontWeight: '500', textTransform: 'uppercase' }}>Accounts</p>
                <p className="dash-mono" style={{ fontSize: '18px', fontWeight: '500', color: 'white' }}>{wallets.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr 280px', gap: '24px', alignItems: 'start' }}>

          <div className="form-card">
            <p className="section-title">New Transaction</p>
            <form onSubmit={addExpense} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="field-label">Description</label>
                <input className="field-input" placeholder="e.g. Coffee, Netflix..." value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <label className="field-label">Amount (USD)</label>
                <input className="field-input" type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
              <div>
                <label className="field-label">Category</label>
                <select className="field-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="Food">🍔 Food</option>
                  <option value="Tech">💻 Tech</option>
                  <option value="Bills">📄 Bills</option>
                  <option value="Savings">💰 Savings</option>
                </select>
              </div>
              <div>
                <label className="field-label">Account</label>
                <select className="field-input" value={selectedWallet} onChange={(e) => setSelectedWallet(e.target.value)}>
                  {wallets.map(w => (
                    <option key={w.id} value={w.id}>{w.name} · ${parseFloat(w.balance).toLocaleString()}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className={`submit-btn ${successAnim ? 'success' : ''}`} disabled={isSubmitting}>
                {successAnim ? '✓ Saved' : 'Record Transaction'}
              </button>
            </form>
          </div>

          <div>
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
              <input className="search-input" placeholder="Search transactions..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <p className="section-title" style={{ margin: 0 }}>Recent Activity</p>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{filteredExpenses.length} records</span>
            </div>

            <div className="tx-list-container">
              {filteredExpenses.map((exp, i) => (
                <div key={exp.id} className="tx-row fade-up" style={{ animationDelay: `${i * 0.04}s` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: `${categoryColor[exp.category]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                      {categoryIcon[exp.category]}
                    </div>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-main)', marginBottom: '3px' }}>{exp.title}</p>
                      <span className="cat-pill" style={{ background: `${categoryColor[exp.category]}15`, color: categoryColor[exp.category] }}>{exp.category}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span className="dash-mono" style={{ fontSize: '15px', fontWeight: '600', color: exp.category === 'Savings' ? '#10b981' : 'var(--text-main)' }}>
                      {exp.category === 'Savings' ? '+' : '−'}${parseFloat(exp.amount).toFixed(2)}
                    </span>
                    <button className="tx-delete" onClick={() => deleteExpense(exp.id)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="forecast-card">
              <p style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', marginBottom: '10px' }}>AI Forecast</p>
              <p style={{ fontSize: '15px', fontWeight: '500' }}>{getForecast()}</p>
            </div>
            <div className="stat-card">
              <p className="section-title">Savings Goals</p>
              {goals.slice(0, 3).map(g => {
                const progress = Math.min((parseFloat(g.current_amount) / parseFloat(g.target_amount)) * 100, 100);
                return (
                  <div key={g.id} style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: '600' }}>{g.name}</span>
                      <span className="dash-mono" style={{ fontSize: '12px', color: '#2563eb', fontWeight: '600' }}>{progress.toFixed(0)}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div className="progress-bar-fill" style={{ width: `${progress}%`, background: wallets.length > 0 ? getWalletColor(wallets[0]?.color) : '#2563eb' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;