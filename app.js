/* ============================================================================
   A Night For Us — Permanent 6-Chapter Romantic New Year Experience
   - Ambient rose petals, sparkles & rising hearts canvas
   - Website song (Janam Janam inspired instrumental) plays on Slides 1–5
     and automatically pauses on Slide 6 so the dance video's own audio plays
   - Slide 1: Permanent sealed unfolding love letter (exact words, read-only)
   - Slide 2: Interactive 90° overhead pool of chocolates
   - Slide 3: Permanent Polaroid scrapbook of all 10 memories (read-only + zoom)
   - Slide 4: Live Japanese Hanabi fireworks with lake reflections
   - Slide 5: Second heartfelt New Year message typing animation (exact words)
   - Slide 6: Permanent dance video (assets/our_dance_video.mp4) with full audio
============================================================================ */

(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  const STATE = {
    currentSlide: 0,
    totalSlides: 6,
    isTransitioning: false,
    started: false,
    audioPlaying: false,
    audioMuted: false,
  };

  const LOADER_MESSAGES = [
    'Opening Chapter One\u2026',
    'Preparing your giant pool of chocolates\u2026',
    'Opening our favourite memories\u2026',
    'Lighting up the Kyoto midnight sky\u2026',
    'Writing straight from my heart\u2026',
    'Starting our dance video\u2026',
  ];

  /* --------------------------------------------------------------------------
     1. Ambient Canvas (Floating Rose Petals, Sparkles & Hearts)
  -------------------------------------------------------------------------- */
  const ambient = (() => {
    const canvas = $('#ambientCanvas');
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = 1;
    const petals = [];
    const sparkles = [];
    const hearts = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createPetal(randomY = false) {
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -24 - Math.random() * 80,
        size: 6 + Math.random() * 9,
        vx: -0.35 + Math.random() * 0.7,
        vy: 0.55 + Math.random() * 0.9,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.015,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.018 + Math.random() * 0.022,
        hue: Math.random() > 0.35 ? 'crimson' : 'rose',
        alpha: 0.45 + Math.random() * 0.4,
      };
    }

    function createSparkle(randomY = true) {
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 10,
        r: 0.8 + Math.random() * 1.9,
        vy: -(0.12 + Math.random() * 0.3),
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.035,
        gold: Math.random() > 0.25,
      };
    }

    function createHeart(randomY = true) {
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 24,
        size: 6 + Math.random() * 8,
        vy: -(0.28 + Math.random() * 0.45),
        sway: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.22,
      };
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(0.55 + 0.45 * Math.abs(Math.cos(p.flip)), 1);
      const s = p.size;
      const grad = ctx.createRadialGradient(-s * 0.2, -s * 0.25, 1, 0, 0, s * 1.1);
      if (p.hue === 'crimson') {
        grad.addColorStop(0, `rgba(218, 52, 82, ${p.alpha})`);
        grad.addColorStop(0.65, `rgba(148, 18, 42, ${p.alpha * 0.92})`);
        grad.addColorStop(1, `rgba(74, 8, 22, ${p.alpha * 0.72})`);
      } else {
        grad.addColorStop(0, `rgba(242, 128, 152, ${p.alpha * 0.95})`);
        grad.addColorStop(0.7, `rgba(176, 36, 68, ${p.alpha * 0.85})`);
        grad.addColorStop(1, `rgba(92, 12, 32, ${p.alpha * 0.65})`);
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.75, s * 0.95, s * 0.55, 0, s);
      ctx.bezierCurveTo(-s * 0.95, s * 0.55, -s * 0.85, -s * 0.75, 0, -s);
      ctx.fill();
      ctx.restore();
    }

    function drawHeart(x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size / 14, size / 14);
      ctx.fillStyle = `rgba(228, 72, 108, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.bezierCurveTo(-7, -2, -13, -7, -6, -12);
      ctx.bezierCurveTo(-2, -15, 0, -10, 0, -8);
      ctx.bezierCurveTo(0, -10, 2, -15, 6, -12);
      ctx.bezierCurveTo(13, -7, 7, -2, 0, 5);
      ctx.fill();
      ctx.restore();
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);
      const boostHearts = STATE.currentSlide === 4 || STATE.currentSlide === 5;

      for (const s of sparkles) {
        s.y += s.vy;
        s.phase += s.speed;
        if (s.y < -12) { s.y = h + 10; s.x = Math.random() * w; }
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = s.gold ? `rgba(245, 214, 146, ${a})` : `rgba(255, 198, 214, ${a * 0.8})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const petalOpacityMul = STATE.currentSlide === 3 ? 0.28 : 1;
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.sway += p.swaySpeed;
        p.flip += p.flipSpeed;
        p.rot += p.vrot;
        p.x += p.vx + Math.sin(p.sway) * 0.45;
        p.y += p.vy;
        if (p.y > h + 30 || p.x < -40 || p.x > w + 40) petals[i] = createPetal(false);
        ctx.save();
        ctx.globalAlpha = petalOpacityMul;
        drawPetal(p);
        ctx.restore();
      }

      for (const ht of hearts) {
        ht.y += ht.vy * (boostHearts ? 1.25 : 0.9);
        ht.sway += 0.015;
        if (ht.y < -26) { ht.y = h + 24; ht.x = Math.random() * w; }
        const a = ht.alpha * (boostHearts ? 1.55 : STATE.currentSlide === 3 ? 0.2 : 0.72);
        drawHeart(ht.x + Math.sin(ht.sway) * 10, ht.y, ht.size, Math.min(a, 0.48));
      }

      requestAnimationFrame(loop);
    }

    function init() {
      resize();
      const isMobile = w < 640;
      for (let i = 0; i < (isMobile ? 16 : 24); i++) petals.push(createPetal(true));
      for (let i = 0; i < (isMobile ? 22 : 36); i++) sparkles.push(createSparkle(true));
      for (let i = 0; i < (isMobile ? 6 : 10); i++) hearts.push(createHeart(true));
      window.addEventListener('resize', resize);
      requestAnimationFrame(loop);
    }

    return { init };
  })();

  /* --------------------------------------------------------------------------
     2. Website Background Song (Plays on Slides 1–5, Auto-Pauses on Slide 6)
  -------------------------------------------------------------------------- */
  const music = (() => {
    let ctx = null;
    let masterGain = null;
    let padGain = null;
    let stepTimer = null;
    let beat = 0;
    let wasPlayingBeforeVideo = false;
    let suspendedForVideo = false;

    const JANAM_CHORDS = [
      [138.59, 164.81, 207.65, 277.18], // C#m
      [123.47, 185.00, 246.94, 311.13], // B
      [110.00, 164.81, 220.00, 277.18], // A
      [103.83, 155.56, 207.65, 246.94], // G#m
    ];
    const JANAM_MELODY = [
      [554.37, 0, 493.88, 440.00, 415.30, 0, 493.88, 0],
      [493.88, 0, 440.00, 415.30, 369.99, 0, 415.30, 0],
      [440.00, 0, 493.88, 554.37, 493.88, 440.00, 415.30, 0],
      [415.30, 440.00, 493.88, 0, 415.30, 369.99, 329.63, 0],
    ];

    function ensureContext() {
      if (ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(ctx.destination);

      padGain = ctx.createGain();
      padGain.gain.value = 0.16;
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = 960;
      padGain.connect(lpf);
      lpf.connect(masterGain);
      return true;
    }

    function playNote(freq, duration, volume = 0.14, shimmer = false) {
      if (!ctx || !freq || STATE.audioMuted || !STATE.audioPlaying) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = shimmer ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc2.type = 'sine';
      osc2.frequency.value = freq * (shimmer ? 2 : 1.002);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(shimmer ? 2800 : 1850, now);
      filter.frequency.exponentialRampToValueAtTime(480, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    function playPad(freqs, duration) {
      if (!ctx || STATE.audioMuted || !STATE.audioPlaying) return;
      const now = ctx.currentTime;
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.13 : 0.065, now + 0.85);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(g);
        g.connect(padGain);
        osc.start(now);
        osc.stop(now + duration + 0.1);
      });
    }

    function tick() {
      if (!STATE.audioPlaying || !ctx) return;
      const bar = Math.floor(beat / 8) % JANAM_CHORDS.length;
      const pos = beat % 8;
      const chord = JANAM_CHORDS[bar];
      const melody = JANAM_MELODY[bar][pos];

      if (pos === 0) {
        playPad(chord, 4.6);
        playNote(chord[0] * 0.5, 1.8, 0.16, false);
      }
      if (pos === 4) playNote(chord[0] * 0.5, 1.4, 0.11, false);
      if (pos % 2 === 0) playNote(chord[Math.min(pos / 2, 3)] * 2, 1.9, 0.08, false);
      if (melody) playNote(melody, 2.2, 0.135, pos === 0 || pos === 3);

      beat++;
      stepTimer = setTimeout(tick, 540);
    }

    function syncUI() {
      const playBtn = $('#musicPlayBtn');
      const iconPlay = $('#iconPlay');
      const iconPause = $('#iconPause');
      const muteBtn = $('#musicMuteBtn');
      const iconMuted = $('#iconMuted');
      const eqBars = muteBtn?.querySelector('.eq-bars');

      if (playBtn) playBtn.setAttribute('aria-label', STATE.audioPlaying ? 'Pause romantic music' : 'Play romantic music');
      if (iconPlay) iconPlay.toggleAttribute('hidden', STATE.audioPlaying);
      if (iconPause) iconPause.toggleAttribute('hidden', !STATE.audioPlaying);
      if (muteBtn) {
        muteBtn.classList.toggle('is-paused', !STATE.audioPlaying || STATE.audioMuted);
        muteBtn.setAttribute('aria-label', STATE.audioMuted ? 'Unmute music' : 'Mute music');
      }
      if (eqBars) eqBars.hidden = STATE.audioMuted;
      if (iconMuted) iconMuted.toggleAttribute('hidden', !STATE.audioMuted);
    }

    async function start() {
      if (!ensureContext()) return;
      if (ctx.state === 'suspended') {
        try { await ctx.resume(); } catch (_) {}
      }
      STATE.audioPlaying = true;
      clearTimeout(stepTimer);
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(STATE.audioMuted ? 0.0001 : 0.72, ctx.currentTime + 0.8);
      tick();
      syncUI();
    }

    function pause() {
      STATE.audioPlaying = false;
      clearTimeout(stepTimer);
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      }
      syncUI();
    }

    function togglePlay() {
      if (STATE.audioPlaying) pause();
      else start();
    }

    function toggleMute() {
      STATE.audioMuted = !STATE.audioMuted;
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(
          STATE.audioMuted || !STATE.audioPlaying ? 0.0001 : 0.72,
          ctx.currentTime + 0.25
        );
      }
      syncUI();
    }

    function suspendForVideo() {
      if (suspendedForVideo) return;
      suspendedForVideo = true;
      wasPlayingBeforeVideo = STATE.audioPlaying;
      if (STATE.audioPlaying) pause();
    }

    function resumeAfterVideo() {
      if (!suspendedForVideo) return;
      suspendedForVideo = false;
      if (wasPlayingBeforeVideo) {
        wasPlayingBeforeVideo = false;
        start();
      }
    }

    return { start, pause, togglePlay, toggleMute, syncUI, suspendForVideo, resumeAfterVideo };
  })();

  /* --------------------------------------------------------------------------
     3. Slide Navigation & Progress Indicator
  -------------------------------------------------------------------------- */
  function updateProgressUI(index) {
    $$('.step-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      dot.classList.toggle('is-complete', i < index);
      dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
    $$('.step-connector').forEach((conn, i) => {
      conn.classList.toggle('is-complete', i < index);
    });
    const left = STATE.totalSlides - 1 - index;
    const label = $('#surprisesLeft');
    if (label) {
      if (left > 1) label.textContent = `${left} surprises left`;
      else if (left === 1) label.textContent = '1 surprise left';
      else label.textContent = 'Final surprise \u2764\ufe0f';
    }
  }

  function onEnterSlide(index) {
    if (index === 1) chocolatePool.start();
    else chocolatePool.stop();

    if (index === 3) fireworks.start();
    else fireworks.stop();

    if (index === 4) typingScene.start();

    if (index === 5) {
      music.suspendForVideo();
      danceVideo.start();
    } else {
      danceVideo.stop();
      music.resumeAfterVideo();
    }
  }

  function goToSlide(targetIndex) {
    const next = clamp(targetIndex, 0, STATE.totalSlides - 1);
    if (STATE.isTransitioning || next === STATE.currentSlide) return;

    const loader = $('#slideLoader');
    const loaderText = $('#loaderText');
    STATE.isTransitioning = true;
    if (loaderText) loaderText.textContent = LOADER_MESSAGES[next] || 'Preparing your next surprise\u2026';
    loader.classList.add('is-visible');

    setTimeout(() => {
      $$('.slide').forEach((s, i) => s.classList.toggle('is-active', i === next));
      STATE.currentSlide = next;
      updateProgressUI(next);
      window.scrollTo({ top: 0, behavior: 'instant' });
      onEnterSlide(next);
    }, 420);

    setTimeout(() => {
      loader.classList.remove('is-visible');
      STATE.isTransitioning = false;
    }, 840);
  }

  /* --------------------------------------------------------------------------
     4. SLIDE 1 — Permanent Sealed & Unfolding Love Letter (Verbatim, Read-Only)
  -------------------------------------------------------------------------- */
  const loveLetter = (() => {
    const EXACT_FIRST_LETTER = `Hello my sweet heart\ud83e\udef6\u2764\ufe0f, 
Meri jaan , tum iss duniya ki sabse pyaari insaan ho mere liye , or me khud ko tumhare hawale kar chuka hu\u2764\ufe0f , i love you soo much meri jaan , na tumse pyaar koi hoga na kabhi koi chahiye , haa per sab acha chala to ho sakta hai humre bache tumhre takkar ke ho... acha waise ye to ho gai meri koch bat , ab bat tumhri , love you soo much my angry bird , tumhra pyaar , tumhra daatna , tumhre nakhre , tumhra haq jatana sab bht miss karta hu , dekhna sayd meri koshishe iss bar sab theek karde aur iss saal me phirse tumhra pglu ban pao kyuki tum to meri pgli ho hi ab chahe tum mano na mano , love you sooo much mera bachaa , meri drama queen , meri angry bird , meri jungli billi \ud83d\ude18\u2764\ufe0f\ud83d\ude18 , you are meri pyaari ardhangini ji \u2764\ufe0f\ud83e\udef6 , tumhre hone se me ho or tumhi mera sukoon...Ki yakeen karna mujhpe me har zimmedari nibhaoga, humre iss rishte ko apni puri zindagi nibhaoga\ud83d\ude18\u2764\ufe0f, wada hai mera tumhra bht ache se khayal rakhuga , ki agar tum 1 roti manogi toh tumhre liye 4 bnaoga..

2 line tumhre liye , suni thi kahi per kehna chahta hu tumse...
Tumhe likhta hu toh lafz ho tum, tumhe sochta hu toh khayal ho tum, tumhe mangta hu toh dua ho tum, tumhe poochta hu toh sawal ho tum, tumhe kehta hu toh baat ho tum, tumhe tarasta hu toh barsaat ho tum, tumhe padhta hu toh sher ho tum, sach kahu to mohabbat ho tum\u2764\ufe0f , or iss mohabbat ke liye me pagal hu....
Ye banane me AI ki help li , sorry\ud83d\ude14`;

    function init() {
      const closedCard = $('#letterClosed');
      const openedCard = $('#letterOpened');
      const displayEl = $('#letterDisplay');
      if (displayEl) displayEl.textContent = EXACT_FIRST_LETTER;

      $('#openLetterBtn')?.addEventListener('click', () => {
        closedCard.hidden = true;
        openedCard.hidden = false;
        openedCard.style.animation = 'none';
        void openedCard.offsetHeight;
        openedCard.style.animation = '';
        if (displayEl) displayEl.scrollTop = 0;
      });

      const fold = () => {
        openedCard.hidden = true;
        closedCard.hidden = false;
      };
      $('#foldLetterBtn')?.addEventListener('click', fold);
      $('#closeLetterBtn')?.addEventListener('click', fold);
    }

    return { init };
  })();

  /* --------------------------------------------------------------------------
     5. SLIDE 2 — 90° Overhead Top-Down Interactive Pool of Chocolates
  -------------------------------------------------------------------------- */
  const chocolatePool = (() => {
    const canvas = $('#chocoRainCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let running = false;
    let rafId = null;
    let time = 0;
    let lastTs = 0;
    let activeBrand = null;

    const ripples = [];
    const drops = [];
    const deckPetals = [];
    const deckCandles = [];
    const poolBars = [];
    const truffles = [];

    const BRAND_NOTES = {
      dairymilk: 'Dairy Milk Silk \u2014 Smooth, sweet, and impossible to resist, just like your smile & warm hugs. \ud83d\udc9c\ud83c\udf6b',
      kitkat: 'KitKat \u2014 Whenever life gets busy, take a break, hold my hand, and stay right beside me. \u2764\ufe0f',
      fivestar: '5 Star \u2014 Because you deserve 5-star love, 5-star laughter, and 5-star happiness every single day. \u2b50',
      amul: 'Amul Dark & Milk \u2014 Pure, timeless, and straight from the heart \u2014 mera forever comfort. \ud83c\udf6b\u2728',
      galaxy: 'Galaxy \u2014 Why wish on one star when holding you feels like holding my entire Galaxy? \ud83c\udf0c\u2764\ufe0f',
      ferrero: 'Ferrero Rocher & Lindt \u2014 Precious, golden, and wrapped in love \u2014 just like every year ahead of us. \u2728',
      toblerone: 'Toblerone, Snickers, Munch & Perk \u2014 Even every chocolate in the world isn\u2019t half as sweet as you, pgli! \ud83d\ude18',
    };

    const BAR_STYLES = {
      dairymilk: { w: 94, h: 42, bg1: '#5e239d', bg2: '#330c60', rim: '#f0d07a', label: 'Dairy Milk', sub: 'SILK', text: '#fff7e8' },
      kitkat: { w: 90, h: 40, bg1: '#e01e37', bg2: '#8a0b1d', rim: '#ffd9d9', label: 'KitKat', sub: 'CRISPY', text: '#fff8f5' },
      fivestar: { w: 86, h: 36, bg1: '#d99a1e', bg2: '#7d4a07', rim: '#fff0ad', label: '5 Star', sub: 'CARAMEL', text: '#fff7d6' },
      amul: { w: 92, h: 44, bg1: '#4d1f14', bg2: '#230b06', rim: '#e6b85c', label: 'Amul', sub: 'DARK 75%', text: '#fce2a8' },
      galaxy: { w: 88, h: 38, bg1: '#864f2a', bg2: '#3e1e0d', rim: '#e8c47e', label: 'Galaxy', sub: 'SMOOTH', text: '#fff0d6' },
      toblerone: { w: 96, h: 34, bg1: '#e4b744', bg2: '#a47412', rim: '#fff2b8', label: 'Toblerone', sub: 'SWISS', text: '#7f1422' },
    };

    function getPoolBounds() {
      const cx = w * 0.5;
      const cy = h * 0.47;
      const rx = Math.min(w * 0.43, 535);
      const ry = Math.min(h * 0.255, 185);
      return { cx, cy, rx, ry };
    }

    function seedPoolLayout() {
      poolBars.length = 0;
      truffles.length = 0;
      deckPetals.length = 0;
      deckCandles.length = 0;

      const barPlan = [
        { b: 'dairymilk', nx: -0.52, ny: -0.38, rot: -0.22 },
        { b: 'kitkat', nx: -0.14, ny: -0.44, rot: 0.14 },
        { b: 'fivestar', nx: 0.28, ny: -0.40, rot: -0.18 },
        { b: 'amul', nx: 0.56, ny: -0.18, rot: 0.26 },
        { b: 'galaxy', nx: -0.58, ny: 0.12, rot: 0.24 },
        { b: 'dairymilk', nx: -0.22, ny: -0.02, rot: 0.16 },
        { b: 'amul', nx: 0.16, ny: -0.04, rot: -0.24 },
        { b: 'kitkat', nx: 0.46, ny: 0.24, rot: -0.14 },
        { b: 'toblerone', nx: -0.32, ny: 0.42, rot: -0.11 },
        { b: 'galaxy', nx: 0.08, ny: 0.40, rot: 0.19 },
        { b: 'fivestar', nx: -0.62, ny: -0.15, rot: 0.42 },
        { b: 'dairymilk', nx: 0.58, ny: 0.04, rot: -0.35 },
        { b: 'toblerone', nx: 0.02, ny: -0.24, rot: 0.08 },
        { b: 'kitkat', nx: -0.06, ny: 0.18, rot: -0.29 },
        { b: 'amul', nx: -0.44, ny: 0.22, rot: -0.16 },
        { b: 'galaxy', nx: 0.34, ny: -0.18, rot: 0.31 },
      ];
      barPlan.forEach((p, i) => poolBars.push({ ...p, phase: i * 0.9, bobAmp: 2.2 + (i % 3) * 0.9, bounce: 0 }));

      for (let i = 0; i < 48; i++) {
        const angle = i * 2.39996;
        const dist = 0.18 + Math.sqrt((i + 0.5) / 48) * 0.74;
        const kind = i % 3 === 0 ? 'ferrero' : i % 3 === 1 ? 'dark' : 'milk';
        truffles.push({
          nx: Math.cos(angle) * dist,
          ny: Math.sin(angle) * dist,
          r: kind === 'ferrero' ? 14 + (i % 3) * 2 : 10 + (i % 4) * 1.5,
          kind,
          brand: kind === 'ferrero' ? 'ferrero' : (i % 2 === 0 ? 'amul' : 'galaxy'),
          phase: Math.random() * Math.PI * 2,
          bounce: 0,
        });
      }

      for (let i = 0; i < 24; i++) {
        deckPetals.push({
          a: (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.2,
          d: 1.12 + Math.random() * 0.24,
          rot: Math.random() * Math.PI * 2,
          size: 7 + Math.random() * 5,
        });
      }

      [-2.55, -1.9, -1.2, -0.55, 0.5, 1.15, 1.92, 2.55].forEach((a, i) => {
        deckCandles.push({ a, d: 1.11, phase: i * 1.3 });
      });
    }

    function resize() {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function addRipple(x, y, maxR = 95) {
      ripples.push({ x, y, r: 8, maxR, alpha: 0.65 });
      if (ripples.length > 24) ripples.shift();
    }

    function spawnBurst(count = 26) {
      if (!w) resize();
      const { cx, cy, rx, ry } = getPoolBounds();
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * 0.85;
        drops.push({
          x: cx + Math.cos(a) * rx * d,
          y: -24 - Math.random() * (h * 0.35),
          targetY: cy + Math.sin(a) * ry * d,
          vy: 2.6 + Math.random() * 2.8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.1,
          size: 16 + Math.random() * 14,
          emoji: Math.random() < 0.62 ? '\ud83c\udf6b' : Math.random() < 0.82 ? '\u2764\ufe0f' : '\u2728',
        });
      }
    }

    function selectBrand(brand, rippleX, rippleY) {
      activeBrand = brand;
      $$('.choco-bar-chip').forEach((c) => c.classList.toggle('is-selected', c.dataset.brand === brand));
      const noteText = $('#chocoNoteText');
      if (noteText && BRAND_NOTES[brand]) noteText.textContent = BRAND_NOTES[brand];
      poolBars.forEach((b) => { if (b.b === brand) b.bounce = 1; });
      truffles.forEach((t) => { if (t.brand === brand) t.bounce = 1; });
      const { cx, cy } = getPoolBounds();
      addRipple(rippleX ?? cx, rippleY ?? cy, 130);
      spawnBurst(12);
    }

    function drawRoundedRect(x, y, rw, rh, rad) {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + rw - rad, y);
      ctx.quadraticCurveTo(x + rw, y, x + rw, y + rad);
      ctx.lineTo(x + rw, y + rh - rad);
      ctx.quadraticCurveTo(x + rw, y + rh, x + rw - rad, y + rh);
      ctx.lineTo(x + rad, y + rh);
      ctx.quadraticCurveTo(x, y + rh, x, y + rh - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }

    function drawDeck(cx, cy, rx, ry, t) {
      const floor = ctx.createRadialGradient(cx, cy, rx * 0.5, cx, cy, Math.max(w, h) * 0.72);
      floor.addColorStop(0, '#3a0e1b');
      floor.addColorStop(0.55, '#1d060d');
      floor.addColorStop(1, '#080205');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
      ctx.shadowBlur = 46;
      const rim = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      rim.addColorStop(0, '#f3eadb');
      rim.addColorStop(0.32, '#d8c5a3');
      rim.addColorStop(0.66, '#f6efe2');
      rim.addColorStop(1, '#c7ab82');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 34, ry + 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#c89a45';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (const p of deckPetals) {
        const px = cx + Math.cos(p.a) * (rx + 48) * (p.d / 1.15);
        const py = cy + Math.sin(p.a) * (ry + 44) * (p.d / 1.15);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.fillStyle = 'rgba(182, 22, 54, 0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const c of deckCandles) {
        const px = cx + Math.cos(c.a) * (rx + 56);
        const py = cy + Math.sin(c.a) * (ry + 50);
        const flick = 0.88 + 0.12 * Math.sin(t * 7 + c.phase);
        const halo = ctx.createRadialGradient(px, py, 2, px, py, 42 * flick);
        halo.addColorStop(0, 'rgba(255, 220, 145, 0.65)');
        halo.addColorStop(0.5, 'rgba(235, 138, 52, 0.18)');
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, 42 * flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2e4ca';
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3b8';
        ctx.beginPath();
        ctx.arc(px, py, 4.2 * flick, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawSurface(cx, cy, rx, ry, t) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();

      const choco = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.25, rx * 0.08, cx, cy, rx * 1.15);
      choco.addColorStop(0, '#6e3819');
      choco.addColorStop(0.42, '#4a210d');
      choco.addColorStop(0.78, '#2d1206');
      choco.addColorStop(1, '#1a0903');
      ctx.fillStyle = choco;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.06 * (i % 2 === 0 ? 1 : -1) + i * 1.05);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(154, 88, 42, 0.28)' : 'rgba(224, 162, 92, 0.16)';
        ctx.lineWidth = 14 + (i % 3) * 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * (0.28 + i * 0.11), ry * (0.24 + i * 0.1), 0, 0.3, Math.PI * 1.35);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 1.65;
        rp.alpha -= 0.011;
        if (rp.alpha <= 0 || rp.r > rp.maxR) { ripples.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(246, 206, 138, ${rp.alpha * 0.65})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(10, 3, 1, 0.65)';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 2, ry + 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function drawTruffle(tr, cx, cy, rx, ry, t) {
      const x = cx + tr.nx * rx;
      const y = cy + tr.ny * ry + Math.sin(t * 1.5 + tr.phase) * 1.6;
      const scale = 1 + tr.bounce * 0.22;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = 'rgba(12, 4, 2, 0.55)';
      ctx.beginPath();
      ctx.arc(2, 4, tr.r * 1.04, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(-tr.r * 0.3, -tr.r * 0.32, 1, 0, 0, tr.r);
      if (tr.kind === 'ferrero') {
        g.addColorStop(0, '#fff2b8'); g.addColorStop(0.4, '#e0ac38');
        g.addColorStop(0.85, '#8c5e12'); g.addColorStop(1, '#4c2e06');
      } else if (tr.kind === 'dark') {
        g.addColorStop(0, '#7c4728'); g.addColorStop(0.55, '#3b190b'); g.addColorStop(1, '#1a0904');
      } else {
        g.addColorStop(0, '#b87645'); g.addColorStop(0.55, '#6a3619'); g.addColorStop(1, '#2f1408');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, tr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawBar(bar, cx, cy, rx, ry, t) {
      const style = BAR_STYLES[bar.b];
      if (!style) return;
      const sc = clamp(rx / 500, 0.64, 1.08);
      const bw = style.w * sc;
      const bh = style.h * sc;
      const x = cx + bar.nx * rx;
      const y = cy + bar.ny * ry + Math.sin(t * 1.35 + bar.phase) * bar.bobAmp;
      const active = activeBrand === bar.b;
      bar._hit = { x, y, r: Math.max(bw, bh) * 0.56 };

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(bar.rot + Math.sin(t * 0.7 + bar.phase) * 0.03);
      ctx.scale((active ? 1.12 : 1) + bar.bounce * 0.14, (active ? 1.12 : 1) + bar.bounce * 0.14);

      ctx.fillStyle = 'rgba(10, 3, 1, 0.62)';
      drawRoundedRect(-bw * 0.5 + 4, -bh * 0.5 + 7, bw, bh, 6);
      ctx.fill();

      const grad = ctx.createLinearGradient(-bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
      grad.addColorStop(0, style.bg1);
      grad.addColorStop(1, style.bg2);
      ctx.fillStyle = grad;
      if (active) { ctx.shadowColor = 'rgba(255, 224, 132, 0.8)'; ctx.shadowBlur = 22; }
      drawRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(-bw * 0.5, -bh * 0.5, 6 * sc, bh);
      ctx.fillRect(bw * 0.5 - 6 * sc, -bh * 0.5, 6 * sc, bh);

      ctx.strokeStyle = active ? '#fff3c4' : style.rim;
      ctx.lineWidth = active ? 2.2 : 1.3;
      drawRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.35, -bh * 0.5);
      ctx.lineTo(-bw * 0.08, -bh * 0.5);
      ctx.lineTo(-bw * 0.28, bh * 0.5);
      ctx.lineTo(-bw * 0.48, bh * 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = style.text;
      ctx.font = `700 ${Math.round(13.5 * sc)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(style.label, 0, -4 * sc);
      ctx.font = `600 ${Math.round(7.4 * sc)}px "Plus Jakarta Sans", sans-serif`;
      ctx.globalAlpha = 0.88;
      ctx.fillText(style.sub, 0, 9.5 * sc);
      ctx.restore();
    }

    function loop(ts) {
      if (!running || !ctx) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      time += dt;

      ctx.clearRect(0, 0, w, h);
      const { cx, cy, rx, ry } = getPoolBounds();
      drawDeck(cx, cy, rx, ry, time);
      drawSurface(cx, cy, rx, ry, time);
      truffles.forEach((tr) => { tr.bounce = Math.max(0, tr.bounce - dt * 2.4); drawTruffle(tr, cx, cy, rx, ry, time); });
      poolBars.forEach((bar) => { bar.bounce = Math.max(0, bar.bounce - dt * 2.2); drawBar(bar, cx, cy, rx, ry, time); });

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.vy;
        d.vy += 0.14;
        d.rot += d.vrot;
        if (d.y >= d.targetY) { addRipple(d.x, d.targetY, 64); drops.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.font = `${d.size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.emoji, 0, 0);
        ctx.restore();
      }
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (!canvas || running) return;
      running = true;
      lastTs = 0;
      resize();
      if (!poolBars.length) seedPoolLayout();
      spawnBurst(14);
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
      drops.length = 0;
      ripples.length = 0;
    }

    function init() {
      if (!canvas) return;
      resize();
      seedPoolLayout();
      window.addEventListener('resize', () => { if (running) resize(); });
      let lastRipple = 0;
      canvas.addEventListener('pointermove', (e) => {
        if (!running) return;
        const now = performance.now();
        if (now - lastRipple > 140) {
          lastRipple = now;
          const rect = canvas.getBoundingClientRect();
          addRipple(e.clientX - rect.left, e.clientY - rect.top, 65);
        }
      });
      canvas.addEventListener('pointerdown', (e) => {
        if (!running) return;
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        addRipple(px, py, 110);
        for (let i = poolBars.length - 1; i >= 0; i--) {
          const bar = poolBars[i];
          if (bar._hit && Math.hypot(px - bar._hit.x, py - bar._hit.y) <= bar._hit.r) {
            selectBrand(bar.b, px, py);
            return;
          }
        }
      });
      $$('.choco-bar-chip').forEach((chip) => chip.addEventListener('click', () => selectBrand(chip.dataset.brand || 'dairymilk')));
      $('#chocoRainBtn')?.addEventListener('click', () => spawnBurst(42));
    }

    return { init, start, stop };
  })();

  /* --------------------------------------------------------------------------
     6. SLIDE 3 — Permanent Read-Only Polaroid Scrapbook (All 10 Real Memories)
  -------------------------------------------------------------------------- */
  const memories = (() => {
    const PERMANENT_MEMORIES = [
      {
        src: 'assets/Screenshot_20261229_180458_Chrome.jpg',
        caption: 'Ek phool jaisi pyaari si tu, aur har gulab se zyada khoobsurat \u2764\ufe0f\ud83c\udf39',
        date: 'Roses For My Jaan',
        tilt: -2.2,
        tapeTilt: 2.5,
      },
      {
        src: 'assets/Screenshot_20261229_180530_Chrome.jpg',
        caption: 'My cutest Angry Bird with her killer pout & glasses, aur mera seedha-saadha chehra \ud83d\ude0e\u2764\ufe0f',
        date: 'My Drama Queen',
        tilt: 1.9,
        tapeTilt: -2.2,
      },
      {
        src: 'assets/Screenshot_20261229_180539_Chrome.jpg',
        caption: 'Teri aankhon mein kho jaana meri sabse pyaari aadat hai \u2728\ud83e\udd8b',
        date: 'Capture The Moment',
        tilt: -1.4,
        tapeTilt: 1.8,
      },
      {
        src: 'assets/Screenshot_20261229_180704_Chrome.jpg',
        caption: 'Black & white tasveeron mein bhi sabse zyada rang tumse hi aate hain \u2764\ufe0f',
        date: 'Forever Together',
        tilt: 2.3,
        tapeTilt: -2.8,
      },
      {
        src: 'assets/Screenshot_20261229_180801_Chrome.jpg',
        caption: 'Tera chehra dekh ke din ban jaata hai, meri pyaari si muskaan \ud83e\udd0d',
        date: 'Friday \u00b7 December',
        tilt: -1.8,
        tapeTilt: 2.1,
      },
      {
        src: 'assets/Screenshot_20261229_180831_Chrome.jpg',
        caption: 'Thoda sharmana, thoda itraana, aur tera ye pyara sa andaaz mere dil pe raaj karta hai \ud83d\ude18',
        date: 'Cute & Crazy Us',
        tilt: 1.5,
        tapeTilt: -1.6,
      },
      {
        src: 'assets/Screenshot_20261229_180857_Chrome.jpg',
        caption: 'Earphones laga ke ghanto baatein karna \u2014 meri favourite therapy aur mera sukoon \ud83c\udfa7\u2764\ufe0f',
        date: 'Late Night Talks',
        tilt: -2.1,
        tapeTilt: 2.7,
      },
      {
        src: 'assets/Screenshot_20261229_180931_Chrome.jpg',
        caption: 'Khuda ka likha hua sabse khoobsurat chapter ho tum \u2014 you are my 7 minutes \ud83d\udc97',
        date: 'Written By God',
        tilt: 2.0,
        tapeTilt: -2.0,
      },
      {
        src: 'assets/Screenshot_20261229_181001_Chrome.jpg',
        caption: 'Ladenge bhi, manayenge bhi \u2014 per tumse mohabbat kabhi kam nahi hogi \ud83d\ude18\u2764\ufe0f',
        date: 'Madly In Love',
        tilt: -1.6,
        tapeTilt: 2.4,
      },
      {
        src: 'assets/Screenshot_20261229_181032_Chrome.jpg',
        caption: 'One Love, One Heart, One Person\u2026 hamesha sirf aur sirf Tum \ud83e\udd70\u2764\ufe0f',
        date: 'My Ardhangini Ji',
        tilt: 1.7,
        tapeTilt: -2.3,
      },
    ];

    function init() {
      const grid = $('#memoriesGrid');
      if (!grid) return;
      grid.innerHTML = PERMANENT_MEMORIES.map((item, idx) => `
        <article class="polaroid-card" style="--tilt: ${item.tilt}deg; --tape-tilt: ${item.tapeTilt}deg;">
          <span class="polaroid-tape" aria-hidden="true"></span>
          <span class="polaroid-heart-pin" aria-hidden="true">\u2665</span>
          <div class="polaroid-media-wrap">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.caption)}" data-mem-idx="${idx}" />
          </div>
          <div class="polaroid-body">
            <p class="polaroid-caption-text">${escapeHtml(item.caption)}</p>
            <span class="polaroid-date-text">${escapeHtml(item.date)}</span>
          </div>
        </article>
      `).join('');

      const modal = $('#lightboxModal');
      const img = $('#lightboxImg');
      const cap = $('#lightboxCaption');
      const dt = $('#lightboxDate');

      grid.addEventListener('click', (e) => {
        const target = e.target.closest('img[data-mem-idx]');
        if (!target) return;
        const item = PERMANENT_MEMORIES[Number(target.dataset.memIdx)];
        if (!item) return;
        img.src = item.src;
        img.alt = item.caption;
        cap.textContent = item.caption;
        dt.textContent = item.date;
        modal.hidden = false;
      });

      $('#lightboxClose')?.addEventListener('click', () => { modal.hidden = true; });
      modal?.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
    }

    return { init };
  })();

  /* --------------------------------------------------------------------------
     7. SLIDE 4 — Japanese Hanabi Fireworks Engine (with Lake Reflections)
  -------------------------------------------------------------------------- */
  const fireworks = (() => {
    const canvas = $('#fireworksCanvas');
    const ctx = canvas.getContext('2d');
    const flashEl = $('#skyFlash');
    let w = 0;
    let h = 0;
    let dpr = 1;
    let running = false;
    let rafId = null;
    let lastAuto = 0;
    const rockets = [];
    const sparks = [];
    const palettes = [
      ['#ff4d6d', '#ff8fa3', '#ffd6e0'],
      ['#ffd166', '#ffea99', '#fff8d6'],
      ['#c77dff', '#e0aaff', '#ff70a6'],
      ['#ff5d8f', '#ffb3c6', '#ffe066'],
      ['#ff3c5c', '#ffd166', '#d88cff'],
    ];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function launchRocket(tx, ty) {
      const targetX = tx ?? w * (0.14 + Math.random() * 0.72);
      const targetY = ty ?? h * (0.12 + Math.random() * 0.34);
      const sx = targetX + (Math.random() - 0.5) * 90;
      const sy = h * 0.78;
      rockets.push({
        x: sx,
        y: sy,
        vx: (targetX - sx) / 38,
        vy: (targetY - sy) / 38,
        targetY,
        palette: palettes[Math.floor(Math.random() * palettes.length)],
        shape: Math.random() < 0.16 ? 'heart' : Math.random() < 0.45 ? 'willow' : 'chrysanthemum',
        trail: [],
      });
    }

    function explode(r) {
      const isHeart = r.shape === 'heart';
      const isWillow = r.shape === 'willow';
      const count = isHeart ? 56 : isWillow ? 88 : 74;
      const baseSpeed = (Math.min(w, h) / 145) * (0.85 + Math.random() * 0.55);

      if (flashEl) {
        flashEl.style.background = `radial-gradient(circle at 50% 28%, ${r.palette[0]}, transparent 68%)`;
        flashEl.style.opacity = '0.26';
        clearTimeout(flashEl._t);
        flashEl._t = setTimeout(() => { flashEl.style.opacity = '0'; }, 190);
      }

      for (let i = 0; i < count; i++) {
        let vx;
        let vy;
        if (isHeart) {
          const t = (i / count) * Math.PI * 2;
          vx = 16 * Math.pow(Math.sin(t), 3) * 0.24;
          vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.24;
        } else {
          const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          const spd = baseSpeed * (i % 3 === 0 ? 0.68 : 1) * (0.82 + Math.random() * 0.34);
          vx = Math.cos(angle) * spd;
          vy = Math.sin(angle) * spd;
        }
        sparks.push({
          x: r.x, y: r.y, prevX: r.x, prevY: r.y, vx, vy,
          color: r.palette[i % r.palette.length],
          life: 1,
          decay: isWillow ? 0.008 + Math.random() * 0.005 : 0.012 + Math.random() * 0.008,
          size: isWillow ? 2.1 : 2.3 + Math.random() * 1.1,
          gravity: isWillow ? 0.068 : 0.042,
          drag: isWillow ? 0.975 : 0.982,
          twinkle: Math.random() > 0.4,
        });
      }
    }

    function grandFinale() {
      [0.22, 0.38, 0.5, 0.62, 0.78].forEach((p, idx) => {
        setTimeout(() => { if (running) launchRocket(w * p, h * (0.14 + (idx % 2) * 0.14)); }, idx * 170);
      });
    }

    function frame(now) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      if (now - lastAuto > 920 + Math.random() * 480) {
        lastAuto = now;
        launchRocket();
        if (Math.random() < 0.38) setTimeout(() => { if (running) launchRocket(); }, 220);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();
        r.x += r.vx; r.y += r.vy;
        ctx.strokeStyle = 'rgba(255, 224, 152, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
        ctx.stroke();
        ctx.fillStyle = '#fff5d4';
        ctx.beginPath(); ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2); ctx.fill();
        if (r.y <= r.targetY) { explode(r); rockets.splice(i, 1); }
      }
      const waterLine = h * 0.79;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x; s.prevY = s.y;
        s.vx *= s.drag; s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx; s.y += s.vy; s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        const alpha = Math.max(0, s.life * (s.twinkle && s.life < 0.45 ? (Math.sin(now * 0.04 + i) > 0 ? 1 : 0.25) : 1));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color; ctx.lineWidth = s.size; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.prevX, s.prevY); ctx.lineTo(s.x, s.y); ctx.stroke();
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.size * 0.85, 0, Math.PI * 2); ctx.fill();
        if (s.y < waterLine) {
          const ry = waterLine + (waterLine - s.y) * 0.42;
          if (ry < h) {
            ctx.globalAlpha = alpha * 0.3;
            ctx.beginPath(); ctx.ellipse(s.x + Math.sin(now * 0.008 + ry * 0.14) * 3.5, ry, s.size * 2.2, s.size * 0.8, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true; resize(); lastAuto = performance.now() - 400;
      setTimeout(() => { if (running) grandFinale(); }, 250);
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false; cancelAnimationFrame(rafId);
      rockets.length = 0; sparks.length = 0; ctx.clearRect(0, 0, w, h);
    }

    function init() {
      resize();
      window.addEventListener('resize', () => { if (running) resize(); });
      canvas.addEventListener('pointerdown', (e) => {
        if (!running) return;
        const rect = canvas.getBoundingClientRect();
        launchRocket(e.clientX - rect.left, Math.min(e.clientY - rect.top, h * 0.56));
      });
      $('#grandBurstBtn')?.addEventListener('click', (e) => { e.stopPropagation(); grandFinale(); });
    }

    return { init, start, stop };
  })();

  /* --------------------------------------------------------------------------
     8. SLIDE 5 — Second Special Message (Exact Verbatim Hinglish Typing)
  -------------------------------------------------------------------------- */
  const typingScene = (() => {
    const EXACT_LINES = [
      'Happy new year my sweetheart,',
      'tum meri jaan ho pgli aur me chaht hu zindagi ka har saal hum sath bitye',
      'baki tumhra khayal rakhne ki puri zimmedari meri ,',
      'you dont worry tumko kbhi kisi baat ko leke regret nhi hoga',
      'na humre future ko leke na kisi bat ko leke ,',
      'baki mummy ji papa ji ko manane ki zimmedari puri meri',
      'mei unko mna lunga....',
    ];
    let timer = null;
    let lineIdx = 0;
    let charIdx = 0;
    const container = $('#typingMessage');

    function render(upTo, slice, showCursor = true) {
      let html = '';
      for (let i = 0; i < upTo; i++) html += `<span class="typing-line">${escapeHtml(EXACT_LINES[i])}</span>`;
      if (upTo < EXACT_LINES.length) {
        html += `<span class="typing-line">${escapeHtml(slice)}${showCursor ? '<span class="typing-cursor" aria-hidden="true"></span>' : ''}</span>`;
      }
      container.innerHTML = html;
    }

    function step() {
      if (STATE.currentSlide !== 4) return;
      if (lineIdx >= EXACT_LINES.length) { render(EXACT_LINES.length, '', false); return; }
      const line = EXACT_LINES[lineIdx];
      charIdx++;
      render(lineIdx, line.slice(0, charIdx), true);
      if (charIdx >= line.length) { lineIdx++; charIdx = 0; timer = setTimeout(step, 540); }
      else {
        const ch = line[charIdx - 1];
        timer = setTimeout(step, ch === ',' ? 180 : ch === '.' ? 260 : 38 + Math.random() * 24);
      }
    }

    function start() { clearTimeout(timer); lineIdx = 0; charIdx = 0; render(0, '', true); timer = setTimeout(step, 380); }
    function revealAll() { clearTimeout(timer); render(EXACT_LINES.length, '', false); }
    function init() {
      $('#replayTypingBtn')?.addEventListener('click', start);
      $('#revealTypingBtn')?.addEventListener('click', revealAll);
    }

    return { init, start };
  })();

  /* --------------------------------------------------------------------------
     9. SLIDE 6 — Permanent Dance Video Player (Video Audio On · Site Song Paused)
  -------------------------------------------------------------------------- */
  const danceVideo = (() => {
    const stageEl = $('#danceDropStage');
    const videoEl = $('#danceVideoEl');
    const playPauseBtn = $('#dancePlayPauseBtn');
    const playPauseLabel = $('#danceToggleLabel');
    const replayBtn = $('#hudReplayBtn');
    const toggleNoteBtn = $('#toggleFinaleNoteBtn');
    const finaleOverlay = $('#finaleOverlay');
    let noteOpen = false;

    function enableAudio() {
      if (!videoEl) return;
      videoEl.muted = false;
      videoEl.defaultMuted = false;
      if (videoEl.volume === 0) videoEl.volume = 1;
    }

    function syncUI() {
      if (playPauseLabel && videoEl) {
        playPauseLabel.textContent = videoEl.paused ? 'Play Video' : 'Pause Video';
      }
    }

    function openNote() {
      noteOpen = true;
      stageEl?.classList.add('is-finale');
      finaleOverlay?.classList.add('is-visible', 'show-line-1', 'show-line-2');
      if (toggleNoteBtn) toggleNoteBtn.textContent = 'Hide Note';
    }

    function closeNote() {
      noteOpen = false;
      stageEl?.classList.remove('is-finale');
      finaleOverlay?.classList.remove('is-visible', 'show-line-1', 'show-line-2');
      if (toggleNoteBtn) toggleNoteBtn.textContent = 'Love Note \u2764';
    }

    function start() {
      closeNote();
      enableAudio();
      videoEl?.play().catch(() => {});
      syncUI();
    }

    function stop() {
      if (videoEl && !videoEl.paused) videoEl.pause();
    }

    function init() {
      if (videoEl) {
        enableAudio();
        videoEl.addEventListener('play', syncUI);
        videoEl.addEventListener('playing', syncUI);
        videoEl.addEventListener('pause', syncUI);
      }
      playPauseBtn?.addEventListener('click', () => {
        if (!videoEl) return;
        enableAudio();
        if (videoEl.paused) videoEl.play().catch(() => {});
        else videoEl.pause();
        syncUI();
      });
      replayBtn?.addEventListener('click', () => {
        if (!videoEl) return;
        enableAudio();
        closeNote();
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {});
        syncUI();
      });
      toggleNoteBtn?.addEventListener('click', () => (noteOpen ? closeNote() : openNote()));
      $('#replayDanceBtn')?.addEventListener('click', closeNote);
      $('#restartAllBtn')?.addEventListener('click', () => goToSlide(0));
      syncUI();
    }

    return { init, start, stop };
  })();

  /* --------------------------------------------------------------------------
     10. App Bootstrap
  -------------------------------------------------------------------------- */
  function initApp() {
    ambient.init();
    loveLetter.init();
    chocolatePool.init();
    memories.init();
    fireworks.init();
    typingScene.init();
    danceVideo.init();
    updateProgressUI(0);
    music.syncUI();

    $('#beginBtn')?.addEventListener('click', () => {
      STATE.started = true;
      document.body.classList.remove('no-scroll');
      $('#welcomeCurtain')?.classList.add('is-dismissed');
      music.start();
    });

    $('#musicPlayBtn')?.addEventListener('click', music.togglePlay);
    $('#musicMuteBtn')?.addEventListener('click', music.toggleMute);

    $$('.step-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.goto);
        if (!Number.isNaN(idx)) goToSlide(idx);
      });
    });

    document.addEventListener('click', (e) => {
      const nextBtn = e.target.closest('[data-next]');
      if (nextBtn) { goToSlide(Number(nextBtn.dataset.next)); return; }
      const prevBtn = e.target.closest('[data-prev]');
      if (prevBtn) goToSlide(Number(prevBtn.dataset.prev));
    });

    document.addEventListener('keydown', (e) => {
      if (!STATE.started) return;
      if (e.key === 'ArrowRight' && STATE.currentSlide < STATE.totalSlides - 1) goToSlide(STATE.currentSlide + 1);
      else if (e.key === 'ArrowLeft' && STATE.currentSlide > 0) goToSlide(STATE.currentSlide - 1);
      else if (e.key === 'Escape') {
        const modal = $('#lightboxModal');
        if (modal && !modal.hidden) modal.hidden = true;
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
  else initApp();
})();
