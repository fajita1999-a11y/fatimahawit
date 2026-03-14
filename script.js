/* ===========================
   FATIMAHAWIT — BLOG SCRIPTS
   =========================== */

// ============ DARK MODE ============
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  html.setAttribute('data-theme', savedTheme);
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  html.setAttribute('data-theme', 'dark');
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
}

// ============ NAVBAR SCROLL ============
const nav = document.querySelector('.nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

// ============ READING PROGRESS BAR ============
const progressBar = document.querySelector('.reading-progress');
if (progressBar) {
  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight > 0) {
      progressBar.style.width = (window.scrollY / docHeight) * 100 + '%';
    }
  });
}

// ============ SCROLL REVEAL ============
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ============ TYPEWRITER EFFECT ============
const typewriterEl = document.getElementById('typewriter');
if (typewriterEl) {
  const phrases = [
    'my heart\nin words',
    'feelings\nthat stay',
    'pieces of\nwho I am',
    'words that\noutlive me'
  ];
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let pauseTime = 0;

  function typewrite() {
    const current = phrases[phraseIndex];
    
    if (!isDeleting) {
      // Typing
      const display = current.substring(0, charIndex);
      typewriterEl.innerHTML = display.replace('\n', '<br>');
      charIndex++;

      if (charIndex > current.length) {
        // Pause at end of phrase
        pauseTime = 2500;
        isDeleting = true;
      } else {
        pauseTime = 70 + Math.random() * 50;
      }
    } else {
      // Deleting
      const display = current.substring(0, charIndex);
      typewriterEl.innerHTML = display.replace('\n', '<br>');
      charIndex--;

      if (charIndex < 0) {
        isDeleting = false;
        charIndex = 0;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        pauseTime = 400;
      } else {
        pauseTime = 35;
      }
    }

    // Show subtitle and line after first phrase is typed
    if (phraseIndex === 0 && charIndex >= current.length && !isDeleting) {
      const subtitle = document.getElementById('heroSubtitle');
      const line = document.getElementById('heroLine');
      if (subtitle) subtitle.classList.add('visible');
      if (line) line.classList.add('visible');
    }

    setTimeout(typewrite, pauseTime);
  }

  // Small delay before starting
  setTimeout(typewrite, 800);

  // Show subtitle after a bit regardless
  setTimeout(() => {
    const subtitle = document.getElementById('heroSubtitle');
    const line = document.getElementById('heroLine');
    if (subtitle) subtitle.classList.add('visible');
    if (line) line.classList.add('visible');
  }, 4000);
}

// ============ MUSIC PLAYER ============
const musicToggle = document.getElementById('musicToggle');
const musicPlayer = document.getElementById('musicPlayer');
const bgMusic = document.getElementById('bgMusic');
const musicLabel = document.getElementById('musicLabel');

if (musicToggle && bgMusic) {
  let isPlaying = false;

  bgMusic.volume = 0.3;

  musicToggle.addEventListener('click', () => {
    if (isPlaying) {
      bgMusic.pause();
      musicPlayer.classList.remove('playing');
      musicLabel.textContent = 'lo-fi';
      isPlaying = false;
    } else {
      bgMusic.play().then(() => {
        musicPlayer.classList.add('playing');
        musicLabel.textContent = 'playing';
        isPlaying = true;
      }).catch(() => {
        // Autoplay blocked — that's fine
        musicLabel.textContent = 'tap again';
      });
    }
  });
}

// ============ THOUGHTS / COMMENTS SYSTEM ============
// Uses localStorage so thoughts persist per browser

function initThoughts() {
  const form = document.querySelector('.thought-form');
  const input = document.querySelector('.thought-input');
  const list = document.querySelector('.thoughts-list');
  const reactions = document.querySelectorAll('.reaction-btn');

  if (!form || !list) return;

  // Get the post slug from data attribute or URL
  const postSlug = document.querySelector('[data-post-slug]')?.dataset.postSlug || 
                   window.location.pathname.split('/').pop().replace('.html', '');

  // Load existing thoughts
  const storageKey = 'thoughts_' + postSlug;
  const reactionKey = 'reactions_' + postSlug;
  const userReactionKey = 'user_reactions_' + postSlug;

  function getThoughts() {
    try { return JSON.parse(localStorage.getItem(storageKey)) || []; }
    catch { return []; }
  }

  function getReactions() {
    try { return JSON.parse(localStorage.getItem(reactionKey)) || {}; }
    catch { return {}; }
  }

  function getUserReactions() {
    try { return JSON.parse(localStorage.getItem(userReactionKey)) || []; }
    catch { return []; }
  }

  function saveThoughts(thoughts) {
    localStorage.setItem(storageKey, JSON.stringify(thoughts));
  }

  function saveReactions(reacts) {
    localStorage.setItem(reactionKey, JSON.stringify(reacts));
  }

  function saveUserReactions(userReacts) {
    localStorage.setItem(userReactionKey, JSON.stringify(userReacts));
  }

  function timeAgo(timestamp) {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + ' min ago';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + 'd ago';
    return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function renderThoughts() {
    const thoughts = getThoughts();
    if (thoughts.length === 0) {
      list.innerHTML = '<p class="no-thoughts">no thoughts yet — be the first to leave one.</p>';
      return;
    }
    list.innerHTML = thoughts.map(t => `
      <div class="thought-card">
        <p class="thought-text">${escapeHtml(t.text)}</p>
        <span class="thought-time">${timeAgo(t.timestamp)}</span>
      </div>
    `).join('');
  }

  function renderReactions() {
    const reacts = getReactions();
    const userReacts = getUserReactions();
    reactions.forEach(btn => {
      const type = btn.dataset.reaction;
      const countEl = btn.querySelector('.reaction-count');
      const count = reacts[type] || 0;
      countEl.textContent = count;
      if (userReacts.includes(type)) {
        btn.classList.add('reacted');
      }
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Submit thought
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    const thoughts = getThoughts();
    thoughts.unshift({ text, timestamp: Date.now() });
    saveThoughts(thoughts);
    input.value = '';
    renderThoughts();
  });

  // Handle enter key
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.dispatchEvent(new Event('submit'));
    }
  });

  // Reaction clicks
  reactions.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.reaction;
      const reacts = getReactions();
      const userReacts = getUserReactions();

      if (userReacts.includes(type)) {
        // Un-react
        reacts[type] = Math.max(0, (reacts[type] || 0) - 1);
        const idx = userReacts.indexOf(type);
        userReacts.splice(idx, 1);
        btn.classList.remove('reacted');
      } else {
        // React
        reacts[type] = (reacts[type] || 0) + 1;
        userReacts.push(type);
        btn.classList.add('reacted');
        // Little bounce animation
        btn.style.transform = 'scale(1.15)';
        setTimeout(() => { btn.style.transform = ''; }, 200);
      }

      saveReactions(reacts);
      saveUserReactions(userReacts);
      renderReactions();
    });
  });

  // Initial render
  renderThoughts();
  renderReactions();
}

// Init thoughts when DOM is ready
if (document.querySelector('.thoughts-section')) {
  initThoughts();
}
