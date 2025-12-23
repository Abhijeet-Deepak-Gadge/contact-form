// Contact Form JavaScript with Formspree Integration

class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.submitText = document.getElementById('submitText');
        this.loadingText = document.getElementById('loadingText');
        this.successMessage = document.getElementById('successMessage');
        this.errorMessage = document.getElementById('errorMessage');
        
        // Formspree form ID - Replace with your actual Formspree form ID
        this.formspreeEndpoint = 'https://formspree.io/f/mdanykkv';
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Add input event listeners for real-time validation feedback
        const inputs = this.form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove any existing error styling
        this.clearFieldError(field);

        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required.';
        } else if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address.';
            }
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    showFieldError(field, message) {
        field.classList.add('border-red-500', 'focus:ring-red-500');
        
        // Create or update error message element
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('p');
            errorElement.className = 'field-error text-red-500 text-sm mt-1';
            field.parentNode.appendChild(errorElement);
        }
        errorElement.textContent = message;
    }

    clearFieldError(field) {
        field.classList.remove('border-red-500', 'focus:ring-red-500');
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    validateForm() {
        const requiredFields = this.form.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    async handleSubmit(e) {
        e.preventDefault();

        // Check honeypot field
        const honeypot = this.form.querySelector('#website').value;
        if (honeypot) {
            // Silently fail if honeypot is filled (likely spam)
            this.showSuccessMessage();
            return;
        }

        // Validate form
        if (!this.validateForm()) {
            return;
        }

        // Show loading state
        this.setLoadingState(true);

        try {
            // Prepare form data
            const formData = new FormData(this.form);
            const data = Object.fromEntries(formData.entries());

            // Remove honeypot field from submission
            delete data.website;

            // Submit to Formspree
            const response = await fetch(this.formspreeEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                this.showSuccessMessage();
                this.form.reset();
            } else {
                throw new Error('Submission failed');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            this.showErrorMessage();
        } finally {
            this.setLoadingState(false);
        }
    }

    setLoadingState(isLoading) {
        if (isLoading) {
            this.submitBtn.disabled = true;
            this.submitText.classList.add('hidden');
            this.loadingText.classList.remove('hidden');
            this.submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
        } else {
            this.submitBtn.disabled = false;
            this.submitText.classList.remove('hidden');
            this.loadingText.classList.add('hidden');
            this.submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
        }
    }

    showSuccessMessage() {
        this.hideAllMessages();
        this.successMessage.classList.remove('hidden');
        
        // Auto-hide success message after 5 seconds
        setTimeout(() => {
            this.successMessage.classList.add('hidden');
        }, 5000);
    }

    showErrorMessage() {
        this.hideAllMessages();
        this.errorMessage.classList.remove('hidden');
        
        // Auto-hide error message after 8 seconds
        setTimeout(() => {
            this.errorMessage.classList.add('hidden');
        }, 8000);
    }

    hideAllMessages() {
        this.successMessage.classList.add('hidden');
        this.errorMessage.classList.add('hidden');
    }
}

// Accessibility enhancements
document.addEventListener('DOMContentLoaded', function() {
    // Add keyboard navigation support
    const form = document.getElementById('contactForm');
    const inputs = form.querySelectorAll('input, textarea, button');
    
    inputs.forEach((input, index) => {
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Tab') {
                // Normal tab behavior is handled by browser
                return;
            }
            
            if (e.key === 'Enter' && input.tagName !== 'BUTTON') {
                e.preventDefault();
                const nextInput = inputs[index + 1];
                if (nextInput) {
                    nextInput.focus();
                }
            }
        });
    });

    // Add focus management for better UX
    const formContainer = document.querySelector('section');
    if (formContainer) {
        formContainer.addEventListener('click', function(e) {
            if (e.target.classList.contains('bg-white')) {
                const firstInput = form.querySelector('input:not([type="hidden"]):not([type="text"])');
                if (firstInput) {
                    firstInput.focus();
                }
            }
        });
    }
});

// Initialize the contact form when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new ContactForm();
});