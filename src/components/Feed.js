import React, { useState, useEffect } from 'react';
import Footer from './Footer';
import Header from './Header'; 
import './Feed.css';
import { setInternalNavigation } from '../utils/cookies';
import useBodyScrollLock from '../utils/useBodyScrollLock';

const Feed = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [lightboxImage, setLightboxImage] = useState(null); 

  useEffect(() => {
    const hasSeenFeedPage = sessionStorage.getItem('hasSeenFeedPage');
    
    if (hasSeenFeedPage === 'true') {
      setLoading(false);
      setLoadingProgress(100);
      return;
    }

    let timer;
    let progressTimer;
    
    if (loading) {
      progressTimer = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressTimer);
            return 100;
          }
          return prev + 1;
        });
      }, 30); 
      
      timer = setTimeout(() => {
        setLoading(false);
        sessionStorage.setItem('hasSeenFeedPage', 'true'); 
        setInternalNavigation(); 
      }, 3000); 
    }
    
    return () => {
      clearTimeout(timer);
      clearInterval(progressTimer);
    };
  }, [loading]);

  useBodyScrollLock(isMenuOpen || Boolean(lightboxImage));

  const toggleMenu = () => setIsMenuOpen(open => !open);
  const closeLightbox = () => setLightboxImage(null);

  const galleryItems = [
    {
      id: 'station-platform',
      image: '/media/feed/station-platform.webp',
      alt: 'A woman in sunglasses on a train platform with commuters waiting across the tracks.',
      category: 'Tokyo, Japan',
      size: 'medium'
    },
    {
      id: 'galleryItem1',
      title: 'Blank Street Matcha!',
      image: '/media/blankstreet.JPG',
      category: 'New York, NY',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'galleryItem2',
      title: '',
      image: '/media/brown.JPG',
      category: 'switzerland',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'galleryItem3',
      title: 'mom!',
      image: '/media/mom.jpg',
      category: '',
      link: '#',
      size: 'small' 
    },
    {
      id: 'galleryItem4',
      title: '',
      image: '/media/grass.jpg',
      category: '',
      link: '#',
      size: 'large'
    },
    {
      id: 'beach-portrait',
      image: '/media/feed/beach-portrait.webp',
      alt: 'A flash-lit portrait beside driftwood on a foggy beach.',
      category: 'San Francisco, CA',
      size: 'small',
      startRowOnDesktop: true
    },
    {
      id: 'galleryItem5',
      title: '',
      image: '/media/water.jpg',
      category: '',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'galleryItem6',
      title: '',
      image: '/media/walk.jpg',
      category: '',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'lawson-storefront',
      image: '/media/feed/lawson-storefront.webp',
      alt: 'A woman in a white dress and black boots beneath a green Lawson Store 100 sign.',
      size: 'medium'
    },
    {
      id: 'galleryItem7',
      title: '',
      image: '/media/taiwan.jpg',
      category: 'taiwan',
      link: '#',
      size: 'large' 
    },
    {
      id: 'galleryItem8',
      title: 'SAS!',
      image: '/media/sas.jpg',
      category: '',
      link: '#',
      size: 'small' 
    },
    {
      id: 'tatami-room',
      image: '/media/feed/tatami-room.webp',
      alt: 'A woman sits cross-legged on tatami mats with her palms together beneath wooden beams.',
      size: 'small',
      position: '50% 75%'
    },
    {
      id: 'galleryItem9',
      title: 'sonny angel',
      image: '/media/sonny.jpg',
      category: '',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'snoopy-shop',
      image: '/media/feed/snoopy-shop.webp',
      alt: 'A woman rests her hand on a large Snoopy plush in a Peanuts shop.',
      size: 'medium'
    },
    {
      id: 'waterfront-group',
      title: 'Apple intern Barge!',
      image: '/media/feed/waterfront-group.webp',
      alt: 'A soft-focus group portrait by the water beneath a cloud-filled sky.',
      category: 'Austin, TX',
      size: 'medium'
    },
    {
      id: 'galleryItem10',
      title: '',
      image: '/media/louvre.jpg',
      category: '',
      link: '#',
      size: 'large' 
    },
    {
      id: 'galleryItem11',
      title: '',
      image: '/media/idk.jpg',
      category: 'paris',
      link: '#',
      size: 'small' 
    },
    {
      id: 'grocery-aisle',
      image: '/media/feed/grocery-aisle.webp',
      alt: 'A woman in a gray hoodie browsing shelves of packaged food in a grocery aisle.',
      size: 'small'
    },
    {
      id: 'galleryItem12',
      title: '',
      image: '/media/bean.jpg',
      category: '',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'galleryItem13',
      title: 'matcha again',
      image: '/media/matcha.jpg',
      category: '',
      link: '#',
      size: 'large' 
    },
    {
      id: 'galleryItem14',
      title: '',
      image: '/media/waterfall.jpg',
      category: 'Upstate NY',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'matcha-by-the-window',
      image: '/media/feed/matcha-by-the-window.webp',
      alt: 'A woman holds two iced matcha drinks beside a sunlit street-facing window.',
      size: 'medium'
    },
    {
      id: 'galleryItem15',
      title: 'SAS Interns Final Presentation Day!',
      image: '/media/sasPres.jpg',
      category: 'SAS Headquarters - Cary, NC',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'galleryItem16',
      title: '',
      image: '/media/cat.jpg',
      category: '',
      link: '#',
      size: 'large' 
    },
    {
      id: 'galleryItem17',
      title: 'bodega cat',
      image: '/media/bodega.jpg',
      category: '',
      link: '#',
      size: 'large' 
    },
    {
      id: 'galleryItem18',
      title: '',
      image: '/media/peace.JPG',
      category: 'OBX',
      link: '#',
      size: 'medium' 
    },
    {
      id: 'meditation',
      image: '/media/feed/meditation.webp',
      alt: 'A seated woman meditates with her hands on her knees beside a small vase of greenery.',
      size: 'medium'
    },
    {
      id: 'galleryItem19',
      title: '',
      image: '/media/nyc.jpg',
      category: '',
      link: '#',
      size: 'small' 
    }, 
    {
      id: 'galleryItem20',
      title: '',
      image: '/media/selfie.jpg',
      category: 'Chapel Hill, NC',
      link: '#',
      size: 'medium' 
    }
  ];

  const content = (
    <div className="feed-container">
      {loading ? (
        <div className="video-loading-screen">
          <video 
            autoPlay 
            muted 
            className="loading-video"
            onEnded={() => setLoading(false)}
          >
            <source src="/videos/nyc-skyline.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="loading-overlay">
            <div className="loading-text">FEED.app</div>
          </div>
          <div className="loading-text">LOADING NYC...</div>
          <div className="loading-bar-container">
            <div 
              className="loading-bar" 
              style={{ width: `${loadingProgress}%` }}
            ></div>
          </div>
        </div>
      ) : (
        <>
          <Header isMenuOpen={isMenuOpen} toggleMenu={toggleMenu} />

          <div className="feed-masonry-grid">
            {galleryItems.map(galleryItem => (
              <div 
                key={galleryItem.id} 
                className={`feed-item feed-item-${galleryItem.size}`}
                data-start-row={galleryItem.startRowOnDesktop || undefined}
              >
                <div className="feed-item-image-container" onClick={() => setLightboxImage(galleryItem)} style={{cursor: 'pointer'}}>
                  {galleryItem.category && (
                    <div className={`feed-item-category ${galleryItem.category.toLowerCase().replace(' ', '-')}`}>
                      {galleryItem.category}
                    </div>
                  )}
                  <img 
                    src={galleryItem.image} 
                    alt={galleryItem.alt || galleryItem.title}
                    style={galleryItem.position ? {objectPosition: galleryItem.position} : undefined}
                    className="feed-item-image" 
                  />
                </div>
                {galleryItem.title && <h3 className="feed-item-title">{galleryItem.title}</h3>}
              </div>
            ))}
          </div>

          {lightboxImage && (
            <div className="simple-lightbox-overlay" onClick={closeLightbox}>
              <div className="simple-lightbox-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-lightbox-button" onClick={closeLightbox}>&times;</button>
                <img src={lightboxImage.image} alt={lightboxImage.alt || lightboxImage.title || 'Enlarged view'} className="simple-lightbox-image" />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <>
      {content}
      {!loading && <Footer />}
    </>
  );
};

export default Feed;
