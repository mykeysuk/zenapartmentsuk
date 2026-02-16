/**
 * Zen Apartment - Main Script
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log("Zen Apartment Website Loaded");

    // Initialize components
    // Initialize components
    // Initialize components
    initPropertyGrid(); // Now async-ish
    renderBlogs();
    initSlider();
    initMobileMenu();
    initPropertyDetail(); // New function for detail page

    // Global Auth Listener
    if (typeof auth !== 'undefined') {
        auth.onAuthStateChanged((user) => {
            updateNavbar(user);
            if (user) {
                // If on dashboard, load favorites. If on other pages, update hearts.
                // If on dashboard, load favorites. If on other pages, update hearts.
                if (typeof updatePageFavorites === 'function') {
                    updatePageFavorites(user.uid);
                }
            }
        });
    }

    // Smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
                // Close mobile menu if open
                document.querySelector('.nav-links').classList.remove('active');
            }
        });
    });

    // Logout Handler Global
    const logoutBtn = document.getElementById('logout-btn'); // ID used in dashboard
    const logoutLink = document.getElementById('logoutLink'); // Potential ID if we add one to navbar

    // We might have logout button in Navbar too effectively as "My Account" doesn't logout directly usually
    // But per requirements: "Logged in -> Show My Account + Logout"

});

function updateNavbar(user) {
    const loginBtn = document.getElementById('loginBtn');
    const accountBtn = document.getElementById('accountBtn');

    if (loginBtn && accountBtn) {
        if (user) {
            loginBtn.style.display = 'none';
            accountBtn.style.display = 'block';

            // Add Logout Link to Navbar if not present? 
            // The prompt says: "Show My Account + Logout".
            // Currently accountBtn is just "My Account".
            // We should append a Logout button next to it.

            let logoutNav = document.getElementById('logoutNavBtn');
            if (!logoutNav) {
                logoutNav = document.createElement('li');
                logoutNav.id = 'logoutNavBtn';
                logoutNav.innerHTML = `<a href="#" onclick="logoutUser(event)">Logout</a>`;
                // Insert after accountBtn
                accountBtn.parentNode.insertBefore(logoutNav, accountBtn.nextSibling);
            }
        } else {
            loginBtn.style.display = 'block';
            accountBtn.style.display = 'none';
            const logoutNav = document.getElementById('logoutNavBtn');
            if (logoutNav) logoutNav.remove();
        }
    }
}

function logoutUser(e) {
    if (e) e.preventDefault();
    auth.signOut().then(() => {
        window.location.href = 'index.html';
    }).catch(err => console.error(err));
}


function initSlider() {
    const sliderWrapper = document.querySelector('.slider-wrapper');
    if (!sliderWrapper) {
        // Slider might not exist on all pages
        return;
    }

    // Create slides
    slides.forEach((slide, index) => {
        const slideEl = document.createElement('div');
        slideEl.className = 'slide';
        // Set background image with proper URL encoding
        const imageUrl = slide.image.replace(/'/g, "\\'");
        slideEl.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url('${imageUrl}')`;
        slideEl.style.backgroundSize = 'cover';
        slideEl.style.backgroundPosition = 'center';
        slideEl.style.backgroundRepeat = 'no-repeat';

        slideEl.innerHTML = `
            <div class="slide-content">
                <h1>${slide.title}</h1>
                <p>${slide.subtitle}</p>
                <div class="slide-actions">
                    <a href="#featured" class="btn btn-primary">${slide.cta}</a>
                    <a href="https://wa.me/919389449356?text=I%20am%20interested%20in%20${encodeURIComponent(slide.title)}" class="btn btn-secondary">Enquire on WhatsApp</a>
                </div>
            </div>
        `;
        sliderWrapper.appendChild(slideEl);
    });

    let currentSlide = 0;
    const totalSlides = slides.length;

    function showSlide(n) {
        currentSlide = (n + totalSlides) % totalSlides;
        sliderWrapper.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    document.querySelector('.next').addEventListener('click', () => showSlide(currentSlide + 1));
    document.querySelector('.prev').addEventListener('click', () => showSlide(currentSlide - 1));

    // Auto slide
    setInterval(() => showSlide(currentSlide + 1), 5000);
}

// Global Combined Properties
window.allProperties = [...properties]; // Start with static data

function initPropertyGrid() {
    // Attempt to fetch live properties from Firestore
    if (window.db) {
        db.collection('properties').get().then((snapshot) => {
            const liveProps = [];
            snapshot.forEach(doc => {
                const data = doc.data();
                data.id = doc.id; // Use Doc ID or preserve numeric ID if saved
                liveProps.push(data);
            });

            // Merge unique properties (avoid duplicates if ID conflicts, though static IDs are usually small integers)
            // Just spreading for now as IDs form Firestore likely strings or large numbers
            window.allProperties = [...properties, ...liveProps].filter(p => p.title && p.price);

            renderGrid();
            // Try to sync now if user is already loaded
            // Try to sync now if user is already loaded
            if (firebase.auth().currentUser && typeof updatePageFavorites === 'function') {
                updatePageFavorites(firebase.auth().currentUser.uid);
            }
        }).catch(err => {
            console.error("Error fetching live properties:", err);
            // Fallback to static
            window.allProperties = [...properties];
            renderGrid();
        });
    } else {
        window.allProperties = [...properties];
        renderGrid();
    }
}

function renderGrid() {
    const grid = document.getElementById('property-grid');
    if (!grid) return;

    const category = grid.getAttribute('data-category');

    if (category) {
        // Category Page
        const filtered = window.allProperties.filter(p => p.category === category);
        grid.innerHTML = filtered.map(prop => createPropertyCard(prop)).join('');
    } else {
        // Home Page
        renderFeaturedPreview();
    }

    // Initialize Sliders after render
    initCardSliders();
}

function renderFeaturedPreview() {
    const grid = document.getElementById('property-grid');
    if (!grid) return;

    // Show first 3 properties (prioritize new live ones? No, stick to mix)
    // For "Featured", we might want to flag them. For now, slice 3.
    const featured = window.allProperties.slice(0, 3);
    grid.innerHTML = featured.map(prop => createPropertyCard(prop)).join('');

    // Initialize Sliders after render
    initCardSliders();
}

function renderAllProperties() {
    const grid = document.getElementById('property-grid');
    if (!grid) return;
    grid.innerHTML = window.allProperties.map(prop => createPropertyCard(prop)).join('');

    // Hide view all button if it exists
    const btn = document.querySelector('a[onclick="renderAllProperties()"]');
    if (btn) btn.style.display = 'none';
}

function createPropertyCard(prop) {
    const categoryDisplay = 'Short Stay';

    // Badge Logic
    let badgeHtml = '';
    if (prop.badge) {
        let badgeColor = '#d4af37'; // Default Gold
        if (prop.badge === 'Sold STC') badgeColor = '#ef4444'; // Red
        if (prop.badge === 'New') badgeColor = '#10b981'; // Green
        badgeHtml = `<div style="position: absolute; top: 15px; left: 15px; background: ${badgeColor}; color: white; padding: 4px 12px; font-size: 0.75rem; font-weight: 700; border-radius: 4px; z-index: 10; text-transform: uppercase; letter-spacing: 0.5px;">${prop.badge}</div>`;
    }

    // SLIDER LOGIC
    // Use prop.images if available, else prop.image
    const images = (prop.images && prop.images.length > 0) ? prop.images : [prop.image];
    // Serialize images for data attribute (single quotes for JS array within HTML attribute)
    const imagesJson = JSON.stringify(images).replace(/'/g, "&apos;");

    // Arrows HTML (only if multiple images)
    const arrowsHtml = images.length > 1 ? `
        <button class="slider-btn slider-prev">&#8249;</button>
        <button class="slider-btn slider-next">&#8250;</button>
    ` : '';

    // AMENITIES LOGIC
    let amenitiesHtml = '';
    if (prop.features && prop.features.length > 0) {
        // Take up to 3 features for the card view to avoid clutter
        const visibleFeatures = prop.features.slice(0, 3);
        const moreCount = prop.features.length - 3;

        amenitiesHtml = `<div class="amenities">
            ${visibleFeatures.map(f => `<span class="amenity-tag">${f}</span>`).join('')}
            ${moreCount > 0 ? `<span class="amenity-tag">+${moreCount} more</span>` : ''}
        </div>`;
    }

    return `
        <div class="property-card" id="prop-${prop.id}" data-images='${imagesJson}'>
            ${badgeHtml}
            <div class="card-actions">
                <button
                  class="heart-btn"
                  data-property-id="${prop.id}"
                  onclick="handleHeartClick('${prop.id}', this)">
                  &#10084;
                </button>
            </div>
            
            <a href="property-detail.html?id=${prop.id}" style="text-decoration:none; color:inherit; display:flex; flex-direction:column; flex:1;">
                
                <div class="card-image-slider">
                    <img class="slider-image" src="${images[0]}" alt="${prop.title}">
                    ${arrowsHtml}
                </div>

                <div class="property-info">
                    <h3>${prop.title}</h3>
                    <p class="location">
                        <span style="font-size:1.1em;">&#128205;</span> ${prop.location}
                    </p>
                    <div class="specs">
                        <span><i style="opacity:0.6">&#128716;</i> ${prop.beds} Beds</span>
                        <span><i style="opacity:0.6">&#128207;</i> ${prop.sqft} sq ft</span>
                        <span><i style="opacity:0.6">&#127968;</i> ${categoryDisplay}</span>
                    </div>
                    
                    ${amenitiesHtml}

                    <p class="price">${prop.price}</p>
                    <p class="desc">${prop.description}</p>
                    
                    <button class="btn btn-secondary" style="width: 100%; margin-top: auto;">View Details</button>
                </div>
            </a>
        </div>
    `;
}

// ===============================
// GLOBAL FAVORITES STATE
// ===============================
let favorites = [];

// ===============================
// LOAD FAVORITES ON PAGE LOAD
// ===============================
// ===============================
// LOAD FAVORITES ON PAGE LOAD
// ===============================
if (typeof firebase !== 'undefined') {
    firebase.auth().onAuthStateChanged(async (user) => {
        if (!user) return;

        try {
            const doc = await firebase.firestore()
                .collection("users")
                .doc(user.uid)
                .get();

            favorites = doc.exists && doc.data().favorites
                ? doc.data().favorites
                : [];

            // 🔥 Set initial heart state AFTER favorites load
            setInitialHeartState();

        } catch (error) {
            console.error("Failed to load favorites:", error);
        }
    });
}

// ===============================
// SET INITIAL HEART STATE
// ===============================
function setInitialHeartState() {
    document.querySelectorAll(".heart-btn").forEach(btn => {
        const propertyId = btn.dataset.propertyId;

        if (!propertyId) return;

        // Handle number vs string logic safely
        if (favorites.some(id => String(id) === String(propertyId))) {
            btn.classList.add("active");   // red
        } else {
            btn.classList.remove("active"); // white
        }
    });
}
// ===============================
// HEART CLICK HANDLER (ADD / REMOVE)
// ===============================
async function handleHeartClick(propertyId, btn) {
    if (event) event.stopPropagation(); // prevent card click
    const user = firebase.auth().currentUser;

    if (!user) {
        alert("Please login first");
        return;
    }

    const userRef = firebase.firestore()
        .collection("users")
        .doc(user.uid);

    try {
        // Handle Type Mismatch (String vs Number)
        // If 'favorites' has numbers, but propertyId is string (from HTML '1'), includes() fails.
        // We will match against both string and number forms.
        const isFav = favorites.some(f => String(f) === String(propertyId));

        // Use the actual stored value for removal if found
        const valToRemove = favorites.find(f => String(f) === String(propertyId));
        // Use the input propertyId for adding (prefer Number if looks like one?)
        const valToAdd = !isNaN(propertyId) ? Number(propertyId) : propertyId;


        if (isFav) {
            // ❌ REMOVE FROM FAVORITES
            await userRef.update({
                favorites: firebase.firestore.FieldValue.arrayRemove(valToRemove)
            });

            favorites = favorites.filter(id => String(id) !== String(propertyId));
            btn.classList.remove("active"); // white heart

        } else {
            // ❤️ ADD TO FAVORITES
            await userRef.set({
                favorites: firebase.firestore.FieldValue.arrayUnion(valToAdd)
            }, {
                merge: true
            });

            favorites.push(valToAdd);
            btn.classList.add("active"); // red heart
        }

    } catch (error) {
        console.error("Heart toggle failed:", error);
        alert("Something went wrong. Please try again.");
    }
}

// Legacy support removal - we replaced toggleFavorite with saveToFavorites
// But HTML calls toggleFavorite(id). We must map it or update HTML.
// "Replace existing favorites-related JS".
// I will create a toggleFavorite alias that calls saveToFavorites to avoid breaking all HTML buttons instantly without regex replace.
// OR update the HTML buttons.
// The user said: "Ensure heart icon uses: onclick="saveToFavorites('PROPERTY_ID')"".
// So I should UPDATE js to have saveToFavorites AND I should update HTML generation in createPropertyCard.

function toggleFavorite(id) {
    // Backward compatibility if I miss an HTML update, but strictly I should use saveToFavorites
    saveToFavorites(id);
}

// Global function to be called by auth.js on login (Restored)
window.updatePageFavorites = function (uid) {
    if (!firebase.firestore()) return;

    firebase.firestore().collection('users').doc(uid).get().then((doc) => {
        if (doc.exists && doc.data().favorites) {
            const favs = doc.data().favorites;
            favs.forEach(id => {
                const btn = document.querySelector(`#prop-${id} .btn-favorite`);
                if (btn) btn.classList.add('active');
            });
        }
    }).catch(err => console.log("Error loading favorites for icons", err));
};


function renderBlogs() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;

    // Function to generate HTML for a list of posts
    const generatePostHtml = (posts) => {
        return posts.map(post => `
            <div class="blog-card">
                <div class="blog-content">
                    <span class="date">${post.date}</span>
                    <h3>
                        <a href="${post.link || '#'}" target="_blank" style="text-decoration: none; color: inherit; transition: color 0.3s;" onmouseover="this.style.color='var(--secondary-color)'" onmouseout="this.style.color='inherit'">
                            ${post.title}
                        </a>
                    </h3>
                    <p>${post.excerpt}</p>
                </div>
            </div>
        `).join('');
    };

    // Initial render: First 3 posts
    const initialPosts = blogPosts.slice(0, 3);
    grid.innerHTML = generatePostHtml(initialPosts);

    // Handle "See All" button
    // Check if we have more posts than shown
    if (blogPosts.length > 3) {
        // Check if button already exists to avoid dupes (if re-running)
        const feedbackBtnId = 'see-all-blogs-btn';
        let existingBtn = document.getElementById(feedbackBtnId);

        if (existingBtn) existingBtn.remove();

        const btnContainer = document.createElement('div');
        btnContainer.id = feedbackBtnId + '-container';
        btnContainer.style.textAlign = 'center';
        btnContainer.style.marginTop = '40px';
        btnContainer.innerHTML = `<button id="${feedbackBtnId}" class="btn btn-outline">See all blogs</button>`;

        // Append after grid
        grid.parentNode.appendChild(btnContainer);

        // Add Click Listener
        document.getElementById(feedbackBtnId).addEventListener('click', function () {
            // Render ALL posts
            grid.innerHTML = generatePostHtml(blogPosts);
            // Hide this button container
            btnContainer.style.display = 'none';
        });
    }
}

function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // Contact Form Handler
    const contactForm = document.getElementById('enquiry-form');
    if (contactForm) {
        // Pre-fill hidden category if available
        const grid = document.getElementById('property-grid');
        const category = grid ? grid.getAttribute('data-category') : null;

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerText;
            btn.innerText = 'Sending...';
            btn.disabled = true;

            // Add category to the form data implicitly by ensuring the input exists
            if (category && !contactForm.querySelector('input[name="category"]')) {
                const catInput = document.createElement('input');
                catInput.type = 'hidden';
                catInput.name = 'category';
                catInput.value = category;
                contactForm.appendChild(catInput);
            }

            // Using the service and template IDs provided
            emailjs.sendForm('service_gr8epkm', 'template_7e5vk6u', contactForm)
                .then(() => {
                    // Success: Redirect to thank you page
                    window.location.href = 'thank-you.html';
                }, (err) => {
                    // Failure: Show inline error
                    console.error('EmailJS Error:', err);

                    // Remove existing error if any
                    const existingError = contactForm.querySelector('.error-message');
                    if (existingError) existingError.remove();

                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'error-message';
                    errorDiv.style.color = '#dc3545';
                    errorDiv.style.marginTop = '10px';
                    errorDiv.style.fontSize = '0.9rem';
                    errorDiv.innerText = 'Something went wrong, please try again in a moment.';

                    contactForm.appendChild(errorDiv);

                    btn.innerText = originalText;
                    btn.disabled = false;
                });
        });
    }
}


/* =========================================
   Search & Filter Logic
   ========================================= */

