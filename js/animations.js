// Animation controller
class AnimationController {
    constructor() {
        this.animations = new Map();
        this.rafId = null;
        this.isRunning = false;
        
        this.init();
    }

    init() {
        this.setupParallax();
        this.setupFloatingElements();
        this.setupHoverEffects();
        this.setupCounters();
    }

    setupParallax() {
        const parallaxElements = document.querySelectorAll('.parallax');
        
        if (parallaxElements.length === 0) return;

        const handleParallax = () => {
            const scrollY = window.pageYOffset;
            
            parallaxElements.forEach((element, index) => {
                const speed = element.dataset.speed || 0.5;
                const yPos = -(scrollY * speed);
                element.style.transform = `translate3d(0, ${yPos}px, 0)`;
            });
        };

        window.addEventListener('scroll', utils.throttle(handleParallax, 16));
    }

    setupFloatingElements() {
        const floatingElements = document.querySelectorAll('.floating-card, .tech-orbit');
        
        floatingElements.forEach((element, index) => {
            this.addFloatingAnimation(element, {
                amplitude: 10,
                frequency: 0.002,
                offset: index * Math.PI / 3
            });
        });

        this.startAnimationLoop();
    }

    addFloatingAnimation(element, options = {}) {
        const config = {
            amplitude: options.amplitude || 10,
            frequency: options.frequency || 0.001,
            offset: options.offset || 0,
            direction: options.direction || 'y'
        };

        this.animations.set(element, {
            type: 'floating',
            config,
            startTime: Date.now()
        });
    }

    startAnimationLoop() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        
        const animate = () => {
            const currentTime = Date.now();
            
            this.animations.forEach((animation, element) => {
                if (animation.type === 'floating') {
                    const { config, startTime } = animation;
                    const elapsed = currentTime - startTime;
                    const value = Math.sin(elapsed * config.frequency + config.offset) * config.amplitude;
                    
                    if (config.direction === 'y') {
                        element.style.transform = `translateY(${value}px)`;
                    } else if (config.direction === 'x') {
                        element.style.transform = `translateX(${value}px)`;
                    }
                }
            });
            
            this.rafId = requestAnimationFrame(animate);
        };
        
