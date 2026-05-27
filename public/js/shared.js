// ==========================================
// LeetCode Tracker - Shared Scripts
// ==========================================

// --- Navigation Active State ---
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page) {
    document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });
  }

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navMobile = document.querySelector('.nav-mobile');
  if (navToggle && navMobile) {
    navToggle.addEventListener('click', () => {
      navMobile.classList.toggle('open');
    });
    // Close on link click
    navMobile.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => navMobile.classList.remove('open'));
    });
  }

  // --- Scroll Reveal ---
  initScrollReveal();

  // --- Number Counter Animation ---
  initCounterAnimation();
});

// --- Scroll Reveal ---
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });

  reveals.forEach(el => observer.observe(el));
}

// --- Number Counter Animation ---
function initCounterAnimation() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.counter, 10);
  const duration = 1500;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // easeOutQuart
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// --- Toast ---
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// --- Modal ---
function initModal(openBtnId, backdropId, closeBtnId) {
  const openBtn = document.getElementById(openBtnId);
  const backdrop = document.getElementById(backdropId);
  const closeBtn = document.getElementById(closeBtnId);

  if (openBtn && backdrop) {
    openBtn.addEventListener('click', () => backdrop.classList.add('open'));
  }
  if (closeBtn && backdrop) {
    closeBtn.addEventListener('click', () => backdrop.classList.remove('open'));
  }
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') backdrop.classList.remove('open');
    });
  }
}

// ==========================================
// Hero Particle Constellation
// ==========================================

function initParticles(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: -1000, y: -1000 };
  let animationId;
  const PARTICLE_COUNT = 60;
  const CONNECTION_DIST = 120;
  const MOUSE_REPULSE_DIST = 150;
  const MOUSE_FORCE = 0.5;

  function resize() {
    const parent = canvas.parentElement;
    canvas.width = parent.offsetWidth;
    canvas.height = parent.offsetHeight;
  }

  function createParticle(x, y) {
    return {
      x: x || Math.random() * canvas.width,
      y: y || Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: 1.5 + Math.random() * 1,
      alpha: 0.3 + Math.random() * 0.3,
      life: 1,
      decay: 0,
    };
  }

  function init() {
    resize();
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle());
    }
  }

  function update() {
    for (const p of particles) {
      // Mouse repulsion
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_REPULSE_DIST && dist > 0) {
        const force = (MOUSE_REPULSE_DIST - dist) / MOUSE_REPULSE_DIST * MOUSE_FORCE;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }

      p.x += p.vx;
      p.y += p.vy;

      // Damping
      p.vx *= 0.99;
      p.vy *= 0.99;

      // Wrap around
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      // Decay for burst particles
      if (p.decay > 0) {
        p.life -= p.decay;
      }
    }

    // Remove dead particles
    particles = particles.filter(p => p.life > 0);
    // Maintain minimum count
    while (particles.length < PARTICLE_COUNT) {
      particles.push(createParticle());
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.08 * particles[i].life * particles[j].life;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw particles
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 158, 11, ${p.alpha * p.life})`;
      ctx.fill();
    }
  }

  function loop() {
    update();
    draw();
    animationId = requestAnimationFrame(loop);
  }

  // Mouse tracking
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  // Click burst
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 / 5) * i + Math.random() * 0.5;
      const speed = 1 + Math.random() * 2;
      const p = createParticle(x, y);
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.decay = 0.008;
      particles.push(p);
    }
  });

  window.addEventListener('resize', () => {
    resize();
  });

  init();
  loop();

  // Cleanup on page hide
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      loop();
    }
  });
}

// ==========================================
// Donut Chart SVG
// ==========================================

function createDonutChart(elementId, percent, color) {
  const container = document.getElementById(elementId);
  if (!container) return;

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashArray = (percent / 100) * circumference;
  const gradientId = `grad-${elementId}`;

  const svg = `
    <svg viewBox="0 0 120 120">
      <defs>
        <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${color}" />
          <stop offset="100%" stop-color="${color}" stop-opacity="0.7" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="${radius}" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="8" />
      <circle cx="60" cy="60" r="${radius}" fill="none" stroke="url(#${gradientId})" stroke-width="8"
        stroke-linecap="round"
        stroke-dasharray="0 ${circumference}"
        transform="rotate(-90 60 60)">
        <animate attributeName="stroke-dasharray" from="0 ${circumference}" to="${dashArray} ${circumference}" dur="1.2s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" />
      </circle>
    </svg>
    <div class="donut-text">${Math.round(percent)}%</div>
  `;

  container.innerHTML = svg;
}

// ==========================================
// Bar Chart (Canvas)
// ==========================================

function drawBarChart(canvasId, data, labels) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  const padding = { top: 30, right: 20, bottom: 40, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxVal = Math.max(...data) + 2;
  const barWidth = Math.min(40, chartWidth / data.length * 0.5);
  const barGap = chartWidth / data.length;

  // Grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  const gridSteps = 5;
  for (let i = 0; i <= gridSteps; i++) {
    const y = padding.top + (chartHeight / gridSteps) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    // Y labels
    const val = Math.round(maxVal - (maxVal / gridSteps) * i);
    ctx.fillStyle = '#64748B';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(val, padding.left - 8, y + 3);
  }

  // Bars
  data.forEach((val, i) => {
    const x = padding.left + barGap * i + (barGap - barWidth) / 2;
    const barHeight = (val / maxVal) * chartHeight;
    const y = padding.top + chartHeight - barHeight;

    // Bar gradient
    const grad = ctx.createLinearGradient(0, y + barHeight, 0, y);
    grad.addColorStop(0, '#F59E0B');
    grad.addColorStop(1, '#8B5CF6');

    // Rounded top bar
    const radius = 6;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + barWidth - radius, y);
    ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
    ctx.lineTo(x + barWidth, y + barHeight);
    ctx.lineTo(x, y + barHeight);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Value on top
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(val, x + barWidth / 2, y - 6);

    // X label
    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], x + barWidth / 2, height - 12);
  });
}

// ==========================================
// LocalStorage Helpers
// ==========================================

const STORAGE_KEY = 'leetcode-tracker-progress';

function getSolved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSolved(solved) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(solved));
}

function toggleSolved(id) {
  const solved = getSolved();
  const idx = solved.indexOf(id);
  if (idx > -1) {
    solved.splice(idx, 1);
  } else {
    solved.push(id);
  }
  saveSolved(solved);
  return idx === -1; // returns true if now solved
}

function isSolved(id) {
  return getSolved().includes(id);
}

function exportProgress() {
  const solved = getSolved();
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    solved,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `leetcode-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Progress exported!');
}

function importProgress(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const solved = parsed.solved || [];
        saveSolved(solved);
        showToast('Progress imported!');
        resolve(solved);
      } catch (e) {
        reject(e);
      }
    };
    reader.readAsText(file);
  });
}

function resetProgress() {
  if (confirm('Reset all progress? This cannot be undone.')) {
    localStorage.removeItem(STORAGE_KEY);
    showToast('Progress reset');
    return true;
  }
  return false;
}

// Auto-clear storage when visiting with ?clear_storage=1
(function() {
  try {
    const params = new URLSearchParams(location.search);
    if (params.get('clear_storage') === '1') {
      localStorage.removeItem(STORAGE_KEY);
      // small delay to ensure toast UI is ready
      setTimeout(() => showToast('Progress cleared'), 200);
    }
  } catch (e) {
    // ignore
  }
})();
