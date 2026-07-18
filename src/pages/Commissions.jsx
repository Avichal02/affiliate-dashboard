import { useEffect, useMemo, useState } from 'react';
import client from '../api/client';

const STATUSES = ['all', 'pending', 'approved', 'paid', 'rejected'];
const STATUS_LABELS = {
  all: 'All',
  pending: 'Pending',
  approved: 'Approved',
  paid: 'Paid',
  rejected: 'Rejected'
};

const STATUS_CLASS = {
  pending: 'badge pending',
  approved: 'badge approved',
  paid: 'badge paid',
  rejected: 'badge rejected'
};

function formatCurrency(amount) {
  return `₹${(amount / 100).toFixed(2)}`;
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}

function Commissions() {
  const [status, setStatus] = useState('pending');
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadCommissions = async (nextStatus = status) => {
    setLoading(true);
    setError('');

    try {
      const query = nextStatus === 'all' ? '' : `?status=${nextStatus}`;
      const response = await client.get(`/admin/commissions${query}`);
      setCommissions(response.data?.commissions || []);
    } catch (err) {
      setError('Failed to load commissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommissions(status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleStatusChange = async (nextStatus) => {
    setStatus(nextStatus);
  };

  const updateCommission = async (commissionId, nextStatus) => {
    setUpdatingId(commissionId);

    try {
      await client.patch(`/admin/commissions/${commissionId}`, { status: nextStatus });
      await loadCommissions(status);
    } catch (err) {
      setError('Failed to update commission');
    } finally {
      setUpdatingId(null);
    }
  };

  const emptyMessage = useMemo(() => {
    return `No ${status === 'all' ? '' : status} commissions yet`.trim();
  }, [status]);

  return (
    <div className="page">
      <h1>Commissions</h1>

      <div className="filter-row">
        {STATUSES.map((value) => (
          <button
            key={value}
            type="button"
            className={`filter-chip ${status === value ? 'active' : ''}`}
            onClick={() => handleStatusChange(value)}
          >
            {STATUS_LABELS[value]}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading commissions...</p>
      ) : error ? (
        <p className="empty-state">{error}</p>
      ) : commissions.length === 0 ? (
        <p className="empty-state">{emptyMessage}</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Affiliate</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {commissions.map((commission) => (
                <tr key={commission._id}>
                  <td>
                    <div>{commission.affiliateId?.name || '—'}</div>
                    <div className="subtle">{commission.affiliateId?.email || '—'}</div>
                  </td>
                  <td>{formatCurrency(commission.amount)}</td>
                  <td>
                    <span className={STATUS_CLASS[commission.status] || 'badge'}>{commission.status}</span>
                  </td>
                  <td>{formatDate(commission.createdAt)}</td>
                  <td>
                    {commission.status === 'pending' ? (
                      <div className="action-group">
                        <button
                          type="button"
                          className="action-btn success"
                          onClick={() => updateCommission(commission._id, 'approved')}
                          disabled={updatingId === commission._id}
                        >
                          {updatingId === commission._id ? 'Working...' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          className="action-btn danger"
                          onClick={() => updateCommission(commission._id, 'rejected')}
                          disabled={updatingId === commission._id}
                        >
                          {updatingId === commission._id ? 'Working...' : 'Reject'}
                        </button>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Commissions;