async function filterProperties() {
    const grid = document.getElementById('property-grid');
    if (!grid) return;

    // Get input values
    const locationInput = document.getElementById('location') ? document.getElementById('location').value.trim() : '';
    // Postcode is often redundant with location in this simple query model, or can be treated as location alias
    const postcodeInput = document.getElementById('postcode') ? document.getElementById('postcode').value.trim() : '';
    const typeInput = document.getElementById('type') ? document.getElementById('type').value : '';
    const bedsInput = document.getElementById('beds') ? document.getElementById('beds').value : '';
    const minPriceInput = document.getElementById('min-price') ? document.getElementById('min-price').value : '';
    const maxPriceInput = document.getElementById('max-price') ? document.getElementById('max-price').value : '';
    const sortByInput = document.getElementById('sort-by') ? document.getElementById('sort-by').value : 'featured';

    const minPrice = minPriceInput ? parseFloat(minPriceInput) : 0;
    const maxPrice = maxPriceInput ? parseFloat(maxPriceInput) : Infinity;
    const minBeds = bedsInput ? parseInt(bedsInput) : 0;

    // Get current page category (if any)
    const pageCategory = grid.getAttribute('data-category');

    // Build Criteria
    const criteria = {
        location: locationInput || postcodeInput, // Priority to primary location input
        type: pageCategory || typeInput, // Page category overrides or acts as base
        beds: minBeds,
        minPrice: minPrice,
        maxPrice: maxPrice
    };

    // Show Loading
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:50px;"><h3>Searching...</h3></div>';

    // Execute Search
    let results = await searchProperties(criteria);

    // Sort Results Client-side (Firestore sorting requires indexes for every combo)
    if (sortByInput) {
        results.sort((a, b) => {
            const getPriceVal = (pStr) => parsePrice(pStr);

            if (sortByInput === 'price-asc') {
                return getPriceVal(a.price) - getPriceVal(b.price);
            } else if (sortByInput === 'price-desc') {
                return getPriceVal(b.price) - getPriceVal(a.price);
            } else if (sortByInput === 'beds-desc') {
                return b.beds - a.beds;
            } else {
                return 0; // Default
            }
        });
    }

    // Render results
    if (results.length > 0) {
        grid.innerHTML = results.map(prop => createPropertyCard(prop)).join('');
        // Re-check auth to update hearts if logged in
        if (typeof auth !== 'undefined' && auth.currentUser) {
            if (typeof updatePageFavorites === 'function') {
                updatePageFavorites(auth.currentUser.uid);
            }
        }
    } else {
        grid.innerHTML = '<div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 40px;"><h3>No properties found matching your criteria.</h3><p>Try adjusting your search filters.</p></div>';
    }

    // Hide "View All" button if it exists
    const viewAllBtn = document.querySelector('a[onclick="renderAllProperties()"]');
    if (viewAllBtn) viewAllBtn.style.display = 'none';

    // Initialize Sliders
    initCardSliders();
}

