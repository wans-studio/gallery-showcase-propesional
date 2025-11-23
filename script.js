// Gallery Showcase JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    initFilterButtons();
    initLazyLoading();
    initLightbox();
});

// Filter Functionality
function initFilterButtons() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            button.classList.add('active');

            // Get filter value
            const filterValue = button.getAttribute('data-filter');

            // Filter gallery items with animation
            galleryItems.forEach((item, index) => {
                const category = item.getAttribute('data-category');
                
                // Reset animation
                item.style.animation = 'none';
                
                setTimeout(() => {
                    if (filterValue === 'all' || category === filterValue) {
                        item.classList.remove('hide');
                        item.style.animation = `fadeInUp 0.6s ease-out ${index * 0.05}s forwards`;
                    } else {
                        item.classList.add('hide');
                    }
                }, 10);
            });
        });
    });
}

// Lazy Loading Implementation
function initLazyLoading() {
    const lazyImages = document.querySelectorAll('.lazy');

    // Intersection Observer for lazy loading
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                const src = img.getAttribute('data-src');
                
                // Create a new image to preload
                const tempImg = new Image();
                tempImg.onload = () => {
                    img.src = src;
                    img.classList.add('loaded');
                    img.classList.remove('lazy');
                };
                tempImg.src = src;
                
                observer.unobserve(img);
            }
        });
    }, {
        rootMargin: '50px'
    });

    lazyImages.forEach(img => {
        imageObserver.observe(img);
    });
}

// Lightbox Functionality
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxCategory = document.getElementById('lightboxCategory');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    
    const viewButtons = document.querySelectorAll('.view-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    let currentIndex = 0;
    let visibleItems = [];

    // Update visible items based on current filter
    function updateVisibleItems() {
        visibleItems = Array.from(galleryItems).filter(item => 
            !item.classList.contains('hide')
        );
    }

    // Open lightbox
    viewButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            updateVisibleItems();
            
            const index = parseInt(button.getAttribute('data-index'));
            const item = galleryItems[index];
            
            // Find the position in visible items
            currentIndex = visibleItems.indexOf(item);
            
            if (currentIndex !== -1) {
                showLightboxImage(currentIndex);
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    // Show image in lightbox
    function showLightboxImage(index) {
        if (index < 0 || index >= visibleItems.length) return;
        
        const item = visibleItems[index];
        const img = item.querySelector('.gallery-img');
        const title = item.querySelector('.gallery-title');
        const category = item.querySelector('.gallery-category');
        
        // Get the actual src (loaded) or data-src (not loaded yet)
        const imgSrc = img.src || img.getAttribute('data-src');
        
        lightboxImg.src = imgSrc;
        lightboxTitle.textContent = title.textContent;
        lightboxCategory.textContent = category.textContent;
        lightboxCounter.textContent = `${index + 1} / ${visibleItems.length}`;
        
        currentIndex = index;
    }

    // Close lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    lightboxClose.addEventListener('click', closeLightbox);

    // Close on background click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Previous image
    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        updateVisibleItems();
        currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
        showLightboxImage(currentIndex);
    });

    // Next image
    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        updateVisibleItems();
        currentIndex = (currentIndex + 1) % visibleItems.length;
        showLightboxImage(currentIndex);
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        updateVisibleItems();
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
            showLightboxImage(currentIndex);
        } else if (e.key === 'ArrowRight') {
            currentIndex = (currentIndex + 1) % visibleItems.length;
            showLightboxImage(currentIndex);
        }
    });

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            updateVisibleItems();
            
            if (diff > 0) {
                // Swipe left - next image
                currentIndex = (currentIndex + 1) % visibleItems.length;
                showLightboxImage(currentIndex);
            } else {
                // Swipe right - previous image
                currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
                showLightboxImage(currentIndex);
            }
        }
    }
}

// Smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add parallax effect on scroll
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const header = document.querySelector('.header');
    
    if (header) {
        header.style.transform = `translateY(${scrolled * 0.5}px)`;
        header.style.opacity = 1 - scrolled / 500;
    }
});

// Performance optimization: Debounce resize events
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Recalculate layout if needed
        console.log('Window resized - layout adjusted');
    }, 250);
});

console.log('Gallery Showcase initialized successfully!');