
/**
 * Zen Apart - Lead Generation & Automation
 * Handles form submissions, validations, and analytics tracking.
 */

const LeadGen = {
    // Collection Reference
    collectionName: 'inquiries',

    /**
     * Initialize listeners for forms and buttons
     */
    init: function () {
        console.log("LeadGen Initialized");
        this.addGlobalWhatsAppButton();
        this.attachFormListeners();
        this.initBooking();
    },

    /**
     * Booking System Logic
     */
    initBooking: function () {
        const bookingForm = document.getElementById('booking-form');
        if (!bookingForm) return;

        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const date = document.getElementById('visit-date').value;
            const time = document.getElementById('visit-time').value;
            const urlParams = new URLSearchParams(window.location.search);
            const propId = urlParams.get('id') || 'Unknown';
            const title = document.title;

            // Save to Firestore
            if (window.db) {
                window.db.collection('inquiries').add({
                    type: 'Booking',
                    date: date,
                    time: time,
                    propertyId: propId,
                    propertyTitle: title,
                    status: 'New',
                    createdAt: new Date(),
                    source: 'Booking Form'
                }).then(() => {
                    alert(`Booking Request Sent for ${date} at ${time}! We will confirm shortly.`);
                    bookingForm.reset();
                });
            } else {
                // Fallback to WhatsApp
                const text = `Hi, I would like to book a viewing for Prop ID: ${propId} on ${date} at ${time}.`;
                window.open(`https://wa.me/919389449356?text=${encodeURIComponent(text)}`, '_blank');
            }
        });
    },

    /**
     * Add Floating WhatsApp Button Programmatically (to ensure it's on all pages that load this script)
     */
    addGlobalWhatsAppButton: function () {
        if (document.getElementById('floating-whatsapp')) return;

        const btn = document.createElement('a');
        btn.id = 'floating-whatsapp';
        btn.href = 'https://wa.me/919389449356?text=Hi,%20I%20am%20interested%20in%20Zen%20Apart%20properties.';
        btn.target = '_blank';
        btn.className = 'floating-whatsapp';
        btn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="white">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
            </svg>
        `;
        document.body.appendChild(btn);

        // Tracking
        btn.addEventListener('click', () => {
            this.trackEvent('whatsapp_click', { source: 'floating_button' });
        });
    },

    /**
     * Attach submission handlers to known forms
     */
    attachFormListeners: function () {
        // Global Enquiry Form
        const forms = document.querySelectorAll('form[id$="enquiry-form"]'); // Matches enquiry-form, contact-enquiry-form etc.
        forms.forEach(form => {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e, form));
        });
    },

    handleFormSubmit: function (e, form) {
        // We let the Default EmailJS handler in main.js run? 
        // Or we intercept, save to Firestore, THEN allow main.js?
        // Actually main.js uses preventDefault. 
        // We should integrate here.

        // Strategy: We will listen, grab data, save to Firestore asynchronously.
        // We won't block the existing logic unless we rewrite main.js logic.
        // For now, let's just "Shadow" track it.

        const formData = new FormData(form);
        const data = {
            name: formData.get('name') || form.querySelector('[name="name"]').value,
            email: formData.get('email') || form.querySelector('[name="email"]').value,
            phone: formData.get('phone') || form.querySelector('[name="phone"]').value,
            message: formData.get('message') || form.querySelector('[name="message"]').value,
            propertyId: formData.get('propertyId') || 'General', // Hidden field
            source: 'web_form',
            status: 'New',
            createdAt: new Date()
        };

        // Basic Validation
        if (!this.validateEmail(data.email)) {
            alert("Please enter a valid email address.");
            e.preventDefault(); // Stop main.js
            e.stopImmediatePropagation();
            return;
        }

        // Save to Firestore
        if (window.db) {
            window.db.collection(this.collectionName).add(data)
                .then(docRef => {
                    console.log("Lead saved with ID: ", docRef.id);
                })
                .catch(error => {
                    console.error("Error adding lead: ", error);
                });
        }
    },

    validateEmail: function (email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    trackEvent: function (eventName, details) {
        console.log(`Track: ${eventName}`, details);
        // Future: GA4 or db analytics
        if (window.db) {
            window.db.collection('analytics').add({
                event: eventName,
                details: details,
                timestamp: new Date()
            });
        }
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    LeadGen.init();
});
