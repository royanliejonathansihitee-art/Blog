import { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const resGoals = await axios.get('http://localhost:5000/api/goals');
      const resWallets = await axios.get('http://localhost:5000/api/wallets');
      setGoals(Array.isArray(resGoals.data) ? resGoals.data : [resGoals.data]);
      setWallets(resWallets.data);
      setLoading(false);
    } catch (err) {
      console.error("Gagal ambil data:", err);
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateGoal = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'New Savings Goal',
      html:
        '<input id="goal-name" class="swal2-input" placeholder="What are you saving for?">' +
        '<input id="goal-target" class="swal2-input" type="number" placeholder="Target amount ($)">',
      showCancelButton: true, 
      confirmButtonText: 'Create',
      confirmButtonColor: 'var(--accent)',
      preConfirm: () => [
        document.getElementById('goal-name').value, 
        document.getElementById('goal-target').value
      ]
    });

    if (formValues && formValues[0] && formValues[1]) {
      try {
        await axios.post('http://localhost:5000/api/goals', { 
          name: formValues[0], 
          target_amount: parseFloat(formValues[1]) 
        });
        fetchData();
      } catch (err) { 
        Swal.fire('Error', 'Failed to create', 'error'); 
      }
    }
  };

  const handleUpdateTarget = async (id, currentName, currentTarget) => {
    const { value: newTarget } = await Swal.fire({
      title: `Update target`, 
      input: 'number', 
      inputValue: currentTarget,
      showCancelButton: true, 
      confirmButtonColor: 'var(--accent)',
    });

    if (newTarget) {
      try {
        await axios.put(`http://localhost:5000/api/goals/${id}`, { 
          name: currentName, 
          target_amount: parseFloat(newTarget) 
        });
        fetchData();
      } catch (err) { 
        Swal.fire('Error', 'Update failed', 'error'); 
      }
    }
  };

  const handleDeleteGoal = async (id) => {
    const result = await Swal.fire({
      title: 'Remove this goal?', 
      text: "This action cannot be undone.", 
      icon: 'warning',
      showCancelButton: true, 
      confirmButtonColor: '#ef4444',
    });

    if (result.isConfirmed) {
      try { 
        await axios.delete(`http://localhost:5000/api/goals/${id}`); 
        fetchData(); 
      } catch (err) { 
        Swal.fire('Error', 'Delete failed', 'error'); 
      }
    }
  };

  const handleAddSavings = async (goalItem) => {
    if (wallets.length === 0) return Swal.fire('Error', 'Add a wallet first!', 'error');

    const { value: formValues } = await Swal.fire({
      title: `Add to "${goalItem.name}"`,
      html:
        '<div style="text-align:left;font-size:11px;font-weight:600;color:#64748b;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:6px;">Amount (USD)</div>' +
        '<input id="save-amount" class="swal2-input" type="number" placeholder="0.00">' +
        '<div style="text-align:left;font-size:11px;font-weight:600;color:#64748b;letter-spacing:0.08em;text-transform:uppercase;margin-top:16px;margin-bottom:6px;">Source Account</div>' +
        '<select id="save-wallet" class="swal2-select" style="width:80%;padding:10px;border-radius:10px;border:1.5px solid #e2e8f0">' +
        wallets.map(w => `<option value="${w.id}">${w.name} · $${parseFloat(w.balance).toLocaleString()}</option>`).join('') +
        '</select>',
      showCancelButton: true, 
      confirmButtonText: 'Add Savings', 
      confirmButtonColor: 'var(--accent)',
      preConfirm: () => [
        document.getElementById('save-amount').value, 
        document.getElementById('save-wallet').value
      ]
    });

    if (formValues && formValues[0]) {
      try {
        await axios.post('http://localhost:5000/api/expenses', {
          title: `Saving for ${goalItem.name}`, 
          amount: parseFloat(formValues[0]),
          category: 'Savings', 
          walletId: formValues[1], 
          goalId: goalItem.id
        });
        
        fetchData();
        
        // PERBAIKAN DI SINI: Memisahkan timer dan background
        Swal.fire({ 
          icon: 'success', 
          title: 'Saved!', 
          timer: 1500, 
          showConfirmButton: false,
          background: 'var(--bg-card)',
          color: 'var(--text-main)'
        });
      } catch (err) { 
        Swal.fire('Error', 'Failed to save', 'error'); 
      }
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Loading goals...</p>
    </div>
  );

  const totalSaved = goals.reduce((sum, g) => sum + parseFloat(g.current_amount || 0), 0);
  const totalTarget = goals.reduce((sum, g) => sum + parseFloat(g.target_amount || 0), 0);
  const completedGoals = goals.filter(g => parseFloat(g.current_amount) >= parseFloat(g.target_amount)).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        .goals-root * { font-family: 'DM Sans', sans-serif; }
        .goals-mono { font-family: 'DM Mono', monospace; }

        .goal-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 24px;
          padding: 32px;
          transition: box-shadow 0.2s, transform 0.2s;
          position: relative;
        }
        .goal-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.06); transform: translateY(-2px); }
        .goal-card:hover .goal-remove { opacity: 1; }
        
        .goal-remove {
          opacity: 0;
          transition: opacity 0.2s;
          position: absolute;
          top: 28px;
          right: 28px;
          font-size: 11px;
          font-weight: 600;
          color: #ef4444;
          cursor: pointer;
          padding: 5px 12px;
          border-radius: 8px;
          border: 1px solid #fecaca;
          background: #fff5f5;
          letter-spacing: 0.05em;
        }
        [data-theme='dark'] .goal-remove {
          background: rgba(239,68,68,0.1);
          border-color: rgba(239,68,68,0.2);
          color: #f87171;
        }

        .progress-track {
          width: 100%;
          height: 8px;
          background: var(--border-color);
          border-radius: 99px;
          overflow: hidden;
          margin: 16px 0;
        }
        .progress-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 1s ease;
        }

        .goal-action-btn {
          flex: 1;
          padding: 13px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          letter-spacing: 0.02em;
        }

        .stat-box {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 20px;
          padding: 24px 28px;
        }

        .section-title {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 6px;
        }

        .completed-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 4px 12px;
          border-radius: 99px;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.35s ease forwards; }
      `}</style>

      <div className="goals-root" style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: '600', color: 'var(--text-main)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Savings Goals
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Track your financial milestones.</p>
          </div>
          <button
            onClick={handleCreateGoal}
            style={{
              padding: '11px 22px', background: 'var(--accent)', color: 'white',
              borderRadius: '12px', border: 'none', cursor: 'pointer',
              fontSize: '13px', fontWeight: '600', transition: 'all 0.2s'
            }}
          >
            + New Goal
          </button>
        </div>

        {/* SUMMARY STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
          <div className="stat-box">
            <p className="section-title">Total Saved</p>
            <h3 className="goals-mono" style={{ fontSize: '24px', fontWeight: '500', color: '#10b981', letterSpacing: '-0.02em' }}>
              ${totalSaved.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="stat-box">
            <p className="section-title">Total Target</p>
            <h3 className="goals-mono" style={{ fontSize: '24px', fontWeight: '500', color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              ${totalTarget.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="stat-box">
            <p className="section-title">Completed</p>
            <h3 className="goals-mono" style={{ fontSize: '24px', fontWeight: '500', color: 'var(--accent)', letterSpacing: '-0.02em' }}>
              {completedGoals} / {goals.length}
            </h3>
          </div>
        </div>

        {/* GOALS LIST */}
        {goals.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '80px 20px',
            background: 'var(--bg-card)', borderRadius: '24px',
            border: '2px dashed var(--border-color)'
          }}>
            <p style={{ fontSize: '32px', marginBottom: '12px' }}>🎯</p>
            <p style={{ fontSize: '15px', fontWeight: '500', color: 'var(--text-muted)' }}>No goals yet. Start saving!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {goals.map((g, i) => {
              const targetVal = parseFloat(g.target_amount) || 1;
              const currentVal = parseFloat(g.current_amount) || 0;
              const progress = (currentVal / targetVal) * 100;
              const isCompleted = progress >= 100;
              const remaining = Math.max(targetVal - currentVal, 0);

              return (
                <div key={g.id} className="goal-card fade-up" style={{ animationDelay: `${i * 0.08}s` }}>
                  <button className="goal-remove" onClick={() => handleDeleteGoal(g.id)}>Remove</button>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', paddingRight: '80px' }}>
                    <div>
                      <span className="completed-badge" style={{
                        background: isCompleted ? '#d1fae5' : 'var(--accent-light)',
                        color: isCompleted ? '#059669' : 'var(--accent)',
                        marginBottom: '10px'
                      }}>
                        {isCompleted ? '✓ Completed' : '● Active'}
                      </span>
                      <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-main)', letterSpacing: '-0.01em' }}>
                        {g.name}
                      </h2>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p className="section-title" style={{ marginBottom: '4px' }}>Target</p>
                      <p className="goals-mono" style={{ fontSize: '22px', fontWeight: '500', color: 'var(--text-main)' }}>
                        ${targetVal.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="progress-track">
                    <div className="progress-fill" style={{
                      width: `${Math.min(progress, 100)}%`,
                      background: isCompleted
                        ? 'linear-gradient(90deg, #10b981, #34d399)'
                        : 'var(--accent)'
                    }}></div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <div>
                      <p className="section-title">Saved</p>
                      <p className="goals-mono" style={{ fontSize: '18px', fontWeight: '500', color: '#10b981' }}>
                        ${currentVal.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="section-title">Remaining</p>
                      <p className="goals-mono" style={{ fontSize: '18px', fontWeight: '500', color: 'var(--text-main)' }}>
                        ${remaining.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="section-title">Progress</p>
                      <p className="goals-mono" style={{ fontSize: '18px', fontWeight: '500', color: 'var(--accent)' }}>
                        {Math.min(progress, 100).toFixed(0)}%
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      className="goal-action-btn"
                      onClick={() => handleUpdateTarget(g.id, g.name, g.target_amount)}
                      style={{ background: 'var(--input-bg)', color: 'var(--text-main)', border: '1.5px solid var(--border-color)' }}
                    >
                      Edit Target
                    </button>
                    <button
                      className="goal-action-btn"
                      onClick={() => handleAddSavings(g)}
                      style={{ background: 'var(--accent)', color: 'white' }}
                    >
                      Add Savings 💰
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default Goals;