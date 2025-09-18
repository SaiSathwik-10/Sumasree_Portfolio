// Interactive features and micro-interactions
class InteractionController {
    constructor() {
        this.isTouch = 'ontouchstart' in window;
        this.mousePosition = { x: 0, y: 0 };
        
        this.init();
    }

    init() {
        this.setupMouseTracking();
        this.setupCursorEffects();
        this.setupKeyboardNavigation();
        this.setupAccessibility();
        this.setupCustomCursor();
        this.setupMagneticButtons();
        this.setupTextAnimations();
        this.setupScrollProgress();
    }

    setupMouseTracking() {
        if (this.isTouch) return;

        document.addEventListener('mousemove', (e) => {
            this.mousePosition.x = e.clientX;
            this.mousePosition.y = e.clientY;
            
            this.updateCursor(e);
            this.updateParallaxElements(e);
        });
    }

    setupCursorEffects() {
        if (this.isTouch) return;

        // Create custom cursor
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        cursor.innerHTML = '<div class="cursor-inner"></div>';
        document.body.appendChild(cursor);

        const style = document.createElement('style');
        style.textContent = `
            .custom-cursor {
                position: fixed;
                top: 0;
                left: 0;
                width: 20px;
                height: 20px;
                pointer-events: none;
                z-index: 9999;
                mix-blend-mode: difference;
                transition: transform 0.1s ease;
            }
            
            .cursor-inner {
                width: 100%;
                height: 100%;
                background: #00D4FF;
                border-radius: 50%;
                transform: scale(1);
                transition: transform 0.2s ease;
            }
            
            .custom-cursor.hover {
                transform: scale(1.5);
            }
            
            .custom-cursor.click {
                transform: scale(0.8);
            }
            
            body {
                cursor: none;
            }
            
            a, button, .clickable {
                cursor: none;
            }
        `;
        document.head.appendChild(style);

        // Interactive elements
        const interactiveElements = document.querySelectorAll('a, button, .btn, .clickable');
        
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                cursor.classList.add('hover');
            });
            
            element.addEventListener('mouseleave', () => {
                cursor.classList.remove('hover');
            });
            
            element.addEventListener('mousedown', () => {
                cursor.classList.add('click');
            });
            
            element.addEventListener('mouseup', () => {
                cursor.classList.remove('click');
            });
        });
    }

    updateCursor(e) {
        const cursor = document.querySelector('.custom-cursor');
        if (!cursor) return;

        cursor.style.transform = `translate(${e.clientX - 10}px, ${e.clientY - 10}px)`;
    }

    updateParallaxElements(e) {
        const parallaxElements = document.querySelectorAll('[data-mouse-parallax]');
        
        parallaxElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            const deltaX = (e.clientX - centerX) * 0.02;
            const deltaY = (e.clientY - centerY) * 0.02;
            
            element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        });
    }

    setupKeyboardNavigation() {
        // Enhanced keyboard navigation
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });

        // Add focus indicators
        document.addEventListener('keyup', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
    }

    handleKeyboardNavigation(e) {
        const focusableElements = document.querySelectorAll(
            'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        
        const currentIndex = Array.from(focusableElements).indexOf(document.activeElement);
        
        switch (e.key) {
            case 'Escape':
                // Close any open modals or menus
                this.closeAllModals();
                break;
                
            case 'Enter':
                // Handle enter key on focused elements
                if (document.activeElement && document.activeElement.click) {
                    document.activeElement.click();
                }
                break;
                
            case 'ArrowUp':
            case 'ArrowDown':
                // Navigate through sections
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.navigateToNextSection(e.key === 'ArrowUp' ? -1 : 1);
                }
                break;
        }
    }

    navigateToNextSection(direction) {
        const sections = document.querySelectorAll('section[id]');
        const currentSection = this.getCurrentSection();
        const currentIndex = Array.from(sections).indexOf(currentSection);
        const nextIndex = Math.max(0, Math.min(sections.length - 1, currentIndex + direction));
        
        if (sections[nextIndex]) {
            sections[nextIndex].scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    getCurrentSection() {
        const sections = document.querySelectorAll('section[id]');
        const scrollY = window.scrollY;
        
        for (let section of sections) {
            const rect = section.getBoundingClientRect();
            if (rect.top <= 100 && rect.bottom > 100) {
                return section;
            }
        }
        
        return sections[0];
    }

    setupAccessibility() {
        // Add ARIA labels and roles where missing
        this.enhanceAccessibility();
        
        // Setup focus management
        this.setupFocusManagement();
        
        // Setup screen reader announcements
        this.setupScreenReaderAnnouncements();
    }

    enhanceAccessibility() {
        // Add missing alt texts
        const images = document.querySelectorAll('img:not([alt])');
        images.forEach((img, index) => {
            img.alt = `Image ${index + 1}`;
        });

        // Add ARIA labels to buttons without text
        const buttons = document.querySelectorAll('button:not([aria-label]):empty');
        buttons.forEach(button => {
            button.setAttribute('aria-label', 'Button');
        });

        // Improve form accessibility
        const formInputs = document.querySelectorAll('input, textarea, select');
        formInputs.forEach(input => {
            if (!input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
                const label = document.querySelector(`label[for="${input.id}"]`);
                if (label) {
                    input.setAttribute('aria-labelledby', label.id || `label-${input.id}`);
                    if (!label.id) {
                        label.id = `label-${input.id}`;
                    }
                }
            }
        });
    }

    setupFocusManagement() {
        // Focus trap for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                const modal = document.querySelector('.modal-overlay.active');
                if (modal) {
                    this.trapFocus(e, modal);
                }
            }
        });
    }

    trapFocus(e, container) {
        const focusableElements = container.querySelectorAll(
            'a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    setupScreenReaderAnnouncements() {
        // Create live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            border: 0;
        `;
        document.body.appendChild(liveRegion);
        
        this.liveRegion = liveRegion;
    }

    announce(message, priority = 'polite') {
        if (!this.liveRegion) return;
        
        this.liveRegion.setAttribute('aria-live', priority);
        this.liveRegion.textContent = message;
        
        // Clear after announcement
        setTimeout(() => {
            this.liveRegion.textContent = '';
        }, 1000);
    }

    setupCustomCursor() {
        if (this.isTouch) return;

        const cursor = document.querySelector('.custom-cursor');
        if (!cursor) return;

        // Magnetic effect for buttons
        const magneticElements = document.querySelectorAll('.btn, .nav-link');
        
        magneticElements.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.activateMagneticEffect(e.target, cursor);
            });
            
            element.addEventListener('mouseleave', (e) => {
                this.deactivateMagneticEffect(e.target, cursor);
            });
        });
    }

    activateMagneticEffect(element, cursor) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const mouseMoveHandler = (e) => {
            const deltaX = (e.clientX - centerX) * 0.3;
            const deltaY = (e.clientY - centerY) * 0.3;
            
            element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        };
        
        element.addEventListener('mousemove', mouseMoveHandler);
        element._mouseMoveHandler = mouseMoveHandler;
    }

    deactivateMagneticEffect(element, cursor) {
        element.style.transform = '';
        
        if (element._mouseMoveHandler) {
            element.removeEventListener('mousemove', element._mouseMoveHandler);
            delete element._mouseMoveHandler;
        }
    }

    setupMagneticButtons() {
        const magneticButtons = document.querySelectorAll('.btn-primary, .social-link');
        
        magneticButtons.forEach(button => {
            button.addEventListener('mousemove', (e) => {
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                button.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = '';
            });
        });
    }

    setupTextAnimations() {
        // Typing animation for specific text elements
        const typeElements = document.querySelectorAll('[data-type-animation]');
        
        typeElements.forEach((element, index) => {
            setTimeout(() => {
                this.typeText(element);
            }, index * 500);
        });

        // Text reveal on scroll
        const revealElements = document.querySelectorAll('[data-text-reveal]');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.revealText(entry.target);
                }
            });
        }, { threshold: 0.1 });

        revealElements.forEach(el => observer.observe(el));
    }

    typeText(element) {
        const text = element.textContent;
        const speed = parseInt(element.dataset.typeSpeed) || 50;
        
        element.textContent = '';
        element.style.borderRight = '2px solid #00D4FF';
        
        let i = 0;
        const type = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else {
                // Blinking cursor
                setInterval(() => {
                    element.style.borderRight = element.style.borderRight === 'none' 
                        ? '2px solid #00D4FF' 
                        : 'none';
                }, 500);
            }
        };
        
        type();
    }

    revealText(element) {
        const text = element.textContent;
        const words = text.split(' ');
        
        element.innerHTML = words.map(word => 
            `<span class="word-reveal" style="opacity: 0; transform: translateY(20px);">${word}</span>`
        ).join(' ');
        
        const wordSpans = element.querySelectorAll('.word-reveal');
        
        wordSpans.forEach((span, index) => {
            setTimeout(() => {
                span.style.transition = 'all 0.6s ease';
                span.style.opacity = '1';
                span.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    setupScrollProgress() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(90deg, #00D4FF, #00FF88);
            z-index: 9999;
            transition: width 0.3s ease;
        `;
        document.body.appendChild(progressBar);

        window.addEventListener('scroll', () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = (scrollTop / docHeight) * 100;
            
            progressBar.style.width = `${Math.min(100, Math.max(0, scrollPercent))}%`;
        });
    }

    // Modal and dialog management
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        
        // Focus first focusable element
        const firstFocusable = modal.querySelector('button, input, textarea, select, a');
        if (firstFocusable) {
            setTimeout(() => firstFocusable.focus(), 100);
        }
        
        this.announce(`${modalId} dialog opened`);
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        
        this.announce(`${modalId} dialog closed`);
    }

    closeAllModals() {
        const modals = document.querySelectorAll('.modal-overlay.active');
        modals.forEach(modal => {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
        });
    }

    // Device-specific optimizations
    optimizeForDevice() {
        const isMobile = window.innerWidth < 768;
        const isHighDPI = window.devicePixelRatio > 1;
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (isMobile) {
            document.body.classList.add('mobile-device');
            this.optimizeForMobile();
        }
        
        if (isHighDPI) {
            document.body.classList.add('high-dpi');
        }
        
        if (prefersReducedMotion) {
            document.body.classList.add('reduced-motion');
        }
    }

    optimizeForMobile() {
        // Disable hover effects on mobile
        const hoverElements = document.querySelectorAll('[data-hover]');
        hoverElements.forEach(element => {
            element.style.transition = 'none';
        });
        
        // Optimize touch interactions
        document.addEventListener('touchstart', () => {}, { passive: true });
        document.addEventListener('touchmove', () => {}, { passive: true });
    }

    // Cleanup
    destroy() {
        // Remove custom cursor
        const cursor = document.querySelector('.custom-cursor');
        if (cursor) cursor.remove();
        
        // Remove scroll progress
        const progress = document.querySelector('.scroll-progress');
        if (progress) progress.remove();
        
        // Remove live region
        if (this.liveRegion) this.liveRegion.remove();
    }
}

// Initialize interaction controller
const interactionController = new InteractionController();
interactionController.optimizeForDevice();

// Handle device orientation changes
window.addEventListener('orientationchange', () => {
    setTimeout(() => {
        interactionController.optimizeForDevice();
    }, 100);
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InteractionController;
}