import { useEffect, useMemo, useState } from 'react';
import client from '../api/client';

function formatCurrency(amount) {
  return `₹${(amount / 100).toFixed(2)}`;
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}

function Payouts() {
  const [affiliates, setAffiliates] = useState([]);
  const [selectedAffiliateId, setSelectedAffiliateId] = useState('');
  const [approvedCommissions, setApprovedCommissions] = useState([]);
  const [selectedCommissionIds, setSelectedCommissionIds] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loadingAffiliates, setLoadingAffiliates] = useState(true);
  const [loadingCommissions, setLoadingCommissions] = useState(false);
  const [loadingPayouts, setLoadingPayouts] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  const loadAffiliates = async () => {
    setLoadingAffiliates(true);
    try {
      const response = await client.get('/admin/affiliates');
      setAffiliates(response.data?.affiliates || []);
    } catch (err) {
      setError('Failed to load affiliates');
    } finally {
      setLoadingAffiliates(false);
    }
  };

  const loadPayouts = async () => {
    setLoadingPayouts(true);
    try {
      const response = await client.get('/admin/payouts');
      setPayouts(response.data?.payouts || []);
    } catch (err) {
      setError('Failed to load payouts');
    } finally {
      setLoadingPayouts(false);
    }
  };

  useEffect(() => {
    loadAffiliates();
    loadPayouts();
  }, []);

  const handleAffiliateChange = async (affiliateId) => {
    setSelectedAffiliateId(affiliateId);
    setSelectedCommissionIds([]);

    if (!affiliateId) {
      setApprovedCommissions([]);
      return;
    }

    setLoadingCommissions(true);
    try {
      const response = await client.get('/admin/commissions?status=approved');
      const commissions = (response.data?.commissions || []).filter(
        (commission) => commission.affiliateId?._id === affiliateId || commission.affiliateId === affiliateId
      );
      setApprovedCommissions(commissions);
    } catch (err) {
      setError('Failed to load approved commissions');
    } finally {
      setLoadingCommissions(false);
    }
  };

  const toggleCommission = (commissionId) => {
    setSelectedCommissionIds((current) =>
      current.includes(commissionId) ? current.filter((id) => id !== commissionId) : [...current, commissionId]
    );
  };

  const totalSelected = useMemo(() => {
    return approvedCommissions
      .filter((commission) => selectedCommissionIds.includes(commission._id))
      .reduce((sum, commission) => sum + commission.amount, 0);
  }, [approvedCommissions, selectedCommissionIds]);

  const handleCreatePayout = async () => {
    if (!selectedAffiliateId || selectedCommissionIds.length === 0) return;

    setCreating(true);
    setError('');

    try {
      await client.post('/admin/payouts', {
        affiliateId: selectedAffiliateId,
        commissionIds: selectedCommissionIds
      });
      setSelectedCommissionIds([]);
      setSelectedAffiliateId('');
      setApprovedCommissions([]);
      await loadPayouts();
    } catch (err) {
      setError('Failed to create payout');
    } finally {
      setCreating(false);
    }
  };

  const handleMarkPaid = async (payoutId) => {
    setUpdatingId(payoutId);
    setError('');

    try {
      await client.patch(`/admin/payouts/${payoutId}/paid`);
      await loadPayouts();
    } catch (err) {
      setError('Failed to mark payout as paid');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDownloadCsv = async (payoutId) => {
    try {
      const response = await client.get(`/admin/payouts/${payoutId}/export.csv`, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payout-${payoutId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to download CSV');
    }
  };

  return (
    <div className="page">
      <h1>Payouts</h1>

      <section className="panel">
        <h2>Create payout</h2>

        <label className="field-label" htmlFor="affiliate-select">
          Affiliate
        </label>
        <select
          id="affiliate-select"
          value={selectedAffiliateId}
          onChange={(event) => handleAffiliateChange(event.target.value)}
          disabled={loadingAffiliates}
        >
          <option value="">Select an affiliate</option>
          {affiliates.map((affiliate) => (
            <option key={affiliate._id} value={affiliate._id}>
              {affiliate.name} ({affiliate.email})
            </option>
          ))}
        </select>

        {loadingCommissions ? (
          <p>Loading approved commissions...</p>
        ) : approvedCommissions.length > 0 ? (
          <div className="checklist">
            {approvedCommissions.map((commission) => (
              <label key={commission._id} className="check-item">
                <input
                  type="checkbox"
                  checked={selectedCommissionIds.includes(commission._id)}
                  onChange={() => toggleCommission(commission._id)}
                />
                <span>
                  {commission.affiliateId?.name || 'Affiliate'} — {formatCurrency(commission.amount)}
                </span>
              </label>
            ))}
            <p className="summary">Selected total: {formatCurrency(totalSelected)}</p>
          </div>
        ) : selectedAffiliateId ? (
          <p className="empty-state">No approved commissions for this affiliate</p>
        ) : null}

        <button
          type="button"
          className="action-btn success"
          onClick={handleCreatePayout}
          disabled={creating || !selectedAffiliateId || selectedCommissionIds.length === 0}
        >
          {creating ? 'Creating...' : 'Create Payout'}
        </button>
      </section>

      <section className="panel">
        <h2>Existing payouts</h2>

        {loadingPayouts ? (
          <p>Loading payouts...</p>
        ) : payouts.length === 0 ? (
          <p className="empty-state">No payouts yet</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Affiliate</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((payout) => (
                  <tr key={payout._id}>
                    <td>
                      <div>{payout.affiliateId?.name || '—'}</div>
                      <div className="subtle">{payout.affiliateId?.email || '—'}</div>
                    </td>
                    <td>{formatCurrency(payout.totalAmount)}</td>
                    <td>
                      <span className={`badge ${payout.status === 'paid' ? 'paid' : 'pending'}`}>
                        {payout.status}
                      </span>
                    </td>
                    <td>{formatDate(payout.createdAt)}</td>
                    <td>
                      {payout.status === 'created' ? (
                        <button
                          type="button"
                          className="action-btn success"
                          onClick={() => handleMarkPaid(payout._id)}
                          disabled={updatingId === payout._id}
                        >
                          {updatingId === payout._id ? 'Working...' : 'Mark Paid'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="action-btn"
                          onClick={() => handleDownloadCsv(payout._id)}
                        >
                          Download CSV
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {error ? <p className="empty-state" style={{ marginTop: '1rem' }}>{error}</p> : null}
    </div>
  );
}

export default Payouts;
