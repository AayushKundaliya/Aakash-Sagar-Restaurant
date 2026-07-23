document.addEventListener('DOMContentLoaded', function() {
    const isMobile = window.innerWidth <= 768;
    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);
    
    // Get all elements
    const ingredients = [
        document.getElementById('ingOnion'),
        document.getElementById('ingTomato'),
        document.getElementById('ingCapsicum'),
        document.getElementById('ingButter'),
        document.getElementById('ingPav'),
        document.getElementById('ingCoriander')
    ].filter(el => el);
    
    const blastFlash = document.getElementById('blastFlash');
    const finalDishContainer = document.getElementById('finalDishContainer');
    const progressFill = document.getElementById('progressFill');
    const fusionMessage = document.getElementById('fusionMessage');
    const fusionSubtext = document.getElementById('fusionSubtext');
    const aromaContainer = document.getElementById('aromaParticles');
    
    // Get the blast stage dimensions and center
    const blastStage = document.querySelector('.blast-stage');
    
    // Calculate center positions for each ingredient to fly to
function getTargetPositions() {
    if (!blastStage) return [];

    const stageRect = blastStage.getBoundingClientRect();
    const centerX = stageRect.width / 2;
    const centerY = stageRect.height / 2;

    return ingredients.map(ing => {
        const rect = ing.getBoundingClientRect();

        // position RELATIVE to stage
        const currentX = rect.left - stageRect.left + rect.width / 2;
        const currentY = rect.top - stageRect.top + rect.height / 2;

        return {
            el: ing,
            x: centerX - currentX,
            y: centerY - currentY
        };
    });
}
    
    // Create aroma particles
    function createAromaParticles() {
        if (!aromaContainer) return;
        setInterval(() => {
            if (!finalDishContainer.classList.contains('active')) return;
            for (let i = 0; i < 3; i++) {
                const particle = document.createElement('div');
                particle.style.position = 'absolute';
                particle.style.bottom = '0px';
                particle.style.left = Math.random() * 160 + 20 + 'px';
                particle.style.width = Math.random() * 6 + 2 + 'px';
                particle.style.height = particle.style.width;
                particle.style.background = `rgba(217, 74, 30, ${Math.random() * 0.5 + 0.2})`;
                particle.style.borderRadius = '50%';
                particle.style.filter = 'blur(2px)';
                particle.style.pointerEvents = 'none';
                particle.style.animation = `floatUp ${Math.random() * 1.5 + 1}s ease-out forwards`;
                aromaContainer.appendChild(particle);
                setTimeout(() => particle.remove(), 2000);
            }
        }, 500);
    }
    
    // Create explosion flash effect
    function createBlastEffect() {
        if (blastFlash) {
            blastFlash.style.opacity = '1';
            blastFlash.style.transform = 'translate(-50%, -50%) scale(1)';
            gsap.to(blastFlash, {
                scale: 3,
                opacity: 0,
                duration: 0.6,
                ease: 'power2.out'
            });
        }
        
        // Background pulse
        gsap.to(blastStage, {
            backgroundColor: 'rgba(217,74,30,0.15)',
            duration: 0.3,
            yoyo: true,
            repeat: 1
        });
    }
    
    // Create glow pulse on final dish
    function startGlowPulse() {
        const glowRing = document.querySelector('.dish-glow-ring');
        if (glowRing) {
            gsap.to(glowRing, { opacity: 0.6, duration: 0.5 });
            gsap.to(glowRing, { opacity: 0.2, duration: 1, repeat: -1, yoyo: true });
        }
    }
    
    // Wait a moment for layout to stabilize then create animation
    window.addEventListener('load', () => {
        
        const targets = getTargetPositions();
        
        // Create the main scroll-triggered timeline
        const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '.fusion-section',
    start: 'top top',
    end: isMobile ? '+=300' : 'bottom top',
    scrub: 1,
    pin: !isMobile,
    anticipatePin: 1,
    
                onUpdate: (self) => {
                    const progress = self.progress;
                    const percent = Math.floor(progress * 100);
                    if (progressFill) progressFill.style.width = percent + '%';
                    
                    // Update messages based on progress
                    if (progress < 0.2) {
                        fusionMessage.textContent = 'Ingredients gathering...';
                        fusionSubtext.textContent = 'Watch the alchemy begin';
                    } else if (progress < 0.4) {
                        fusionMessage.textContent = 'Spices awakening...';
                        fusionSubtext.textContent = 'Aromas intensify';
                    } else if (progress < 0.55) {
                        fusionMessage.textContent = 'The crucible ignites...';
                        fusionSubtext.textContent = 'Prepare for the blast';
                    } else if (progress >= 0.55 && progress < 0.7) {
                        fusionMessage.textContent = '⚡ BLAST! ⚡';
                        fusionSubtext.textContent = 'Flavors collide!';
                    } else if (progress >= 0.7) {
                        fusionMessage.textContent = '✨ PERFECT PAV BHAJI IS READY! ✨';
                        fusionSubtext.textContent = 'A masterpiece created';
                    }
                }
            }
        });
        
        // Animate each ingredient to center
        targets.forEach((target, idx) => {
            tl.to(target.el, {
                x: target.x,
                y: target.y,
                rotation: 360,
                scale: 0.3,
                opacity: 0.6,
                duration: 1.8,
                ease: 'power2.inOut'
            }, idx * 0.1);
        });
        
        // Fade out ingredients
        tl.to(ingredients, {
            opacity: 0,
            scale: 0,
            duration: 0.5,
            ease: 'power2.in'
        }, 1.5);
        
        // BLAST effect
        tl.add(() => createBlastEffect(), '>-0.1');
        
        // Show final dish with bounce
        tl.set(finalDishContainer, { scale: 0.5, opacity: 0, y: -100 });
        tl.to(finalDishContainer, {
            scale: 1.2,
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'back.out(1.2)'
        }, 1.9);
        tl.to(finalDishContainer, {
            scale: 1,
            duration: 0.4,
            ease: 'power2.out'
        }, 2.4);
        
        // Activate final dish and start glow/aroma
        tl.call(() => {
            finalDishContainer.classList.add('active');
            startGlowPulse();
            createAromaParticles();
        }, null, null, '+=0.2');
        
    }, 100);
    
    // ============================================
    // Toast notification
    // ============================================
    
    function showToast(message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 2500);
    }
    
    // ============================================
    // MENU SYSTEM
    // ============================================
    
    const menuItems = [
        { name: "Pav Bhaji", price: "₹149", category: "bestseller", img: "Images/pav-bhaji.jpg" },
        { name: "Hakka Noodles", price: "₹179", category: "", img: "Images/noodles.jpg" },
        { name: "Paneer Chilly", price: "₹229", category: "bestseller spicy", img: "Images/paneer-chilly.jpg" },
        { name: "Veg Biryani", price: "₹199", category: "", img: "Images/biryani.jpg" },
        { name: "Tomato Soup", price: "₹99", category: "", img: "Images/tomato-soup.jpg" },
        { name: "Spring Roll", price: "₹129", category: "", img: "Images/spring-roll.jpg" },
        { name: "Cheese Pav Bhaji", price: "₹179", category: "bestseller", img: "Images/cheese-pav.jpg" },
        { name: "Jeera Pulao", price: "₹149", category: "", img: "Images/pulao.jpg" },
        { name: "Special Thali", price: "₹299", category: "bestseller", img: "Images/thali.jpg" }
    ];
    
    let currentFilter = "all", currentSearch = "";
    
    function renderMenu() {
        const container = document.getElementById('menuGrid');
        if (!container) return;
        let filtered = menuItems.filter(item => {
            if (currentSearch && !item.name.toLowerCase().includes(currentSearch.toLowerCase())) return false;
            if (currentFilter === "bestseller") return item.category.includes("bestseller");
            if (currentFilter === "spicy") return item.name.includes("Chilly");
            return true;
        });
        if (filtered.length === 0) {
            container.innerHTML = '<div style="text-align:center; padding:3rem; color:#888;">No dishes found</div>';
            return;
        }
        container.innerHTML = filtered.map(item => `
            <div class="food-card">
                <img src="${item.img}" onerror="this.src='https://placehold.co/400x200/d94a1e/white?text=${item.name}'">
                <div class="card-content">
                    <div class="card-header"><strong>${item.name}</strong><span class="price">${item.price}</span></div>
                    <button class="menu-order-btn" data-name="${item.name}">Order →</button>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.menu-order-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                showToast('Redirecting to Zomato...');
                setTimeout(() => window.open("https://www.zomato.com/mumbai/akash-sagar-kalbadevi", "_blank"), 300);
            });
        });
    }
    
    document.getElementById('searchBtn')?.addEventListener('click', () => {
        currentSearch = document.getElementById('searchInput').value;
        renderMenu();
    });
    
    document.querySelectorAll('.filter-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderMenu();
        });
    });
    
    // ============================================
    // REVIEWS SYSTEM
    // ============================================
    
    let reviews = JSON.parse(localStorage.getItem('akashReviews') || '[]');
    if (reviews.length === 0) {
        reviews = [
            { name: "Rajesh Mehta", rating: 5, text: "Authentic taste, reminds me of old Mumbai street food.", date: new Date().toLocaleDateString() },
            { name: "Priya Sharma", rating: 4, text: "Great portion size and the butter pav bhaji is exceptional.", date: new Date().toLocaleDateString() },
            { name: "Amit Khanna", rating: 5, text: "The pulao and thali are must-tries.", date: new Date().toLocaleDateString() }
        ];
        localStorage.setItem('akashReviews', JSON.stringify(reviews));
    }
    
    function renderReviews() {
        const container = document.getElementById('reviewsList');
        if (!container) return;
        container.innerHTML = reviews.map(r => `
            <div class="review-item">
                <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
                    <span style="font-weight:600;">${escapeHtml(r.name)}</span>
                    <span style="color:var(--gold);">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span>
                </div>
                <p style="color:var(--text-secondary); font-size:0.85rem;">${escapeHtml(r.text)}</p>
                <div style="font-size:0.7rem; color:#666; margin-top:0.5rem;">${r.date}</div>
            </div>
        `).join('');
    }
    
    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    document.getElementById('reviewForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reviewerName')?.value;
        const rating = parseInt(document.getElementById('ratingValue')?.value || 5);
        const text = document.getElementById('reviewText')?.value;
        if (!name || !text) {
            showToast('Please fill all fields');
            return;
        }
        reviews.unshift({ name, rating, text, date: new Date().toLocaleDateString() });
        localStorage.setItem('akashReviews', JSON.stringify(reviews));
        renderReviews();
        e.target.reset();
        showToast('Thank you for your review');
    });
    
    // Star rating
    const stars = document.querySelectorAll('#starRating span');
    const ratingInput = document.getElementById('ratingValue');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const val = parseInt(star.dataset.value);
            if (ratingInput) ratingInput.value = val;
            stars.forEach((s, i) => {
                if (i < val) s.classList.add('active');
                else s.classList.remove('active');
            });
        });
    });
    if (ratingInput) ratingInput.value = 5;
    stars.forEach((s, i) => {
        if (i < 5) s.classList.add('active');
    });
    
    // ============================================
    // RESERVE TABLE
    // ============================================
    
    document.getElementById('reserveForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reserveName')?.value;
        if (!name) {
            showToast('Please fill all details');
            return;
        }
        showToast(`Reservation confirmed for ${name}. We'll contact you.`);
        e.target.reset();
    });
    
    // ============================================
    // SCROLL BUTTONS
    // ============================================
    
    function scrollToReserve() {
        document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth' });
    }
    
    document.getElementById('navReserveBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToReserve();
    });
    
    document.getElementById('heroReserveBtn')?.addEventListener('click', scrollToReserve);
    
    document.getElementById('scrollToFusion')?.addEventListener('click', () => {
        document.getElementById('fusion')?.scrollIntoView({ behavior: 'smooth' });
    });
    
    // ============================================
    // MOBILE MENU
    // ============================================
    
    const menuToggle = document.getElementById('menuToggle');
    const mobileNav = document.getElementById('mobileNav');
    const closeMenu = document.getElementById('closeMenu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', () => mobileNav.classList.add('active'));
    }
    if (closeMenu) {
        closeMenu.addEventListener('click', () => mobileNav.classList.remove('active'));
    }
    document.querySelectorAll('.mobile-nav a').forEach(link => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('active');
  });
});
    
    // ============================================
    // OPEN STATUS
    // ============================================
    
    function updateOpenStatus() {
        const hours = new Date().getHours();
        const isOpen = (hours >= 10 && hours < 24);
        const statusEl = document.getElementById('openStatus');
        if (statusEl) statusEl.innerHTML = isOpen ? 'Open Now' : 'Closed';
    }
    updateOpenStatus();
    setInterval(updateOpenStatus, 60000);
    
    // ============================================
    // ORDER BUTTONS
    // ============================================
    
    document.getElementById('navOrderBtn')?.addEventListener('click', () => {
        showToast('Redirecting to Zomato');
        setTimeout(() => window.open("https://www.zomato.com/mumbai/akash-sagar-kalbadevi", "_blank"), 300);
    });
    
    document.getElementById('mobileOrderBtn')?.addEventListener('click', () => {
        showToast('Redirecting to Zomato');
        setTimeout(() => window.open("https://www.zomato.com/mumbai/akash-sagar-kalbadevi", "_blank"), 300);
    });
    
    // ============================================
    // INITIAL RENDER
    // ============================================
    
    renderMenu();
    renderReviews();
    
    // Refresh ScrollTrigger after images load
    window.addEventListener('load', () => {
        ScrollTrigger.refresh();
    });
    
    console.log('आKASH साGAR — Website loaded. Scroll down to see the fusion animation!');
});