// Core Elements
const canvas = document.getElementById('shoe-canvas');
const ctx = canvas.getContext('2d');
const loader = document.getElementById('loader');
const loaderText = document.getElementById('loader-text');

// Layout Elements
const mainNav = document.getElementById('main-nav');
const canvasWrapper = document.getElementById('canvas-wrapper');
const contentSections = document.getElementById('content-sections');
const uiLayer = document.getElementById('ui-layer');

// Phase Elements
const heroPhase = document.getElementById('hero-phase');
const featuresPhase = document.getElementById('features-phase');
const heroHeadlineLines = document.querySelectorAll('#hero-headline span');
const heroBadge = document.getElementById('hero-badge');
const heroDesc = document.getElementById('hero-desc');
const heroCta = document.querySelector('#hero-desc + div');
const heroBullets = document.getElementById('hero-bullets');

// Modal Elements
const loginModal = document.getElementById('login-modal');
const modalOverlay = document.querySelector('.modal-overlay');
const modalContent = document.querySelector('.modal-content');
const errorMsg = document.getElementById('error-msg');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
let isSignupMode = false;

// Scroll Animation Configuration
const frameCount = 90;
const images = [];
let loadedImages = 0;
let currentProgress = 0;
let targetProgress = 0;
const ease = 0.035; 

// Generate frame paths
const currentFrame = index => (
    `frames/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`
);

function drawImageScaled(img, ctx) {
    if(canvas.width === 0 || canvas.height === 0) return;
    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    const ratio = Math.max(hRatio, vRatio); 
    const centerShift_x = (canvas.width - img.width * ratio) / 2;
    const centerShift_y = (canvas.height - img.height * ratio) / 2;
    
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, img.width, img.height,
                  centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
}

function preloadImages() {
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        img.onload = () => {
            loadedImages++;
            loaderText.innerText = `Loading Assets ${Math.floor((loadedImages/frameCount)*100)}%`;
            if (loadedImages === frameCount) init();
        };
        img.onerror = () => {
            loadedImages++;
            if (loadedImages === frameCount) init();
        };
        images.push(img);
    }
}

function init() {
    // Hide loader smoothly
    loader.style.opacity = '0';
    setTimeout(() => {
        loader.style.display = 'none';
        // Reveal navbar
        mainNav.style.transform = 'translateY(0)';
        mainNav.style.opacity = '1';
    }, 700);

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    requestAnimationFrame(update);
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const frameIndex = Math.min(frameCount - 1, Math.floor(currentProgress * (frameCount - 1)));
    if(images[frameIndex]) drawImageScaled(images[frameIndex], ctx);
}

// Math Utility
function mapRange(value, inMin, inMax, outMin, outMax) {
    value = Math.max(inMin, Math.min(value, inMax));
    return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
}

function updateUI(progress) {
    // Reveal Hero Badge
    if (heroBadge) {
        heroBadge.style.opacity = mapRange(progress, 0.02, 0.1, 0, 1);
        heroBadge.style.transform = `translateY(${mapRange(progress, 0.02, 0.1, 20, 0)}px)`;
    }

    // Reveal Headline
    if(heroHeadlineLines[0]) {
        heroHeadlineLines[0].style.opacity = mapRange(progress, 0.05, 0.15, 0, 1);
        heroHeadlineLines[0].style.transform = `translateY(${mapRange(progress, 0.05, 0.15, 20, 0)}px)`;
    }
    if(heroHeadlineLines[1]) {
        heroHeadlineLines[1].style.opacity = mapRange(progress, 0.08, 0.18, 0, 1);
        heroHeadlineLines[1].style.transform = `translateY(${mapRange(progress, 0.08, 0.18, 20, 0)}px)`;
    }

    // Reveal Desc & CTA
    if (heroDesc) {
        heroDesc.style.opacity = mapRange(progress, 0.1, 0.2, 0, 1);
        heroDesc.style.transform = `translateY(${mapRange(progress, 0.1, 0.2, 20, 0)}px)`;
    }
    if (heroCta) {
        heroCta.style.opacity = mapRange(progress, 0.15, 0.25, 0, 1);
        heroCta.style.transform = `translateY(${mapRange(progress, 0.15, 0.25, 20, 0)}px)`;
    }

    // Reveal Bullets
    if (heroBullets) {
        heroBullets.style.opacity = mapRange(progress, 0.2, 0.3, 0, 1);
    }

    // --- PHASE TRANSITIONS ---

    // Fade out Phase 1 (Hero)
    if (heroPhase) {
        const heroPhaseOpacity = mapRange(progress, 0.35, 0.45, 1, 0);
        const heroPhaseY = mapRange(progress, 0.35, 0.45, 0, -40);
        heroPhase.style.opacity = heroPhaseOpacity;
        heroPhase.style.transform = `translateY(${heroPhaseY}px)`;
        heroPhase.style.pointerEvents = progress > 0.4 ? 'none' : 'auto';
    }

    // Fade in Phase 2 (Features)
    if (featuresPhase) {
        const featuresOpacity = mapRange(progress, 0.45, 0.55, 0, 1);
        const featuresY = mapRange(progress, 0.45, 0.55, 40, 0);
        featuresPhase.style.opacity = featuresOpacity;
        featuresPhase.style.transform = `translateY(${featuresY}px)`;
        featuresPhase.style.pointerEvents = progress > 0.45 ? 'auto' : 'none';
    }
}