/**
 * Advanced Search using Firestore Queries
 * Triggers on "Search" button click
 */
async function searchProperties(criteria) {
    if (!window.db) {
        console.error("Firestore not initialized");
        return [];
    }

    // Start with base query
    let q = db.collection('properties').where('status', '==', 'approved');

    // 1. Listing Type - Default to Short Stay for all
    // We remove the filter restriction so ALL properties show up, but we treat them as short stay.
    // However, if we want to be strict, we can filter for shortstay OR just ignore type.
    // q = q.where('basicDetails.listingType', '==', 'shortstay'); 
    // Commented out to ensure migration of old listings persists in view until updated.

    // 2. City / Location (Exact Match)
    if (criteria.location) {
        // Simple case-insensitive simulation not possible in standard query without extra fields
        // We use exact match as per user snippet
        q = q.where('basicDetails.city', '==', criteria.location);
    }

    // 3. Guests (Capacity)
    if (criteria.guests && criteria.guests > 1) {
        q = q.where('capacity.guests', '>=', parseInt(criteria.guests));
    }

    try {
        const snapshot = await q.get();
        const results = [];

        snapshot.forEach(doc => {
            const data = mapFirestoreToApp(doc);
            if (data) results.push(data);
        });

        // Client-side Refinements for fields not easily queried in combination or if DB is erratic
        return results.filter(p => {
            // Price Filter
            if (criteria.minPrice || criteria.maxPrice) {
                const priceVal = parsePrice(p.price);
                const min = criteria.minPrice || 0;
                const max = criteria.maxPrice || Infinity;
                if (priceVal < min || priceVal > max) return false;
            }
            // Bed Filter (if not handled by guests)
            if (criteria.beds && p.beds < criteria.beds) return false;

            return true;
        });

    } catch (err) {
        console.error("Search failed:", err);
        return [];
    }
}

