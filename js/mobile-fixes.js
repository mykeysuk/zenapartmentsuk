/**
 * Zen Apartment - Mobile Optimization Scripts
 * Handles mobile-specific UI interactions
 */

document.addEventListener('DOMContentLoaded', () => {
    initAboutSection();
    initMobileGrids();
    initTestimonialSlider();
});

/**
 * Handles the "Read More" functionality for the About section on mobile
 */
function initAboutSection() {
    const aboutContainer = document.getElementById('about-text-container');
    const readMoreBtn = document.getElementById('about-read-more');

    if (!aboutContainer || !readMoreBtn) return;

    // Toggle Function
    readMoreBtn.addEventListener('click', () => {
        const isExpanded = aboutContainer.classList.contains('expanded');

        if (isExpanded) {
            // Collapse
            aboutContainer.classList.remove('expanded');
            readMoreBtn.innerText = 'Read More';
            // Optional: Scroll back to top of about if needed, but usually keep it simple
        } else {
            // Expand
            aboutContainer.classList.add('expanded');
            readMoreBtn.innerText = 'Show Less';
        }
    });

    // Auto-collapse when scrolling significantly away
    // This provides a "reset" feel when users return to the section later
    // Logic: If element is completely out of viewport, reset state.

    // Intersection Observer is perfect for this
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                // Element is out of view
                if (aboutContainer.classList.contains('expanded')) {
                    // Reset to collapsed state silently
                    aboutContainer.classList.remove('expanded');
                    readMoreBtn.innerText = 'Read More';
                }
            }
        });
    }, {
        threshold: 0 // Trigger as soon as 1 pixel is out is too aggressive, let's say when completely out
    });

    observer.observe(document.querySelector('#about'));
}

/**
 * Handles "See More" functionality for Grids (Facilities)
 */
function initMobileGrids() {
    if (window.innerWidth > 768) return;

    const grids = ['facilities']; // Add IDs or classes to target. 
    // Note: In index.html facilities grid is .facilities-grid.
    // We will target by class.

    const facilitiesGrid = document.querySelector('.facilities-grid');
    if (facilitiesGrid) setupGridToggle(facilitiesGrid, 4); // Show 4 items initially if grid has many, or 2? 
    // User asked for "Show ONLY ONE block/card initially".
    // Let's go with 1 row (approx 1-2 items depending on layout) or just 1 item as requested.
    if (facilitiesGrid) setupGridToggle(facilitiesGrid, 1);
}

function setupGridToggle(gridElement, showCount) {
    const items = Array.from(gridElement.children);
    if (items.length <= showCount) return;

    // Hide items > showCount
    items.forEach((item, index) => {
        if (index >= showCount) {
            item.classList.add('mobile-hidden');
            item.dataset.originalDisplay = item.style.display; // Store original if needed
        }
    });

    // Create Button
    const btn = document.createElement('button');
    btn.className = 'btn-see-more mobile-only';
    btn.innerText = 'View All Amenities';

    btn.addEventListener('click', () => {
        items.forEach(item => item.classList.remove('mobile-hidden'));
        btn.remove();
    });

    gridElement.parentElement.appendChild(btn);
}

/**
 * Handles Auto-Scrolling Testimonials
 */
function initTestimonialSlider() {
    if (window.innerWidth > 768) return;

    const track = document.querySelector('.testimonials-grid');
    if (!track) return;

    // Clone items to ensure seamless scrolling
    // We need enough items to fill width + scroll
    const items = Array.from(track.children);

    // Clone all items and append
    items.forEach(item => {
        const clone = item.cloneNode(true);
        track.appendChild(clone);
    });

    // CSS handles the animation (translateX -50%)
}
