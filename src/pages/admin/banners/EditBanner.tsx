import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { bannerService, type Banner, type UpdateBannerData } from '../../../services/banner';

export default function EditBanner() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<UpdateBannerData>({
    title: '',
    description: '',
    imageUrl: '',
    titleColor: '#ffffff',
    descColor: '#ffffff',
    titleFont: 'Inter',
    descFont: 'Inter',
    titleFontSize: '2.5rem',
    descFontSize: '1.2rem',
    countdownColor: '#ffffff',
    startDate: '',
    endDate: '',
    isActive: true,
    // Button fields
    buttonText: '',
    buttonLink: '',
    buttonColor: '#007bff',
    buttonTextColor: '#ffffff',
    buttonFont: 'Inter',
    buttonFontSize: '1rem',
    buttonBorderRadius: '0.5rem',
    buttonPadding: '0.75rem 1.5rem',
  });

  useEffect(() => {
    if (id) {
      fetchBanner();
    }
  }, [id]);

  const fetchBanner = async () => {
    try {
      setFetchLoading(true);
      const banner: Banner = await bannerService.getById(id!);
      const startDate = banner.startDate ? new Date(banner.startDate).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16);
      const endDate = banner.endDate ? new Date(banner.endDate).toISOString().slice(0, 16) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
      setFormData({
        title: banner.title,
        description: banner.description || '',
        imageUrl: banner.imageUrl || '',
        titleColor: banner.titleColor || '#ffffff',
        descColor: banner.descColor || '#ffffff',
        titleFont: banner.titleFont || 'Inter',
        descFont: banner.descFont || 'Inter',
        titleFontSize: banner.titleFontSize || '2.5rem',
        descFontSize: banner.descFontSize || '1.2rem',
        countdownColor: banner.countdownColor || '#ffffff',
        startDate,
        endDate,
        isActive: banner.isActive,
        // Button fields
        buttonText: banner.buttonText || '',
        buttonLink: banner.buttonLink || '',
        buttonColor: banner.buttonColor || '#007bff',
        buttonTextColor: banner.buttonTextColor || '#ffffff',
        buttonFont: banner.buttonFont || 'Inter',
        buttonFontSize: banner.buttonFontSize || '1rem',
        buttonBorderRadius: banner.buttonBorderRadius || '0.5rem',
        buttonPadding: banner.buttonPadding || '0.75rem 1.5rem',
      });
    } catch (err) {
      setError('Failed to load banner');
      console.error('Error fetching banner:', err);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await bannerService.update(id!, formData);
      navigate('/admin/banners');
    } catch (err) {
      setError('Failed to update banner');
      console.error('Error updating banner:', err);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return <div className="loading">Loading banner...</div>;
  }

  if (error && fetchLoading) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="admin-content">
      <div className="admin-header">
        <h1>Edit Banner</h1>
        <button
          onClick={() => navigate('/admin/banners')}
          className="btn-secondary"
        >
          Back to Banners
        </button>
      </div>

      <form onSubmit={handleSubmit} className="admin-form">
        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="imageUrl">Image URL</label>
          <input
            type="url"
            id="imageUrl"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="titleColor">Title Color</label>
            <input
              type="color"
              id="titleColor"
              name="titleColor"
              value={formData.titleColor}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="descColor">Description Color</label>
            <input
              type="color"
              id="descColor"
              name="descColor"
              value={formData.descColor}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="titleFont">Title Font</label>
            <select
              id="titleFont"
              name="titleFont"
              value={formData.titleFont}
              onChange={handleChange}
            >
              <option value="Inter">Inter</option>
              <option value="Arial">Arial</option>
              <option value="Helvetica">Helvetica</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
              <option value="Courier New">Courier New</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="descFont">Description Font</label>
            <select
              id="descFont"
              name="descFont"
              value={formData.descFont}
              onChange={handleChange}
            >
              <option value="Inter">Inter</option>
              <option value="Arial">Arial</option>
              <option value="Helvetica">Helvetica</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
              <option value="Courier New">Courier New</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="titleFontSize">Title Font Size</label>
            <select
              id="titleFontSize"
              name="titleFontSize"
              value={formData.titleFontSize}
              onChange={handleChange}
            >
              <option value="1rem">Small (1rem)</option>
              <option value="1.2rem">Medium (1.2rem)</option>
              <option value="1.5rem">Large (1.5rem)</option>
              <option value="2rem">Extra Large (2rem)</option>
              <option value="2.5rem">Huge (2.5rem)</option>
              <option value="3rem">Giant (3rem)</option>
              <option value="3.5rem">Massive (3.5rem)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="descFontSize">Description Font Size</label>
            <select
              id="descFontSize"
              name="descFontSize"
              value={formData.descFontSize}
              onChange={handleChange}
            >
              <option value="0.8rem">Small (0.8rem)</option>
              <option value="1rem">Medium (1rem)</option>
              <option value="1.2rem">Large (1.2rem)</option>
              <option value="1.5rem">Extra Large (1.5rem)</option>
              <option value="1.8rem">Huge (1.8rem)</option>
              <option value="2rem">Giant (2rem)</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="countdownColor">Countdown Color</label>
          <input
            type="color"
            id="countdownColor"
            name="countdownColor"
            value={formData.countdownColor}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startDate">Start Date *</label>
            <input
              type="datetime-local"
              id="startDate"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endDate">End Date *</label>
            <input
              type="datetime-local"
              id="endDate"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
            />
            Active
          </label>
        </div>

        {/* Button Fields */}
        <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Button Settings</h3>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="buttonText">Button Text</label>
            <input
              type="text"
              id="buttonText"
              name="buttonText"
              value={formData.buttonText}
              onChange={handleChange}
              placeholder="e.g., Get Started"
            />
          </div>

          <div className="form-group">
            <label htmlFor="buttonLink">Button Link</label>
            <input
              type="url"
              id="buttonLink"
              name="buttonLink"
              value={formData.buttonLink}
              onChange={handleChange}
              placeholder="https://example.com"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="buttonColor">Button Color</label>
            <input
              type="color"
              id="buttonColor"
              name="buttonColor"
              value={formData.buttonColor}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="buttonTextColor">Button Text Color</label>
            <input
              type="color"
              id="buttonTextColor"
              name="buttonTextColor"
              value={formData.buttonTextColor}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="buttonFont">Button Font</label>
            <select
              id="buttonFont"
              name="buttonFont"
              value={formData.buttonFont}
              onChange={handleChange}
            >
              <option value="Inter">Inter</option>
              <option value="Arial">Arial</option>
              <option value="Helvetica">Helvetica</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
              <option value="Courier New">Courier New</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="buttonFontSize">Button Font Size</label>
            <select
              id="buttonFontSize"
              name="buttonFontSize"
              value={formData.buttonFontSize}
              onChange={handleChange}
            >
              <option value="0.8rem">Small (0.8rem)</option>
              <option value="1rem">Medium (1rem)</option>
              <option value="1.2rem">Large (1.2rem)</option>
              <option value="1.5rem">Extra Large (1.5rem)</option>
              <option value="1.8rem">Huge (1.8rem)</option>
              <option value="2rem">Giant (2rem)</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="buttonBorderRadius">Button Border Radius</label>
            <select
              id="buttonBorderRadius"
              name="buttonBorderRadius"
              value={formData.buttonBorderRadius}
              onChange={handleChange}
            >
              <option value="0rem">Square (0rem)</option>
              <option value="0.25rem">Slight (0.25rem)</option>
              <option value="0.5rem">Rounded (0.5rem)</option>
              <option value="0.75rem">More Rounded (0.75rem)</option>
              <option value="1rem">Very Rounded (1rem)</option>
              <option value="1.25rem">Pill (1.25rem)</option>
              <option value="1.5rem">Full Pill (1.5rem)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="buttonPadding">Button Padding</label>
            <select
              id="buttonPadding"
              name="buttonPadding"
              value={formData.buttonPadding}
              onChange={handleChange}
            >
              <option value="0.5rem 1rem">Small (0.5rem 1rem)</option>
              <option value="0.75rem 1.5rem">Medium (0.75rem 1.5rem)</option>
              <option value="1rem 2rem">Large (1rem 2rem)</option>
              <option value="0.5rem">Square Small (0.5rem)</option>
              <option value="1rem">Square Medium (1rem)</option>
              <option value="1.5rem">Square Large (1.5rem)</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Banner'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/banners')}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
