import { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const Wallets = () => {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [transferData, setTransferData] = useState({ from: '', to: '', amount: '' });
  const [transferSuccess, setTransferSuccess] = useState(false);

  const fetchWallets = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/wallets');
      setWallets(res.data);
      if (res.data.length >= 2) {
        setTransferData(prev => ({ ...prev, from: res.data[0].id, to: res.data[1].id }));
      }
      setLoading(false);
    } catch (err) {
      console.error("Gagal ambil data", err);
      setLoading(false);
    }
  };

  useEffect(() => { fetchWallets(); }, []);

  const totalWealth = wallets.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);

  const handleAddWallet = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Add New Account',
      html: '<input id="swal-input1" class="swal2-input" placeholder="Account name"><input id="swal-input2" class="swal2-input" type="number" placeholder="Initial balance ($)">',
      focusConfirm: false, showCancelButton: true, confirmButtonColor: 'var(--accent)',
      preConfirm: () => [document.getElementById('swal-input1').value, document.getElementById('swal-input2').value]
    });
    if (formValues && formValues[0] && formValues[1]) {
      const colors = ['bg-blue-600', 'bg-indigo-900', 'bg-emerald-600', 'bg-rose-600', 'bg-amber-500'];
      try {
        await axios.post('http://localhost:5000/api/wallets', {
          name: formValues[0], balance: parseFloat(formValues[1]),
          color: colors[Math.floor(Math.random() * colors.length)]
        });
        fetchWallets();
      } catch (err) { Swal.fire('Error', 'Failed to save', 'error'); }
    }
  };

  const handleDeleteWallet = async (id, name) => {
    const result = await Swal.fire({ title: `Remove ${name}?`, text: 'This cannot be undone.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#ef4444' });
    if (result.isConfirmed) {
      try { await axios.delete(`http://localhost:5000/api/wallets/${id}`); fetchWallets(); }
      catch (err) { Swal.fire('Error', 'Failed', 'error'); }
    }
  };

  const handleEditWallet = async (wallet) => {
    const { value: formValues } = await Swal.fire({
      title: 'Edit Account',
      html: `<input id="swal-edit1" class="swal2-input" value="${wallet.name}"><input id="swal-edit2" class="swal2-input" type="number" value="${wallet.balance}">`,
      showCancelButton: true, confirmButtonColor: 'var(--accent)',
      preConfirm: () => [document.getElementById('swal-edit1').value, document.getElementById('swal-edit2').value]
    });
    if (formValues) {
      try { await axios.put(`http://localhost:5000/api/wallets/${wallet.id}`, { name: formValues[0], balance: parseFloat(formValues[1]) }); fetchWallets(); }
      catch (err) { Swal.fire('Error', 'Failed', 'error'); }
    }
  };

  const handleTransfer = async () => {
    if (transferData.from === transferData.to) return Swal.fire('Error', 'Select different accounts', 'error');
    if (!transferData.amount || parseFloat(transferData.amount) <= 0) return Swal.fire('Error', 'Enter a valid amount', 'error');
    try {
      await axios.post('http://localhost:5000/api/wallets/transfer', {
        fromId: transferData.from, toId: transferData.to, amount: parseFloat(transferData.amount)
      });
      setTransferSuccess(true);
      setTimeout(() => setTransferSuccess(false), 2000);
      setTransferData(prev => ({ ...prev, amount: '' }));
      fetchWallets();
    } catch (err) { Swal.fire('Error', 'Transfer failed', 'error'); }
  };

  const doughnutData = {
    labels: wallets.map(w => w.name),
    datasets: [{
      data: wallets.map(w => parseFloat(w.balance)),
      backgroundColor: ['var(--accent)', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      borderWidth: 0,
      hoverOffset: 8
    }]
  };

  const accentColors = ['var(--accent)', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: '500' }}>Loading accounts...</p>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        .wal-root * { font-family: 'DM Sans', sans-serif; }
        .wal-mono { font-family: 'DM Mono', monospace; }

        .wallet-card {
          border-radius: 24px;
          padding: 28px;
          color: white;
          position: relative;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          cursor: default;
        }
        .wallet-card:hover { transform: translateY(-3px); box-shadow: 0 16px 48px rgba(0,0,0,0.background: 'var(--accent)15'); }
        .wallet-card:hover .wcard-actions { opacity: 1; }
        .wcard-actions { opacity: 0; transition: opacity 0.2s; display: flex; gap: 8px; }

        .wcard-btn {
          padding: 5px 12px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          letter-spacing: 0.04em;
          font-family: 'DM Sans', sans-serif;
        }

        .panel {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 24px;
          padding: 32px;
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
          padding: 13px 16px;
          border-radius: 12px;
          border: 1.5px solid var(--border-color);
          background: var(--input-bg);
          color: var(--text-main);
          font-size: 14px;
          font-weight: 500;
          outline: none;
          transition: border-color 0.2s;
          font-family: 'DM Sans', sans-serif;
          box-sizing: border-box;
        }
        .field-input:focus { border-color: var(--accent); }

        .transfer-btn {
          width: 100%;
          padding: background: 'var(--accent)15'px;
          background: var(--accent);
          color: white;
          font-size: 14px;
          font-weight: 600;
          border-radius: 14px;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'DM Sans', sans-serif;
          letter-spacing: 0.02em;
        }
        .transfer-btn:hover { background: var(--accent-hover); transform: translateY(-1px); }
        .transfer-btn:active { transform: scale(0.98); }
        .transfer-btn.success { background: #059669; }

        .section-title {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 20px;
        }

        .alloc-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 0;
          border-bottom: 1px solid var(--border-color);
        }
        .alloc-row:last-child { border-bottom: none; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.35s ease forwards; }

        .net-worth-box {
          background: #0f172a;
          border-radius: 20px;
          padding: 28px;
          color: white;
          text-align: center;
          margin-top: 20px;
          position: relative;
          overflow: hidden;
        }
        [data-theme='dark'] .net-worth-box {
          background: #1e293b;
          border: 1px solid #334background: 'var(--accent)15'5;
        }
        .net-worth-box::before {
          content: '';
          position: absolute;
          left: 50%;
          bottom: -40px;
          transform: translateX(-50%);
          width: 160px;
          height: 80px;
          background: rgba(37,99,235,0.3);
          border-radius: 50%;
          filter: blur(40px);
        }
      `}</style>

      <div className="wal-root" style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: '600', color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Accounts
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Manage your wallets and balances.</p>
          </div>
          <button
            onClick={handleAddWallet}
            style={{
              padding: '11px 22px', background: 'var(--accent)', color: 'white',
              borderRadius: '12px', border: 'none', cursor: 'pointer',
              fontSize: '13px', fontWeight: '600', fontFamily: 'DM Sans, sans-serif',
              transition: 'all 0.2s', letterSpacing: '0.02em'
            }}
            onMouseOver={e => e.currentTarget.style.background = 'var(--accent-hover)'}
            onMouseOut={e => e.currentTarget.style.background = 'var(--accent)'}
          >
            + Add Account
          </button>
        </div>

        {/* WALLET CARDS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginBottom: '36px' }}>
          {wallets.map((w, i) => (
            <div key={w.id} className="wallet-card fade-up" style={{
              background: `linear-gradient(135deg, ${accentColors[i % accentColors.length]}, ${accentColors[(i + 2) % accentColors.length]}cc)`,
              animationDelay: `${i * 0.08}s`
            }}>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                  <p style={{ fontSize: '11px', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>
                    {w.name}
                  </p>
                  <div className="wcard-actions">
                    <button className="wcard-btn" onClick={() => handleEditWallet(w)}
                      style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                      Edit
                    </button>
                    <button className="wcard-btn" onClick={() => handleDeleteWallet(w.id, w.name)}
                      style={{ background: 'rgba(239,68,68,0.4)', color: 'white' }}>
                      Remove
                    </button>
                  </div>
                </div>
                <h2 className="wal-mono" style={{ fontSize: '36px', fontWeight: '500', letterSpacing: '-0.02em', marginBottom: '24px' }}>
                  ${parseFloat(w.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </h2>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="wal-mono" style={{ fontSize: '12px', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)' }}>
                    •••• {1000 + w.id}
                  </span>
                  <div style={{ width: '36px', height: '22px', background: 'rgba(255,255,255,0.2)', borderRadius: '6px' }}></div>
                </div>
              </div>
              <div style={{
                position: 'absolute', right: '-30px', top: '-30px',
                width: '120px', height: '120px',
                background: 'rgba(255,255,255,0.08)', borderRadius: '50%', filter: 'blur(20px)'
              }}></div>
            </div>
          ))}
        </div>

        {/* BOTTOM GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>

          {/* TRANSFER PANEL */}
          <div className="panel">
            <p className="section-title">Internal Transfer</p>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '28px', marginTop: '-12px' }}>
              Move funds between your accounts instantly.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 40px 1fr', gap: '12px', alignItems: 'end', marginBottom: '20px' }}>
              <div>
                <label className="field-label">From</label>
                <select className="field-input" value={transferData.from}
                  onChange={(e) => setTransferData({ ...transferData, from: e.target.value })}>
                  {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: '2px' }}>
                <span style={{ fontSize: '18px', color: 'var(--accent)' }}>→</span>
              </div>
              <div>
                <label className="field-label">To</label>
                <select className="field-input" value={transferData.to}
                  onChange={(e) => setTransferData({ ...transferData, to: e.target.value })}>
                  {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label className="field-label">Amount (USD)</label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                  fontSize: '14px', fontWeight: '500', color: 'var(--text-muted)'
                }}>$</span>
                <input className="field-input" style={{ paddingLeft: '28px' }}
                  type="number" placeholder="0.00"
                  value={transferData.amount}
                  onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
                />
              </div>
            </div>

            <button className={`transfer-btn ${transferSuccess ? 'success' : ''}`} onClick={handleTransfer}>
              {transferSuccess ? '✓ Transfer Complete' : 'Confirm Transfer'}
            </button>
          </div>

          {/* ALLOCATION PANEL */}
          <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
            <p className="section-title">Allocation</p>

            {/* Donut */}
            <div style={{ width: '140px', height: '140px', margin: '0 auto 24px' }}>
              <Doughnut data={doughnutData} options={{
                cutout: '72%',
                plugins: { legend: { display: false }, tooltip: { callbacks: {
                  label: (ctx) => ` $${ctx.raw.toLocaleString()}`
                }}}
              }} />
            </div>

            {/* Allocation rows */}
            <div>
              {wallets.map((w, i) => {
                const perc = totalWealth > 0 ? ((parseFloat(w.balance) / totalWealth) * 100).toFixed(1) : 0;
                return (
                  <div key={w.id} className="alloc-row">
                    <div style={{
                      width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0,
                      background: accentColors[i % accentColors.length]
                    }}></div>
                    <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-main)', flex: 1 }}>{w.name}</span>
                    <span className="wal-mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{perc}%</span>
                    <span className="wal-mono" style={{ fontSize: '12px', color: 'var(--text-main)', fontWeight: '500' }}>
                      ${parseFloat(w.balance).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Net worth */}
            <div className="net-worth-box">
              <p style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: '8px', position: 'relative', zIndex: 1 }}>
                Net Worth
              </p>
              <h2 className="wal-mono" style={{ fontSize: '32px', fontWeight: '500', color: 'white', letterSpacing: '-0.02em', position: 'relative', zIndex: 1 }}>
                ${totalWealth.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </h2>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Wallets;