import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bannerService, type Banner } from '../../../services/banner';

export default function BannerList() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const data = await bannerService.getAll();
      setBanners(data);
    } catch (err) {
      setError('Failed to load banners');
      console.error('Error fetching banners:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;

    try {
      await bannerService.delete(id);
      setBanners(banners.filter(banner => banner.id !== id));
    } catch (err) {
      setError('Failed to delete banner');
      console.error('Error deleting banner:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return <div className="loading">Loading banners...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="admin-content">
      <div className="admin-header">
        <h1>Manage Banners</h1>
        <Link to="/admin/banners/create" className="btn-primary">
          Create New Banner
        </Link>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {banners.length === 0 ? (
              <tr>
                <td colSpan={6} className="no-data">
                  No banners found. <Link to="/admin/banners/create">Create your first banner</Link>
                </td>
              </tr>
            ) : (
              banners.map((banner) => (
                <tr key={banner.id}>
                  <td>{banner.title}</td>
                  <td>{banner.description || '-'}</td>
                  <td>{formatDate(banner.startDate)}</td>
                  <td>{formatDate(banner.endDate)}</td>
                  <td>
                    <span className={`status ${banner.isActive ? 'active' : 'inactive'}`}>
                      {banner.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/admin/banners/${banner.id}/edit`} className="btn-secondary">
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(banner.id)}
                        className="btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
