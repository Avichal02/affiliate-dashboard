import { useEffect, useState } from 'react';
import client from '../api/client';

function Affiliates() {
  const [affiliates, setAffiliates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAffiliates() {
      setLoading(true);
      setError('');

      try {
        const response = await client.get('/admin/affiliates');
        if (active) {
          setAffiliates(response.data?.affiliates || []);
        }
      } catch (err) {
        if (active) {
          setError('Failed to load affiliates');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAffiliates();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <h1>Affiliates</h1>

      {loading ? (
        <p>Loading affiliates...</p>
      ) : error ? (
        <p className="empty-state">{error}</p>
      ) : affiliates.length === 0 ? (
        <p className="empty-state">No affiliates yet</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Referral Code</th>
                <th>Payout Method</th>
              </tr>
            </thead>
            <tbody>
              {affiliates.map((affiliate) => (
                <tr key={affiliate._id}>
                  <td>{affiliate.name}</td>
                  <td>{affiliate.email}</td>
                  <td>{affiliate.referralCode || '—'}</td>
                  <td>{affiliate.payoutDetails?.method || 'not set'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Affiliates;