/**
 * Mapper: Firestore Doc -> App Model
 */
function mapFirestoreToApp(doc) {
    const d = doc.data();

    // Safety check
    if (!d.basicDetails) return null;

    // Determine category
    const dbType = d.basicDetails.listingType || 'rent';
    let appCategory = 'short-stay'; // FORCE SHORT STAY

    // Determine Price String - Short Stay Focus
    let priceStr = "£0 / night";
    if (d.pricing) {
        if (d.pricing.pricePerNight) {
            priceStr = `£${d.pricing.pricePerNight} / night`;
        } else if (d.pricing.rentMonthly) {
            // Fallback estimate for rentals being converted
            const estNight = Math.round(d.pricing.rentMonthly / 30);
            priceStr = `£${estNight} / night (est)`;
        } else if (d.pricing.salePrice) {
            // Fallback for sales being converted (unlikely but safe)
            const estNight = Math.round(d.pricing.salePrice / 1000); // Dummy logic
            priceStr = `£${estNight} / night (est)`;
        }
    }

    const mainImg = d.media && d.media.mainImage ? d.media.mainImage : 'assets/placeholder.jpg';
    const allImages = d.media && d.media.gallery ? d.media.gallery : [mainImg];

    return {
        id: doc.id,
        title: d.basicDetails.title || "Untitled Property",
        location: d.basicDetails.city || "London",
        price: priceStr,
        beds: d.basicDetails.bedrooms || 1,
        sqft: d.basicDetails.sizeSqFt || 0,
        category: appCategory,
        type: d.basicDetails.propertyType || 'Apartment',
        image: mainImg,
        images: allImages,
        features: d.features || [],
        description: d.description ? d.description.short : "",
        longDescription: d.description ? d.description.full : "",
        badge: d.status === 'approved' ? (d.badge || '') : ''
    };
}

