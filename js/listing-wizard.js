/**
 * Zen Apart - Listing Wizard Logic
 * Handles multi-step form navigation and Firestore submission.
 */

const Wizard = {
    currentStep: 1,
    totalSteps: 4,

    init: function () {
        this.cacheDOM();
        this.bindEvents();
        this.updateUI();
    },

    cacheDOM: function () {
        this.form = document.getElementById('listing-form');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.submitBtn = document.getElementById('submitBtn');
        this.steps = document.querySelectorAll('.step');
        this.formSteps = document.querySelectorAll('.form-step');
        this.reviewContent = document.getElementById('review-content');
    },

    bindEvents: function () {
        this.nextBtn.addEventListener('click', () => this.nextStep());
        this.prevBtn.addEventListener('click', () => this.prevStep());
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    },

    updateUI: function () {
        // Show/Hide Steps
        this.formSteps.forEach(step => step.style.display = 'none');
        document.getElementById(`step-${this.currentStep}`).style.display = 'block';

        // Update Progress Bar
        this.steps.forEach(step => {
            const stepNum = parseInt(step.dataset.step);
            if (stepNum <= this.currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Update Buttons
        this.prevBtn.style.display = this.currentStep === 1 ? 'none' : 'inline-block';

        if (this.currentStep === this.totalSteps) {
            this.nextBtn.style.display = 'none';
            this.submitBtn.style.display = 'inline-block';
            this.populateReview();
        } else {
            this.nextBtn.style.display = 'inline-block';
            this.submitBtn.style.display = 'none';
        }
    },

    nextStep: function () {
        if (this.validateCurrentStep()) {
            this.currentStep++;
            this.updateUI();
        }
    },

    prevStep: function () {
        this.currentStep--;
        this.updateUI();
    },

    validateCurrentStep: function () {
        const currentStepEl = document.getElementById(`step-${this.currentStep}`);
        const inputs = currentStepEl.querySelectorAll('input, select, textarea');
        let isValid = true;

        inputs.forEach(input => {
            if (input.hasAttribute('required') && !input.value.trim()) {
                isValid = false;
                input.style.borderColor = 'red';
            } else {
                input.style.borderColor = '#ddd';
            }
        });

        if (!isValid) alert('Please fill in all required fields.');
        return isValid;
    },

    populateReview: function () {
        const formData = new FormData(this.form);
        let html = '<h4>Summary</h4><ul style="list-style:none; padding:0;">';

        for (let [key, value] of formData.entries()) {
            if (value && key !== 'image' && key !== 'image2') {
                html += `<li style="margin-bottom:5px;"><strong>${key.charAt(0).toUpperCase() + key.slice(1)}:</strong> ${value}</li>`;
            }
        }

        const img = formData.get('image');
        if (img) {
            html += `<li><img src="${img}" style="width:100%; max-width:200px; height:120px; object-fit:cover; margin-top:10px; border-radius:4px;"></li>`;
        }

        html += '</ul>';
        this.reviewContent.innerHTML = html;
    },

    handleSubmit: function (e) {
        e.preventDefault();

        const btn = this.submitBtn;
        btn.innerText = 'Submitting...';
        btn.disabled = true;

        const formData = new FormData(this.form);
        const data = {};
        formData.forEach((value, key) => data[key] = value);

        // Add metadata
        data.status = 'Pending';
        data.createdAt = new Date();
        data.id = Date.now(); // Simple ID generation

        // Save to Firestore
        if (window.db) {
            window.db.collection('pending_properties').add(data)
                .then(() => {
                    alert('Property Submitted Successfully! Waiting for Admin Approval.');
                    window.location.href = 'index.html';
                })
                .catch((error) => {
                    console.error("Error adding document: ", error);
                    alert('Error submitting property. Please try again.');
                    btn.innerText = 'Submit Property';
                    btn.disabled = false;
                });
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Wizard.init();
});
