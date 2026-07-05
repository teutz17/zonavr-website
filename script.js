/* ═══════════════════════════════════════════
   ZONA VR – script.js
═══════════════════════════════════════════ */

/* ───── HEXAGON CANVAS BACKGROUND ───── */
(function () {
    const canvas = document.getElementById('hexCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const HEX_SIZE = 36;
    const GAP = 4;
    const CYAN = '#00e5ff';

    let W, H, cols, rows, particles = [];

    function hexPath(x, y, r) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = Math.PI / 180 * (60 * i - 30);
            const px = x + r * Math.cos(a);
            const py = y + r * Math.sin(a);
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
    }

    function resize() {
        W = canvas.width = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
        buildGrid();
    }

    function buildGrid() {
        particles = [];
        const cw = HEX_SIZE * Math.sqrt(3) + GAP;
        const ch = HEX_SIZE * 1.5 + GAP;
        cols = Math.ceil(W / cw) + 2;
        rows = Math.ceil(H / ch) + 2;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const x = c * cw + (r % 2 === 0 ? 0 : cw / 2) - cw;
                const y = r * ch - ch;
                particles.push({
                    x, y,
                    alpha: Math.random() * 0.12 + 0.02,
                    pulse: Math.random() * Math.PI * 2,
                    speed: 0.005 + Math.random() * 0.008,
                    lit: Math.random() < 0.05
                });
            }
        }
    }

    function draw(t) {
        ctx.clearRect(0, 0, W, H);

        particles.forEach(p => {
            p.pulse += p.speed;
            const a = p.lit
                ? 0.12 + 0.12 * Math.sin(p.pulse)
                : p.alpha + 0.04 * Math.sin(p.pulse);

            hexPath(p.x, p.y, HEX_SIZE - 1);
            ctx.strokeStyle = `rgba(0,229,255,${a})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();

            if (p.lit) {
                ctx.fillStyle = `rgba(0,229,255,${a * 0.25})`;
                ctx.fill();
            }
        });

        requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(draw);
})();


/* ───── NAVBAR SCROLL + ACTIVE LINK ───── */
const navbar = document.getElementById('navbar');
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    // scrolled class
    navbar.classList.toggle('scrolled', window.scrollY > 40);

    // active link
    let current = '';
    sections.forEach(sec => {
        const top = sec.offsetTop - 120;
        if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
}, { passive: true });


/* ───── HAMBURGER MENU ───── */
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinksEl.classList.toggle('open');
});

// close menu on link click
navLinksEl.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinksEl.classList.remove('open');
    });
});


/* ───── SCROLL REVEAL ───── */
const revealEls = document.querySelectorAll(
    '#despre, #jocuri, #galerie, #preturi, #contact, .game-card, .stat-card, .price-card, .gallery-item, .info-item'
);
revealEls.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            // stagger children
            const siblings = [...entry.target.parentElement.children];
            const idx = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay = `${idx * 60}ms`;
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));


/* ───── YOUTUBE MODAL ───── */
const modal = document.getElementById('ytModal');
const ytFrame = document.getElementById('ytFrame');
const modalTitle = document.getElementById('modalTitle');
const modalClose = document.getElementById('modalClose');

function openModal(ytId, title) {
    ytFrame.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`;
    modalTitle.textContent = title;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    modal.classList.remove('open');
    ytFrame.src = '';
    document.body.style.overflow = '';
}

document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => {
        openModal(card.dataset.yt, card.dataset.title);
    });
});

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
});


/* ───── GALLERY LIGHTBOX (click to enlarge) ───── */
const galleryItems = document.querySelectorAll('.gallery-item');

// Create a simple lightbox
const lb = document.createElement('div');
lb.style.cssText = `
  position:fixed;inset:0;background:rgba(0,5,15,0.95);
  z-index:3000;display:none;align-items:center;justify-content:center;
  padding:20px;cursor:zoom-out;
`;
const lbImg = document.createElement('img');
lbImg.style.cssText = `
  max-width:90vw;max-height:90vh;object-fit:contain;
  border-radius:12px;border:1px solid rgba(0,229,255,0.2);
  box-shadow:0 0 60px rgba(0,229,255,0.15);
`;
lb.appendChild(lbImg);
document.body.appendChild(lb);

galleryItems.forEach(item => {
    item.addEventListener('click', () => {
        lbImg.src = item.querySelector('img').src;
        lb.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    });
});

lb.addEventListener('click', () => {
    lb.style.display = 'none';
    document.body.style.overflow = '';
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lb.style.display === 'flex') {
        lb.style.display = 'none';
        document.body.style.overflow = '';
    }
});


/* ───── CONTACT FORM SUBMIT ───── */
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

form.addEventListener('submit', e => {
    e.preventDefault();

    // Basic validation
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const data = form.data.value;
    const dur = form.durata.value;

    if (!name || !phone || !data || !dur) {
        // Shake the empty required fields
        [form.name, form.phone, form.data, form.durata].forEach(field => {
            if (!field.value.trim()) {
                field.style.borderColor = '#ff4d6d';
                field.addEventListener('input', () => {
                    field.style.borderColor = '';
                }, { once: true });
            }
        });
        return;
    }

    // Simulate send (add real endpoint here)
    const submitBtn = form.querySelector('[type=submit]');
    submitBtn.textContent = 'Se trimite…';
    submitBtn.disabled = true;

    setTimeout(() => {
        formSuccess.style.display = 'block';
        form.reset();
        submitBtn.textContent = 'Trimite rezervarea →';
        submitBtn.disabled = false;

        setTimeout(() => {
            formSuccess.style.display = 'none';
        }, 5000);
    }, 1200);
});


/* ───── SMOOTH ANCHOR OFFSET (for fixed nav) ───── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top, behavior: 'smooth' });
    });
});


/* ───── SET MINIMUM DATE ON DATE PICKER ───── */
const dateInput = document.getElementById('data');
if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
}