function parsePrice(pStr) {
    if (!pStr) return 0;
    let str = pStr.replace(/[£,]/g, '').toLowerCase();
    if (str.includes('pcm')) return parseFloat(str.replace('pcm', '').trim());
    if (str.includes('/ night')) return parseFloat(str.replace('/ night', '').trim());
    return parseFloat(str);
}

function resetSearch() {
    document.getElementById('property-search-form').reset();

    // Re-initialize grid to default state
    initPropertyGrid();

    // Show "View All" button again on home page if applicable
    const viewAllBtn = document.querySelector('a[onclick="renderAllProperties()"]');
    if (viewAllBtn) viewAllBtn.style.display = 'inline-block';
}

// Single Property Detail Logic
function initPropertyDetail() {
    if (!window.location.pathname.includes('property-detail.html')) return;

    const urlParams = new URLSearchParams(window.location.search);
    const propId = parseInt(urlParams.get('id'));

    if (!propId) {
        // window.location.href = 'index.html'; // Don't redirect immediately to allow debugging if needed
        return;
    }

    // Handle weird string IDs from Firestore or Int IDs from data.js
    let prop = window.allProperties.find(p => String(p.id) === String(propId));

    // If not found in allProperties (maybe page loaded directly and fetch hasn't finished), try static valid
    if (!prop) {
        prop = properties.find(p => p.id === propId);
    }

    // If still not found and DB exists, maybe try fetching individual doc?
    // For this MVP, we rely on the list being loaded or static data.

    if (!prop) {
        document.querySelector('.container').innerHTML = '<div style="text-align:center; padding:100px;"><h2>Property not found</h2><a href="index.html" class="btn btn-secondary">Return Home</a></div>';
        return;
    }

    // Populate Page (and track view)
    if (window.db) {
        // Simple View Counter (Using array-union or increment if doc exists, or just log to analytics collection)
        // Best practice: events collection
        window.db.collection('analytics').add({
            event: 'property_view',
            propertyId: propId,
            title: prop.title,
            timestamp: new Date()
        });

        // Also update Property counter directly if we want "Most Viewed" sort later
        // Note: Client-side writes to counters are insecure, but for this milestone it's fine.
        /* 
        const propRef = window.db.collection('properties').doc(String(propId));
        propRef.set({ views: firebase.firestore.FieldValue.increment(1) }, { merge: true });
        */
    }

    document.title = `${prop.title} | Zen Apartment`;

    const elements = {
        title: document.getElementById('prop-title'),
        location: document.getElementById('prop-location'),
        price: document.getElementById('prop-price'),
        mainImage: document.getElementById('prop-main-image'),
        gallery: document.getElementById('prop-gallery'),
        desc: document.getElementById('prop-desc'),
        features: document.getElementById('prop-features'),
        specs: document.getElementById('prop-specs'),
        whatsappBtn: document.getElementById('prop-whatsapp-btn')
    };

    if (elements.title) elements.title.innerText = prop.title;
    if (elements.location) elements.location.innerText = prop.location;
    if (elements.price) elements.price.innerText = prop.price;
    if (elements.desc) elements.desc.innerHTML = prop.longDescription || `<p>${prop.description}</p>`;

    // Specs
    if (elements.specs) {
        elements.specs.innerHTML = `
            <div class="spec-item"><span class="icon">&#128716;</span><br><strong>${prop.beds}</strong> Beds</div>
            <div class="spec-item"><span class="icon">&#128207;</span><br><strong>${prop.sqft}</strong> sq ft</div>
            <div class="spec-item"><span class="icon">&#127968;</span><br><strong>${prop.type}</strong></div>
            <div class="spec-item"><span class="icon">&#128719;</span><br><strong>${prop.category}</strong></div>
        `;
    }

    // Features
    if (elements.features && prop.features) {
        elements.features.innerHTML = prop.features.map(f => `<li>${f}</li>`).join('');
    }

    // WhatsApp
    if (elements.whatsappBtn) {
        const text = `Hi, I am interested in ${prop.title} listed at ${prop.price} (Ref: ${prop.id}).`;
        elements.whatsappBtn.href = `https://wa.me/919389449356?text=${encodeURIComponent(text)}`;
    }

    // Main Image
    if (elements.mainImage) {
        elements.mainImage.style.backgroundImage = `url('${prop.image}')`;
    }

    // Gallery
    if (elements.gallery && prop.images) {
        elements.gallery.innerHTML = prop.images.map(img => `
            <div class="gallery-thumb" onclick="changeMainImage('${img}')" style="background-image: url('${img}');"></div>
        `).join('');
    }

    // Load Dynamic Map
    loadPropertyMap(prop.location);
}

