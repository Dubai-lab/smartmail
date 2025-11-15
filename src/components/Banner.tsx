import { useState, useEffect } from 'react';
import { bannerService, type Banner } from '../services/banner';

export default function Banner() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState<{ [key: string]: string }>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchActiveBanners();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const newTimeLeft: { [key: string]: string } = {};

      banners.forEach((banner) => {
        const endDate = new Date(banner.endDate);
        const diff = endDate.getTime() - now.getTime();

        if (diff > 0) {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);

          newTimeLeft[banner.id] = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        } else {
          newTimeLeft[banner.id] = 'Expired';
        }
      });

      setTimeLeft(newTimeLeft);
    }, 1000);

    return () => clearInterval(interval);
  }, [banners]);

  // Auto-slide functionality
  useEffect(() => {
    if (banners.length <= 1) return;

    const autoSlideInterval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(autoSlideInterval);
  }, [banners.length]);

  const fetchActiveBanners = async () => {
    try {
      const data = await bannerService.getActive();
      setBanners(data);
    } catch (error) {
      console.error('Failed to fetch active banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + banners.length) % banners.length);
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  if (loading || banners.length === 0) {
    return null; // Don't show anything if loading or no active banners
  }

  if (banners.length === 1) {
    // Single banner - no carousel needed
    const banner = banners[0];
    return (
      <div className="banner-container">
        <div className="banner-item" style={{ backgroundImage: banner.imageUrl ? `url(${banner.imageUrl})` : undefined }}>
          <div className="banner-overlay">
            <div className="banner-content">
              <h2 className="banner-title" style={{
                color: banner.titleColor || '#ffffff',
                fontFamily: banner.titleFont || 'Inter',
                fontSize: banner.titleFontSize || '2.5rem'
              }}>{banner.title}</h2>
              {banner.description && (
                <p className="banner-description" style={{
                  color: banner.descColor || '#ffffff',
                  fontFamily: banner.descFont || 'Inter',
                  fontSize: banner.descFontSize || '1.2rem'
                }}>{banner.description}</p>
              )}
              {banner.buttonText && (
                <a
                  href={banner.buttonLink || '#'}
                  className="banner-button"
                  style={{
                    backgroundColor: banner.buttonColor || '#007bff',
                    color: banner.buttonTextColor || '#ffffff',
                    fontFamily: banner.buttonFont || 'Inter',
                    fontSize: banner.buttonFontSize || '1rem',
                    borderRadius: banner.buttonBorderRadius || '0.5rem',
                    padding: banner.buttonPadding || '0.75rem 1.5rem',
                    textDecoration: 'none',
                    display: 'inline-block',
                    marginTop: '1rem'
                  }}
                >
                  {banner.buttonText}
                </a>
              )}
              <div className="banner-countdown">
                <span className="countdown-label">Ends in:</span>
                <span className="countdown-timer" style={{ color: banner.countdownColor || '#ffffff' }}>{timeLeft[banner.id] || 'Loading...'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Multiple banners - carousel
  const currentBanner = banners[currentIndex];

  return (
    <div className="banner-container">
      <div className="banner-carousel">
        <div className="banner-item" style={{ backgroundImage: currentBanner.imageUrl ? `url(${currentBanner.imageUrl})` : undefined }}>
          <div className="banner-overlay">
            <div className="banner-content">
              <h2 className="banner-title" style={{
                color: currentBanner.titleColor || '#ffffff',
                fontFamily: currentBanner.titleFont || 'Inter',
                fontSize: currentBanner.titleFontSize || '2.5rem'
              }}>{currentBanner.title}</h2>
              {currentBanner.description && (
                <p className="banner-description" style={{
                  color: currentBanner.descColor || '#ffffff',
                  fontFamily: currentBanner.descFont || 'Inter',
                  fontSize: currentBanner.descFontSize || '1.2rem'
                }}>{currentBanner.description}</p>
              )}
              {currentBanner.buttonText && (
                <a
                  href={currentBanner.buttonLink || '#'}
                  className="banner-button"
                  style={{
                    backgroundColor: currentBanner.buttonColor || '#007bff',
                    color: currentBanner.buttonTextColor || '#ffffff',
                    fontFamily: currentBanner.buttonFont || 'Inter',
                    fontSize: currentBanner.buttonFontSize || '1rem',
                    borderRadius: currentBanner.buttonBorderRadius || '0.5rem',
                    padding: currentBanner.buttonPadding || '0.75rem 1.5rem',
                    textDecoration: 'none',
                    display: 'inline-block',
                    marginTop: '1rem'
                  }}
                >
                  {currentBanner.buttonText}
                </a>
              )}
              <div className="banner-countdown">
                <span className="countdown-label">Ends in:</span>
                <span className="countdown-timer" style={{ color: currentBanner.countdownColor || '#ffffff' }}>{timeLeft[currentBanner.id] || 'Loading...'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation buttons */}
        <button className="banner-nav banner-nav-prev" onClick={goToPrevious} title="Previous banner">
          &#10094;
        </button>
        <button className="banner-nav banner-nav-next" onClick={goToNext} title="Next banner">
          &#10095;
        </button>

        {/* Dot indicators */}
        <div className="banner-dots">
          {banners.map((_, index) => (
            <button
              key={index}
              className={`banner-dot ${index === currentIndex ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
              title={`Go to banner ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
