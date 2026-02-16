
document.addEventListener('DOMContentLoaded', () => {
    initDetail();
});

async function initDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const propId = urlParams.get('id');

    if (!propId) {
        // window.location.href = 'index.html';
        console.warn("No ID found");
        return;
    }

    let prop = null;

    // 1. Try finding in global data (from main.js)
    if (window.allProperties && window.allProperties.length > 0) {
        prop = window.allProperties.find(p => String(p.id) === String(propId));
    }

    // 2. Fetch from Firestore if needed
    if (!prop && window.db) {
        try {
            const doc = await window.db.collection('properties').doc(String(propId)).get();
            if (doc.exists) {
                const data = doc.data();
                prop = {
                    id: doc.id,
                    title: data.basicDetails?.title || "Untitled",
                    location: data.basicDetails?.city || "London",
                    priceVal: data.pricing?.pricePerNight,
                    priceMonthly: data.pricing?.rentMonthly,
                    images: data.media?.gallery || [data.media?.mainImage],
                    features: data.features || [],
                    description: data.description?.full || data.description?.short || "No description available.",
                    beds: data.basicDetails?.bedrooms || 1,
                    baths: data.basicDetails?.bathrooms || 1,
                    guests: data.capacity?.guests || 2,
                    hostName: "Zen Team",
                    hostImg: "assets/zenlogo.jpg",
                    rating: 4.88,
                    reviews: 124,
                    lat: data.location?.latitude,
                    lng: data.location?.longitude
                };
            }
        } catch (e) {
            console.error("Fetch prop error", e);
        }
    }

    // 3. Fallback static
    if (!prop && typeof properties !== 'undefined') {
        prop = properties.find(p => String(p.id) === String(propId));
    }

    if (prop) {
        renderPropertyPage(prop);
    } else {
        // Retry once
        setTimeout(() => {
            if (window.allProperties) {
                prop = window.allProperties.find(p => String(p.id) === String(propId));
                if (prop) renderPropertyPage(prop);
            }
        }, 1500);
    }
}

function renderPropertyPage(prop) {
    document.title = `${prop.title} | Zen Apartments`;
    setText('pd-title', prop.title);

    // Rating / Location
    // Make sure we have a location text
    setText('pd-location-text', `${prop.location}, UK`);
    setHTML('pd-rating-row', `<span>★ ${prop.rating || 4.9}</span> · <span style="text-decoration:underline">${prop.reviews || 85} reviews</span> · ${prop.location}`);

    // Gallery
    const galleryEl = document.getElementById('pd-gallery');
    if (galleryEl) {
        const images = (prop.images && prop.images.length) ? prop.images : ['assets/placeholder.jpg'];
        if (images.length === 0) images.push('assets/placeholder.jpg'); // Fallback

        // Desktop Grid: 5 images. Mobile: handled by CSS (only 1 shows)
        // If we have < 5 images, duplicate or blank? Better to just show what we have.
        // We need 5 items to fill the grid properly or detailed CSS. 
        // Let's simplified fill:
        let html = '';
        for (let i = 0; i < 5; i++) {
            // Use existing images or fallback to first/placeholder to fill grid 
            // (Airbnb repeats or scales, but black/empty is ugly)
            let img = images[i % images.length];
            html += `<img src="${img}" class="pd-gallery-item" alt="Property ${i}" onclick="openGallery(${i})">`;
        }
        galleryEl.innerHTML = html;

        if (images.length > 5) {
            galleryEl.innerHTML += `<button class="show-all-photos-btn" onclick="openGallery(0)">::: Show all photos</button>`;
        }
    }

    // Host
    setText('host-name', `Hosted by ${prop.hostName || 'Zen Team'}`);
    const hostImg = document.getElementById('host-avatar');
    if (hostImg) hostImg.src = prop.hostImg || 'assets/zenlogo.jpg';

    // Capacity
    setText('prop-capacity', `${prop.guests || 2} guests · ${prop.beds || 1} bedrooms · ${prop.baths || 1} baths`);

    // Description
    setHTML('prop-desc', prop.description || prop.longDescription || "Experience luxury living in this stunning London apartment.");

    // Amenities
    const amenitiesEl = document.getElementById('prop-amenities');
    if (amenitiesEl) {
        const icons = {
            'Wifi': '📶', 'Kitchen': '🍳', 'Start': '✨', 'Workspace': '💻',
            'Pool': '🏊', 'Gym': '💪', 'Parking': '🚗', 'Air': '❄️', 'Heating': '🔥',
            'TV': '📺', 'Washer': '🧺', 'Iron': '👕'
        };
        const getIcon = (feat) => {
            for (const [key, icon] of Object.entries(icons)) {
                if (feat && feat.toLowerCase().includes(key.toLowerCase())) return icon;
            }
            return '✔️';
        };

        amenitiesEl.innerHTML = (prop.features || []).slice(0, 10).map(f => `
            <div class="pd-amenity-item">
                <span>${getIcon(f)}</span>
                <span>${f}</span>
            </div>
        `).join('');
    }

    // Price & Calc
    let price = prop.priceVal;
    if (!price && prop.price) {
        // Cleaning string "£150 / night"
        const clean = prop.price.replace(/[^\d.]/g, '');
        if (clean) price = parseFloat(clean);
    }
    if (!price || isNaN(price)) price = 150;

    // Adjust if price was monthly (simple heuristic: > 1000 usually monthly)
    if (price > 1000) price = Math.round(price / 30);

    setText('price-per-night', `£${price}`);
    window.currentPropPrice = price;
    setupBookingCalc();

    // Map
    const mapFrame = document.getElementById('prop-map-frame');
    if (mapFrame) {
        const query = (prop.lat && prop.lng) ? `${prop.lat},${prop.lng}` : prop.location;
        mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
    }
}

function setupBookingCalc() {
    const checkin = document.getElementById('checkin');
    const checkout = document.getElementById('checkout');

    const calc = () => {
        if (!checkin || !checkout) return;
        if (!checkin.value || !checkout.value) return;

        const d1 = new Date(checkin.value);
        const d2 = new Date(checkout.value);
        const diffTime = d2 - d1;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays > 0) {
            const total = diffDays * window.currentPropPrice;
            const cleaning = 50;
            const service = Math.round(total * 0.12);
            const grandTotal = total + cleaning + service;

            setText('calc-nights', `£${window.currentPropPrice} x ${diffDays} nights`);
            setText('calc-total-nights', `£${total}`);
            setText('calc-cleaning', `£${cleaning}`);
            setText('calc-service', `£${service}`);
            setText('grand-total', `£${grandTotal}`);

            const details = document.getElementById('calc-details');
            if (details) details.style.display = 'block';
        }
    };

    if (checkin) checkin.addEventListener('change', calc);
    if (checkout) checkout.addEventListener('change', calc);
}

function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.innerText = txt;
}
function setHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}
function openGallery(idx) {
    alert("Full screen gallery: " + idx);
}
