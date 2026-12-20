'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from '../css/Modal.module.css';

export default function ProjectModal({ title, description, images = [], videos = [], clientLogo, className }) {
  const [hasConsent, setHasConsent] = useState(false);
  const [showConsentBanner, setShowConsentBanner] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const headingRef = useRef(null);

  useEffect(() => {
    // Focus the heading when the modal opens
    // preventScroll: focusing used to scroll the (still off-screen) panel into
    // view, which displaced the whole overlay for a frame.
    if (headingRef.current) {
      headingRef.current.focus({ preventScroll: true });
    }
  }, []); // Empty dependency array means this runs once on mount

  useEffect(() => {
    // Check for existing consent
    const savedConsent = localStorage.getItem('analyticsConsent');
    if (savedConsent === 'true') {
      setHasConsent(true);
    } else if (videos.length > 0 || images.some(img => 
      img.src?.includes('artstation.com') || 
      img.src?.includes('cdn.artstation.com') ||
      img.src?.includes('cdna.artstation.com') ||
      img.src?.includes('cdnb.artstation.com')
    )) {
      // Show consent banner if there are videos or ArtStation images
      setShowConsentBanner(true);
    }
  }, [videos, images]);

  // Handle image navigation
  const goToNextImage = (e) => {
    e.stopPropagation();
    if (images.length <= 1) return;
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const goToPrevImage = (e) => {
    e.stopPropagation();
    if (images.length <= 1) return;
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  // Handle image click for cycling through images
  const handleImageClick = () => {
    if (images.length <= 1) return;
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  // Render the current image
  const renderCurrentImage = () => {
    const img = images[currentImageIndex];
    if (!img?.src) return null;

    if (!hasConsent && (
      img.src.includes('artstation.com') || 
      img.src.includes('cdn.artstation.com') ||
      img.src.includes('cdna.artstation.com') ||
      img.src.includes('cdnb.artstation.com')
    )) return null;

    return (
      <div className={styles.imageCarouselContainer}>
        <div 
          className={styles.modalImageContainer}
          onClick={handleImageClick}
          style={{ cursor: images.length > 1 ? 'pointer' : 'default' }}
        >
          <Image
            src={img.src}
            alt={img.alt || `Project image ${currentImageIndex + 1}`}
            width={1200}
            height={800}
            className={styles.modalImage}
            priority={currentImageIndex === 0 && (!videos || videos.length === 0)}
            loading={currentImageIndex === 0 && (!videos || videos.length === 0) ? 'eager' : 'lazy'}
          />
          {images.length > 1 && (
            <div className={styles.imageCounter}>
              {currentImageIndex + 1} / {images.length}
            </div>
          )}
        </div>
        {images.length > 1 && (
          <div className={styles.carouselControls}>
            <button 
              onClick={goToPrevImage} 
              className={styles.carouselButton}
              aria-label="Previous image"
            >
              ◀
            </button>
            <button 
              onClick={goToNextImage} 
              className={styles.carouselButton}
              aria-label="Next image"
            >
              ▶
            </button>
          </div>
        )}
      </div>
    );
  };

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'true');
    setHasConsent(true);
    setShowConsentBanner(false);
    window.dispatchEvent(new Event('cookieConsent'));
  };

  const handleReject = () => {
    setShowConsentBanner(false);
  };

  const renderVideo = (video, index) => {
    if (!hasConsent || !video) return null;
    
    return video.embedUrl ? (
      <div key={`video-${index}`} className={styles.videoContainer}>
        <iframe
          src={video.embedUrl}
          title={video.title || `Video ${index + 1}`}
          className={styles.videoEmbed}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    ) : (
      <div key={`video-${index}`} className={styles.videoContainer}>
        <video
          className={styles.videoPlayer}
          controls
          src={video.src}
          title={video.title || `Video ${index + 1}`}
        />
      </div>
    );
  };

  return (
    <div className={`${styles.projectModal} ${className || ''}`}>
      <div className={styles.modalHeader} >
        <h2 ref={headingRef}
          tabIndex="0" // Make it focusable
          role="heading" 
          aria-level="2"
          aria-label={title}>{title}</h2>
        {clientLogo && (
          <div className={styles.clientLogo}>
            <Image
              src={clientLogo}
              alt="Client Logo"
              width={80}
              height={40}
              className={styles.logoImage}
            />
          </div>
        )}
      </div>
      <div 
        className={styles.modalDescription}
        dangerouslySetInnerHTML={{ __html: description }}
      />
      <div className={styles.mediaContainer}>
        {showConsentBanner && (
          <div className={styles.consentBanner}>
            <p>This content is hosted on Artstation. By clicking &quot;I Understand&quot;, you consent to their cookie policies.</p>
            <div className={styles.consentButtons}>
              <button onClick={handleReject} className={styles.rejectButton}>
                Reject
              </button>
              <button onClick={handleAccept} className={styles.acceptButton}>
                I Understand
              </button>
            </div>
          </div>
        )}
        {videos.map(renderVideo)}
        {renderCurrentImage()}
      </div>
    </div>
  );
}