// Call this AFTER property details are loaded
function loadPropertyMap(address) {
    if (!address) return;

    const mapFrame = document.getElementById("propertyMap");
    if (!mapFrame) return;

    const encodedAddress = encodeURIComponent(address);

    mapFrame.src =
        `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
}

// Global scope for onclick
window.changeMainImage = function (src) {
    const main = document.getElementById('prop-main-image');
    if (main) {
        main.style.backgroundImage = `url('${src}')`;
        // Optional: fade effect
        main.style.opacity = 0.5;
        setTimeout(() => main.style.opacity = 1, 200);
    }
};

// ===============================
// REMOVE FROM FAVORITES (SAFE)
// ===============================
async function removeFromFavorites(propertyId) {
    const user = firebase.auth().currentUser;

    if (!user) {
        alert("Please login first");
        return;
    }

    try {
        await firebase.firestore()
            .collection("users")
            .doc(user.uid)
            .update({
                favorites: firebase.firestore.FieldValue.arrayRemove(propertyId)
            });

        // Remove card from UI (Favorites page only)
        const card = document.getElementById(`fav-${propertyId}`);
        if (card) card.remove();

    } catch (error) {
        console.error("Remove favorite failed:", error);
        alert("Could not remove from favorites. Please try again.");
    }
}

// =========================================
// PROPERTY CARD IMAGE SLIDER
// =========================================
function initCardSliders() {
    document.querySelectorAll(".property-card").forEach((card) => {
        // Prevent re-init
        if (card.dataset.sliderInitialized) return;

        const imagesRaw = card.dataset.images;
        const images = imagesRaw ? JSON.parse(imagesRaw) : [];

        if (images.length <= 1) return;

        let currentIndex = 0;
        const imgElement = card.querySelector(".slider-image");
        const prevBtn = card.querySelector(".slider-prev");
        const nextBtn = card.querySelector(".slider-next");

        if (!imgElement || !prevBtn || !nextBtn) return;

        // Mark as initialized
        card.dataset.sliderInitialized = "true";

        prevBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            currentIndex = (currentIndex - 1 + images.length) % images.length;
            imgElement.style.opacity = 0.5; // Simple fade effect
            setTimeout(() => {
                imgElement.src = images[currentIndex];
                imgElement.style.opacity = 1;
            }, 150);
        });

        nextBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            currentIndex = (currentIndex + 1) % images.length;
            imgElement.style.opacity = 0.5;
            setTimeout(() => {
                imgElement.src = images[currentIndex];
                imgElement.style.opacity = 1;
            }, 150);
        });
    });
}