function update() {
    const scrollY = window.scrollY;
    // The canvas animation spans exactly 400vh
    const scrollTrackHeight = window.innerHeight * 4; 
    
    // Target progress for the canvas (clamps at 1)
    targetProgress = Math.max(0, Math.min(1, scrollY / scrollTrackHeight));
    currentProgress += (targetProgress - currentProgress) * ease;
    
    // Draw canvas frame with crossfade interpolation for buttery smooth continuous motion
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const exactFrame = currentProgress * (frameCount - 1);
    const frameIndex1 = Math.floor(exactFrame);
    const frameIndex2 = Math.min(frameCount - 1, frameIndex1 + 1);
    const blend = exactFrame - frameIndex1;

    if (images[frameIndex1]) {
        ctx.globalAlpha = 1;
        drawImageScaled(images[frameIndex1], ctx);
        
        if (blend > 0.005 && images[frameIndex2]) {
            ctx.globalAlpha = blend;
            drawImageScaled(images[frameIndex2], ctx);
        }
        ctx.globalAlpha = 1; // reset for next frame
    }
    
    // Sync UI to progress
    updateUI(currentProgress);

    // Fade out canvas and slide it up (parallax) when moving into normal sections
    const transitionStart = scrollTrackHeight - window.innerHeight;
    if (scrollY > transitionStart) {
        const fadeOut = mapRange(scrollY, transitionStart, scrollTrackHeight, 1, 0);
        const parallaxY = mapRange(scrollY, transitionStart, scrollTrackHeight, 0, -150);
        canvasWrapper.style.opacity = fadeOut;
        canvasWrapper.style.transform = `translateY(${parallaxY}px)`;
        if(uiLayer) {
            uiLayer.style.opacity = fadeOut;
            uiLayer.style.transform = `translateY(${parallaxY}px)`;
        }
        contentSections.style.opacity = mapRange(scrollY, transitionStart, scrollTrackHeight + 200, 0, 1);
    } else {
        canvasWrapper.style.opacity = 1;
        canvasWrapper.style.transform = `translateY(0px)`;
        if(uiLayer) {
            uiLayer.style.opacity = 1;
            uiLayer.style.transform = `translateY(0px)`;
        }
        contentSections.style.opacity = 0;
    }

    // Navbar Scrolled State
    if (scrollY > 50) {
        mainNav.querySelector('div').classList.replace('bg-neutral-900/40', 'bg-neutral-950/80');
    } else {
        mainNav.querySelector('div').classList.replace('bg-neutral-950/80', 'bg-neutral-900/40');
    }
    
    requestAnimationFrame(update);
}

// --- Modal Logic ---

function openModal() {
    loginModal.classList.remove('hidden');
    loginModal.classList.add('flex');
    // Small delay to allow display:flex to apply before transition
    requestAnimationFrame(() => {
        modalOverlay.classList.remove('opacity-0');
        modalOverlay.classList.add('opacity-100');
        modalContent.classList.remove('opacity-0', 'scale-95', 'translate-y-4');
        modalContent.classList.add('opacity-100', 'scale-100', 'translate-y-0');
    });
}

function closeModal() {
    modalOverlay.classList.remove('opacity-100');
    modalOverlay.classList.add('opacity-0');
    modalContent.classList.remove('opacity-100', 'scale-100', 'translate-y-0');
    modalContent.classList.add('opacity-0', 'scale-95', 'translate-y-4');
    
    setTimeout(() => {
        loginModal.classList.add('hidden');
        loginModal.classList.remove('flex');
        errorMsg.classList.add('hidden');
    }, 400); // Matches CSS transition duration
}

function toggleSignup(e) {
    e.preventDefault();
    isSignupMode = !isSignupMode;
    const btn = document.querySelector('#login-form button[type="submit"]');
    
    if (isSignupMode) {
        modalTitle.innerText = "Create Account";
        modalSubtitle.innerText = "Join Verdant and elevate your game.";
        btn.innerText = "Sign Up";
        e.target.innerText = "Sign In instead";
        e.target.previousSibling.textContent = "Already have an account? ";
    } else {
        modalTitle.innerText = "Welcome Back";
        modalSubtitle.innerText = "Enter your details to access your account.";
        btn.innerText = "Sign In";
        e.target.innerText = "Create Account";
        e.target.previousSibling.textContent = "Don't have an account? ";
    }
    errorMsg.classList.add('hidden');
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Simulate validation error for premium feel
    if (password.length < 6) {
        errorMsg.innerText = "Password must be at least 6 characters.";
        errorMsg.classList.remove('hidden');
        // Shake animation
        modalContent.style.transform = 'translateX(-10px)';
        setTimeout(() => modalContent.style.transform = 'translateX(10px)', 100);
        setTimeout(() => modalContent.style.transform = 'translateX(-10px)', 200);
        setTimeout(() => modalContent.style.transform = 'translateX(0)', 300);
    } else {
        errorMsg.classList.add('hidden');
        const btn = document.querySelector('#login-form button[type="submit"]');
        const originalText = btn.innerText;
        btn.innerText = "Processing...";
        btn.classList.add('animate-pulse');
        
        setTimeout(() => {
            btn.innerText = "Success!";
            btn.classList.remove('animate-pulse');
            btn.classList.replace('from-teal-400', 'from-emerald-400');
            btn.classList.replace('to-cyan-500', 'to-teal-500');
            
            setTimeout(() => {
                closeModal();
                // Reset button state
                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.classList.replace('from-emerald-400', 'from-teal-400');
                    btn.classList.replace('to-teal-500', 'to-cyan-500');
                    document.getElementById('login-form').reset();
                }, 400);
            }, 1000);
        }, 1500);
    }
}

// Start loading
preloadImages();
