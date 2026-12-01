//ProjectCard.jsx

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import styles from '../css/page.module.css';
import { useModal } from './ModalContext';
import ProjectModal from './ProjectModal';
import ModalLink from './ModalLink';
import dynamic from 'next/dynamic';

const DesktopCarousel = dynamic(
  () => import('./DesktopCarousel'),
  { ssr: false }
);
import DeformImage from './DeformImage';
const ModalWrapper = ({ children, isDesktop }) => {
  const content = typeof children === 'function' ? children() : children;
  return (
    <div className={isDesktop ? "desktop-only" : "mobile-only"}>
      {content}
    </div>
  );
};

export default function ProjectCard({ 
  title, 
  children, 
  image, 
  alt, 
  link,
  openInModal = false, // New prop for modal behavior
  client,
  text, // Additional text to display below client info
  modalContent, // { description: string, images: Array<{src: string, alt: string}> }
  logoWidth = 160,  // Default width
  logoHeight = 80,
  logoStyle = {},   // Default height
  className = '',    // Add className prop with default empty string
  modalClassName = '', // Add modalClassName prop for custom modal styling
  onViewProject,
  onMoreClick = () => {}, // Add onMoreClick with default empty function
  deform = false,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { openModal } = useModal();
  const [isDesktop, setIsDesktop] = useState(false);



  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1651px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

    // Preload the carousel chunk so the first "View" doesn't slide in empty
  const hasModal = !!modalContent;
  useEffect(() => {
    if (hasModal) import('./DesktopCarousel');
  }, [hasModal]);

  const expanded = isDesktop || isExpanded;

  const handleViewProject = (e) => {
    e.stopPropagation();
    if (onViewProject) {
      onViewProject();
    }
    if (modalContent) {
      openModal(
        <div className="modal-content-wrapper" key={title}>
          <ModalWrapper isDesktop={true}>
            <DesktopCarousel 
            offsetX="-7rem" offsetY="0rem"
              title={title}
              description={modalContent.description}
              images={modalContent.images || []}
              className={modalClassName}
            />
          </ModalWrapper>
          <ModalWrapper isDesktop={false}>
            <ProjectModal 
              title={title}
              description={modalContent.description}
              images={modalContent.images || []}
              videos={modalContent.videos || []}
              clientLogo={client?.logo}
              className={modalClassName}
            />
          </ModalWrapper>
        </div>,
        modalClassName,
        { stack: true } 
      );
    }
  };

  return (
    <div
      className={`${styles.projectCard} ${deform ? styles.deformCard : ''} ${expanded ? styles.expanded : ''} ${className}`}
      role="gridcell"
      tabIndex="0"
    >
      <h3>{title}</h3>
      {client && (
        <a 
          href={client.website || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className={styles.clientInfo}
          onClick={(e) => e.stopPropagation()}
        >
          <span><strong>Client:</strong> {client.name}</span>
          {client.logo && (
            <div className={styles.clientLogo}>
              <Image 
                src={client.logo} 
                alt={`${client.name} logo`}
                width={logoWidth}
                height={logoHeight}
                className={styles.logoImage}
                style={{
                  ...logoStyle,  // Spread the custom styles first
                  width: logoStyle.width || 'auto',
                  height: logoStyle.height || '100%',
                  objectFit: 'contain',
                  marginLeft: '0px',
                }}
              />
            </div>
          )}
        </a>
      )}
      {text && (
        <div 
          className={styles.additionalText}
          dangerouslySetInnerHTML={{ __html: text }}
        />
      )}
      <div className={`${styles.cardContent} ${expanded ? styles.showContent : ''}`}>
        {children}
      </div>

      <div className={`${styles.projectImage} ${deform ? styles.deformImage : ''}`}>
        {deform ? (
          <DeformImage
            src={image}
            alt={alt}
            width={800}
            height={600}
            quality={100}  
            priority
            className="project-image-responsive"
            imageClassName="project-image-responsive"
          />
        ) : (
          <Image 
            src={image} 
            alt={alt}
            width={800}
            height={600}
             quality={100}  
            className="project-image-responsive"
            style={{
              width: '100%',
              height: '150px',
              objectFit: 'cover',
              objectPosition: 'center'
            }}
            priority
          />
        )}
      </div>

      <div className={styles.cardActions}>
        <button 
          className={styles.moreButton}
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
            if (onMoreClick) {
              onMoreClick();
            }
          }}
          aria-expanded={expanded}
        >
          {expanded ? 'Less' : 'More'}
        </button>
        {modalContent && (
          <button 
            className={styles.viewProjectButton}
            onClick={handleViewProject}
          >
            View 
          </button>
        )}
        {link && !modalContent && (
          openInModal ? (
            <ModalLink 
              href={link}
              className={styles.projectLink}
              title={title}
            >
              Launch
            </ModalLink>
          ) : (
            <a 
              href={link} 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.projectLink}
            >
              Launch
            </a>
          )
        )}
      </div>
    </div>
  );
}