        animate();
    }

    stopAnimationLoop() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
            this.isRunning = false;
        }
    }

    setupHoverEffects() {
        // Card hover effects
        const cards = document.querySelectorAll('.project-card, .education-card, .certifications-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', (e) => {
                this.animateCardHover(e.target, true);
            });
            
            card.addEventListener('mouseleave', (e) => {
                this.animateCardHover(e.target, false);
            });
        });

        // Button ripple effects
        const buttons = document.querySelectorAll('.btn');
        
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.createRippleEffect(e);
            });
        });

        // Skill bar hover effects
        const skillItems = document.querySelectorAll('.skill-item');
        
        skillItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                const progressBar = item.querySelector('.skill-progress');
                if (progressBar) {
                    progressBar.style.boxShadow = '0 0 15px rgba(0, 212, 255, 0.5)';
                }
            });
            
            item.addEventListener('mouseleave', () => {
                const progressBar = item.querySelector('.skill-progress');
                if (progressBar) {
                    progressBar.style.boxShadow = 'none';
                }
            });
        });
    }

    animateCardHover(card, isHovering) {
        const duration = 300;
        
        if (isHovering) {
            card.style.transition = `all ${duration}ms ease`;
            card.style.transform = 'translateY(-8px) scale(1.02)';
            card.style.boxShadow = '0 25px 50px rgba(0, 212, 255, 0.15)';
            
            // Animate card content
            const cardContent = card.querySelectorAll('h3, p, .tech-tag');
            cardContent.forEach((element, index) => {
                setTimeout(() => {
                    element.style.transition = 'transform 200ms ease';
                    element.style.transform = 'translateX(5px)';
                }, index * 50);
            });
        } else {
            card.style.transform = 'translateY(0) scale(1)';
            card.style.boxShadow = 'none';
            
            const cardContent = card.querySelectorAll('h3, p, .tech-tag');
            cardContent.forEach(element => {
                element.style.transform = 'translateX(0)';
            });
        }
    }

    createRippleEffect(event) {
        const button = event.currentTarget;
        const ripple = document.createElement('div');
        
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            width: 4px;
            height: 4px;
            left: ${x}px;
            top: ${y}px;
            transform: translate(-50%, -50%);
            pointer-events: none;
            animation: ripple 600ms ease-out;
        `;
        
        // Add ripple keyframe if it doesn't exist
        if (!document.querySelector('#ripple-keyframe')) {
            const style = document.createElement('style');
            style.id = 'ripple-keyframe';
            style.textContent = `
                @keyframes ripple {
                    to {
                        width: 200px;
                        height: 200px;
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    setupCounters() {
        const counters = document.querySelectorAll('.highlight-number, .metric-value');
        
        const animateCounter = (element, target, duration = 2000) => {
            const start = 0;
            const increment = target / (duration / 16);
            let current = start;
            
            const timer = setInterval(() => {
                current += increment;
                
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                
                // Format based on content
                if (element.textContent.includes('+')) {
                    element.textContent = Math.floor(current) + '+';
                } else if (element.textContent.includes('%')) {
                    element.textContent = Math.floor(current) + '%';
                } else if (element.textContent.includes('s')) {
                    element.textContent = '<' + Math.floor(current) + 's';
                } else if (element.textContent.includes('Mbps')) {
                    element.textContent = Math.floor(current) + 'Mbps';
                } else if (element.textContent.includes('/')) {
                    element.textContent = Math.floor(current) + '/7';
                } else {
                    element.textContent = Math.floor(current);
                }
            }, 16);
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    const text = element.textContent;
                    const target = parseInt(text.replace(/\D/g, '')) || 0;
                    
                    if (target > 0) {
                        animateCounter(element, target);
                        observer.unobserve(element);
                    }
                }
            });
        }, { threshold: 0.7 });

        counters.forEach(counter => observer.observe(counter));
    }

    // Page transition effects
    pageTransition(targetUrl) {
        const overlay = document.createElement('div');
        overlay.className = 'page-transition-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(45deg, #0A0A0F, #111118);
            z-index: 9999;
            opacity: 0;
            transition: opacity 300ms ease;
        `;
        
        document.body.appendChild(overlay);
        
        setTimeout(() => {
            overlay.style.opacity = '1';
        }, 10);
        
        setTimeout(() => {
            if (targetUrl) {
                window.location.href = targetUrl;
            } else {
                overlay.style.opacity = '0';
                setTimeout(() => {
                    overlay.remove();
                }, 300);
            }
        }, 300);
    }

    // Scroll-triggered animations
    setupScrollTriggers() {
        const triggerElements = document.querySelectorAll('[data-scroll-trigger]');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const trigger = entry.target.dataset.scrollTrigger;
                    this.handleScrollTrigger(trigger, entry.target);
                }
            });
        }, { 
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        });

        triggerElements.forEach(el => observer.observe(el));
    }

    handleScrollTrigger(trigger, element) {
        switch (trigger) {
            case 'fadeInUp':
                element.classList.add('fade-in-up', 'animate');
                break;
            case 'scaleIn':
                element.classList.add('scale-in', 'animate');
                break;
            case 'slideInLeft':
                element.classList.add('fade-in-left', 'animate');
                break;
            case 'slideInRight':
                element.classList.add('fade-in-right', 'animate');
                break;
            default:
                console.warn('Unknown scroll trigger:', trigger);
        }
    }

    // Performance monitoring
    monitorPerformance() {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const checkFPS = () => {
            frameCount++;
            const currentTime = performance.now();
            
            if (currentTime - lastTime >= 1000) {
                const fps = Math.round(frameCount * 1000 / (currentTime - lastTime));
                
                if (fps < 30) {
                    console.warn('Low FPS detected:', fps);
                    this.reduceAnimations();
                }
                
                frameCount = 0;
                lastTime = currentTime;
            }
            
            requestAnimationFrame(checkFPS);
        };
        
        checkFPS();
    }

    reduceAnimations() {
        // Disable non-essential animations for better performance
        document.body.classList.add('reduced-animations');
        
        // Stop floating animations
        this.stopAnimationLoop();
        
        console.log('Animations reduced for better performance');
    }

    // Clean up
    destroy() {
        this.stopAnimationLoop();
        this.animations.clear();
        
        // Remove event listeners
        window.removeEventListener('scroll', this.handleParallax);
    }
}

// Initialize animation controller
const animationController = new AnimationController();

// Handle visibility change to pause animations when tab is not active
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        animationController.stopAnimationLoop();
    } else {
        animationController.startAnimationLoop();
    }
});

// Performance monitoring in development
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    animationController.monitorPerformance();
}

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationController;
}