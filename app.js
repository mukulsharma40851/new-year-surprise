/* ============================================================================
   A Night For Us — Interactive 5-Slide Romantic New Year Experience
   Features:
   - Ambient rose petals, sparkles & rising hearts canvas
   - Web Audio API romantic piano/pad synthesizer (Slides 1–4 ballad, Slide 5 waltz)
   - Slide 1: Sealed unfolding cream love letter with editable localStorage persistence
   - Slide 2: Polaroid scrapbook gallery with IndexedDB photo & video uploads
   - Slide 3: Real-time Japanese Hanabi fireworks canvas with lake reflections
   - Slide 4: Line-by-line Hinglish heartfelt typing animation (exact wording)
   - Slide 5: Sparkling disco ballroom & choreographed couple waltz, spin & kiss
============================================================================ */

(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     Shared Utilities
  -------------------------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const STORAGE_KEYS = {
    letterText: 'ny_surprise_letter_text_v1',
    letterSign: 'ny_surprise_letter_sign_v1',
    sampleHidden: 'ny_surprise_samples_hidden_v1',
  };

  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    const el = $('#globalToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, duration);
  }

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

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOut(t) {
    const c = clamp(t, 0, 1);
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  /* --------------------------------------------------------------------------
     Global State
  -------------------------------------------------------------------------- */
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
    'Gathering our favourite memories\u2026',
    'Lighting up the Kyoto midnight sky\u2026',
    'Writing straight from my heart\u2026',
    'Starting Janam Janam in our starry ballroom\u2026',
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

    function init() {
      resize();
      const isMobile = w < 640;
      const petalCount = isMobile ? 16 : 26;
      const sparkleCount = isMobile ? 22 : 40;
      const heartCount = isMobile ? 6 : 10;
      for (let i = 0; i < petalCount; i++) petals.push(createPetal(true));
      for (let i = 0; i < sparkleCount; i++) sparkles.push(createSparkle(true));
      for (let i = 0; i < heartCount; i++) hearts.push(createHeart(true));
      window.addEventListener('resize', resize);
      requestAnimationFrame(loop);
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const scaleX = 0.55 + 0.45 * Math.abs(Math.cos(p.flip));
      ctx.scale(scaleX, 1);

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

      // Gentle density boost on Slides 5 and 6 (Heartfelt Message & Anime Dance)
      const boostHearts = STATE.currentSlide === 4 || STATE.currentSlide === 5;

      for (const s of sparkles) {
        s.y += s.vy;
        s.phase += s.speed;
        if (s.y < -12) {
          s.y = h + 10;
          s.x = Math.random() * w;
        }
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = s.gold
          ? `rgba(245, 214, 146, ${a})`
          : `rgba(255, 198, 214, ${a * 0.8})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fade petals slightly during fireworks so sky stays crystal clear
      const petalOpacityMul = STATE.currentSlide === 3 ? 0.28 : 1;
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.sway += p.swaySpeed;
        p.flip += p.flipSpeed;
        p.rot += p.vrot;
        p.x += p.vx + Math.sin(p.sway) * 0.45;
        p.y += p.vy;
        if (p.y > h + 30 || p.x < -40 || p.x > w + 40) {
          petals[i] = createPetal(false);
        }
        ctx.save();
        ctx.globalAlpha = petalOpacityMul;
        drawPetal(p);
        ctx.restore();
      }

      for (const ht of hearts) {
        ht.y += ht.vy * (boostHearts ? 1.25 : 0.9);
        ht.sway += 0.015;
        if (ht.y < -26) {
          ht.y = h + 24;
          ht.x = Math.random() * w;
        }
        const a = ht.alpha * (boostHearts ? 1.55 : STATE.currentSlide === 3 ? 0.2 : 0.72);
        drawHeart(ht.x + Math.sin(ht.sway) * 10, ht.y, ht.size, Math.min(a, 0.48));
      }

      requestAnimationFrame(loop);
    }

    return { init };
  })();

  /* --------------------------------------------------------------------------
     2. Web Audio API Romantic Music Synthesizer
        Zero external file failures — dreamy piano + warm velvet pad!
  -------------------------------------------------------------------------- */
  const music = (() => {
    let ctx = null;
    let masterGain = null;
    let padGain = null;
    let stepTimer = null;
    let beat = 0;
    let mode = 'janam'; // Global Janam Janam soundtrack across ALL 6 slides
    let customAudioEl = null;
    let customSongName = '';
    const SONG_DB_NAME = 'CustomSongDB';
    const SONG_STORE = 'song';

    // Fmaj7 -> Dm9 -> Bbmaj7 -> Csus4/C (Slides 1–5 warm ambient ballad)
    const BALLAD_CHORDS = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [116.54, 174.61, 233.08, 293.66], // Bbmaj7
      [130.81, 196.0, 261.63, 329.63], // C
    ];
    const BALLAD_MELODY = [
      [523.25, 0, 659.25, 0, 587.33, 523.25, 440.0, 0],
      [523.25, 0, 587.33, 0, 659.25, 587.33, 523.25, 0],
      [587.33, 0, 698.46, 0, 659.25, 587.33, 466.16, 0],
      [523.25, 0, 587.33, 659.25, 523.25, 0, 392.0, 0],
    ];

    // Passionate C# minor Bollywood romantic ballad progression (Janam Janam inspired)
    // C#m -> B -> A -> G#m / B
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

    function openSongDB() {
      return new Promise((resolve) => {
        if (!('indexedDB' in window)) return resolve(null);
        const req = indexedDB.open(SONG_DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(SONG_STORE)) db.createObjectStore(SONG_STORE);
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
      });
    }

    async function saveCustomSong(file) {
      const db = await openSongDB();
      if (!db) return;
      try {
        const tx = db.transaction(SONG_STORE, 'readwrite');
        tx.objectStore(SONG_STORE).put({ name: file.name, blob: file }, 'track');
      } catch (_) {}
    }

    async function restoreCustomSong() {
      const db = await openSongDB();
      if (!db) return;
      try {
        const tx = db.transaction(SONG_STORE, 'readonly');
        const req = tx.objectStore(SONG_STORE).get('track');
        req.onsuccess = () => {
          const rec = req.result;
          if (rec && rec.blob) {
            attachAudioBlob(rec.blob, rec.name || 'Janam Janam.mp3', false);
          }
        };
      } catch (_) {}
    }

    function updateSongLabel() {
      const label = $('#songPlayingLabel');
      if (!label) return;
      if (customAudioEl && customSongName) {
        label.textContent = `\u266b Now Playing: ${customSongName} (Custom Track)`;
      } else {
        label.textContent = '\u266b Janam Janam \u2014 Romantic Instrumental (Load MP3 for original vocals)';
      }
    }

    function attachAudioBlob(blob, name, autoPlayNow = true) {
      if (customAudioEl) {
        customAudioEl.pause();
        if (customAudioEl.dataset.objUrl) URL.revokeObjectURL(customAudioEl.dataset.objUrl);
      }
      const url = URL.createObjectURL(blob);
      customAudioEl = new Audio(url);
      customAudioEl.dataset.objUrl = url;
      customAudioEl.loop = true;
      customAudioEl.volume = STATE.audioMuted ? 0 : 0.82;
      customSongName = name;
      updateSongLabel();
      if (autoPlayNow && mode === 'janam' && STATE.audioPlaying) {
        clearTimeout(stepTimer);
        if (ctx && masterGain) masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
        customAudioEl.play().catch(() => {});
      }
    }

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

    function playPianoNote(freq, duration, volume = 0.14, shimmer = false) {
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

    function playPadChord(freqs, duration) {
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
      // Pause synth notes while custom MP3 plays on Slide 6
      if (mode === 'janam' && customAudioEl) return;

      if (mode === 'ballad') {
        const bar = Math.floor(beat / 8) % BALLAD_CHORDS.length;
        const pos = beat % 8;
        const chord = BALLAD_CHORDS[bar];
        const melodyNote = BALLAD_MELODY[bar][pos];

        if (pos === 0) playPadChord(chord, 4.9);
        if (pos % 2 === 0) {
          playPianoNote(chord[pos / 2] * 2, 2.2, 0.085, false);
        }
        if (melodyNote) {
          playPianoNote(melodyNote, 2.35, 0.125, false);
        }
      } else {
        const bar = Math.floor(beat / 8) % JANAM_CHORDS.length;
        const pos = beat % 8;
        const chord = JANAM_CHORDS[bar];
        const melodyNote = JANAM_MELODY[bar][pos];

        if (pos === 0) {
          playPadChord(chord, 4.6);
          playPianoNote(chord[0] * 0.5, 1.8, 0.16, false);
        }
        if (pos === 4) {
          playPianoNote(chord[0] * 0.5, 1.4, 0.11, false);
        }
        if (pos % 2 === 0) {
          playPianoNote(chord[Math.min(pos / 2, 3)] * 2, 1.9, 0.08, false);
        }
        if (melodyNote) {
          playPianoNote(melodyNote, 2.2, 0.135, pos === 0 || pos === 3);
        }
      }

      beat++;
      const intervalMs = mode === 'ballad' ? 620 : 540;
      stepTimer = setTimeout(tick, intervalMs);
    }

    function syncUI() {
      const iconPlay = $('#iconPlay');
      const iconPause = $('#iconPause');
      const muteBtn = $('#musicMuteBtn');
      const iconMuted = $('#iconMuted');
      const eqBars = muteBtn?.querySelector('.eq-bars');
      const hudMusicLabel = $('#hudMusicLabel');
      const hudMuteLabel = $('#hudMuteLabel');

      const playBtn = $('#musicPlayBtn');
      if (playBtn) playBtn.setAttribute('aria-label', STATE.audioPlaying ? 'Pause romantic music' : 'Play romantic music');
      if (iconPlay) iconPlay.toggleAttribute('hidden', STATE.audioPlaying);
      if (iconPause) iconPause.toggleAttribute('hidden', !STATE.audioPlaying);
      if (muteBtn) {
        muteBtn.classList.toggle('is-paused', !STATE.audioPlaying || STATE.audioMuted);
        muteBtn.setAttribute('aria-label', STATE.audioMuted ? 'Unmute music' : 'Mute music');
      }
      if (eqBars) eqBars.hidden = STATE.audioMuted;
      if (iconMuted) iconMuted.toggleAttribute('hidden', !STATE.audioMuted);
      if (hudMusicLabel) hudMusicLabel.textContent = STATE.audioPlaying ? 'Pause Music' : 'Play Music';
      if (hudMuteLabel) hudMuteLabel.textContent = STATE.audioMuted ? 'Unmute' : 'Mute';
      updateSongLabel();
    }

    async function start() {
      if (!ensureContext()) return;
      if (ctx.state === 'suspended') {
        try { await ctx.resume(); } catch (_) {}
      }
      STATE.audioPlaying = true;
      clearTimeout(stepTimer);
      if (mode === 'janam' && customAudioEl) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
        customAudioEl.volume = STATE.audioMuted ? 0 : 0.82;
        customAudioEl.play().catch(() => {});
      } else {
        if (customAudioEl) customAudioEl.pause();
        const targetVol = STATE.audioMuted ? 0.0001 : 0.72;
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(targetVol, ctx.currentTime + 0.8);
        tick();
      }
      syncUI();
    }

    function pause() {
      STATE.audioPlaying = false;
      clearTimeout(stepTimer);
      if (customAudioEl) customAudioEl.pause();
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      }
      syncUI();
    }

    function togglePlay() {
      if (STATE.audioPlaying) pause();
      else start();
    }

    function toggleMute() {
      STATE.audioMuted = !STATE.audioMuted;
      if (customAudioEl) customAudioEl.volume = STATE.audioMuted ? 0 : 0.82;
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(
          STATE.audioMuted || !STATE.audioPlaying || (mode === 'janam' && customAudioEl) ? 0.0001 : 0.72,
          ctx.currentTime + 0.25
        );
      }
      syncUI();
    }

    function setMode(nextMode) {
      if (mode === nextMode) return;
      mode = nextMode;
      beat = 0;
      if (STATE.audioPlaying) start();
      syncUI();
    }

    async function loadCustomFile(file) {
      if (!file || !file.type.startsWith('audio/')) {
        showToast('Please select a valid audio / MP3 file.');
        return;
      }
      attachAudioBlob(file, file.name, true);
      await saveCustomSong(file);
      showToast(`Loaded "${file.name}" for our dance \u266b\u2764\ufe0f`);
      syncUI();
    }

    function init() {
      restoreCustomSong();
      const input = $('#customSongInput');
      if (input) {
        input.addEventListener('change', (e) => {
          const f = e.target.files?.[0];
          if (f) loadCustomFile(f);
          e.target.value = '';
        });
      }
    }

    return { init, start, pause, togglePlay, toggleMute, setMode, syncUI };
  })();

  /* --------------------------------------------------------------------------
     3. Slide Navigation, Loading Curtain & Progress Indicator
  -------------------------------------------------------------------------- */
  function updateProgressUI(index) {
    const dots = $$('.step-dot');
    const connectors = $$('.step-connector');
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      dot.classList.toggle('is-complete', i < index);
      dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
    connectors.forEach((conn, i) => {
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
    if (index === 1) {
      chocolatePool.start();
    } else {
      chocolatePool.stop();
    }

    if (index === 3) {
      fireworks.start();
    } else {
      fireworks.stop();
    }

    if (index === 4) {
      typingScene.start();
    }

    if (index === 5) {
      ballroom.start(true);
    } else {
      ballroom.stop();
    }
    music.setMode('janam');
  }

  function goToSlide(targetIndex, { skipLoader = false } = {}) {
    const next = clamp(targetIndex, 0, STATE.totalSlides - 1);
    if (STATE.isTransitioning || (next === STATE.currentSlide && !skipLoader)) return;

    const loader = $('#slideLoader');
    const loaderText = $('#loaderText');

    const switchNow = () => {
      $$('.slide').forEach((s, i) => {
        s.classList.toggle('is-active', i === next);
      });
      STATE.currentSlide = next;
      updateProgressUI(next);
      window.scrollTo({ top: 0, behavior: 'instant' });
      onEnterSlide(next);
    };

    if (skipLoader) {
      switchNow();
      return;
    }

    STATE.isTransitioning = true;
    if (loaderText) loaderText.textContent = LOADER_MESSAGES[next] || 'Preparing your next surprise\u2026';
    loader.classList.add('is-visible');

    setTimeout(() => {
      switchNow();
    }, 460);

    setTimeout(() => {
      loader.classList.remove('is-visible');
      STATE.isTransitioning = false;
    }, 920);
  }

  /* --------------------------------------------------------------------------
     4. SLIDE 1 — Interactive Love Letter (Blank default, Edit + Save)
  -------------------------------------------------------------------------- */
  const loveLetter = (() => {
    const closedCard = $('#letterClosed');
    const openedCard = $('#letterOpened');
    const readMode = $('#letterReadMode');
    const editMode = $('#letterEditMode');
    const displayEl = $('#letterDisplay');
    const blankHint = $('#letterBlankHint');
    const signEl = $('#letterSignature');
    const textarea = $('#letterTextarea');
    const signInput = $('#signatureInput');

    function getSaved() {
      return {
        text: localStorage.getItem(STORAGE_KEYS.letterText) || '',
        sign: localStorage.getItem(STORAGE_KEYS.letterSign) || 'Yours, always',
      };
    }

    function renderRead() {
      const { text, sign } = getSaved();
      const hasText = text.trim().length > 0;
      displayEl.textContent = hasText ? text : '';
      displayEl.classList.toggle('is-blank', !hasText);
      blankHint.hidden = hasText;
      signEl.textContent = `${sign || 'Yours, always'} \u2764`;
    }

    function openLetter() {
      renderRead();
      closedCard.hidden = true;
      openedCard.hidden = false;
      readMode.hidden = false;
      editMode.hidden = true;
      // Re-trigger smooth unfolding animation
      openedCard.style.animation = 'none';
      void openedCard.offsetHeight;
      openedCard.style.animation = '';
    }

    function foldLetter() {
      openedCard.hidden = true;
      closedCard.hidden = false;
    }

    function enterEdit() {
      const { text, sign } = getSaved();
      textarea.value = text;
      signInput.value = sign;
      readMode.hidden = true;
      editMode.hidden = false;
      setTimeout(() => textarea.focus(), 60);
    }

    function saveLetter() {
      const text = textarea.value;
      const sign = signInput.value.trim() || 'Yours, always';
      try {
        localStorage.setItem(STORAGE_KEYS.letterText, text);
        localStorage.setItem(STORAGE_KEYS.letterSign, sign);
      } catch (_) {}
      renderRead();
      editMode.hidden = true;
      readMode.hidden = false;
      showToast(text.trim() ? 'Your love letter is saved \u2764\ufe0f' : 'Letter cleared and saved.');
    }

    function cancelEdit() {
      editMode.hidden = true;
      readMode.hidden = false;
    }

    function clearDraft() {
      textarea.value = '';
      textarea.focus();
    }

    function init() {
      renderRead();
      $('#openLetterBtn').addEventListener('click', openLetter);
      $('#foldLetterBtn').addEventListener('click', foldLetter);
      $('#closeLetterBtn').addEventListener('click', foldLetter);
      $('#editLetterBtn').addEventListener('click', enterEdit);
      $('#saveLetterBtn').addEventListener('click', saveLetter);
      $('#cancelEditBtn').addEventListener('click', cancelEdit);
      $('#clearLetterBtn').addEventListener('click', clearDraft);
    }

    return { init };
  })();

  /* --------------------------------------------------------------------------
     5. SLIDE 2 — Polaroid Memories Scrapbook (IndexedDB Persistence)
  -------------------------------------------------------------------------- */
  const memories = (() => {
    const DB_NAME = 'RomanticMemoriesDB';
    const STORE_NAME = 'items';
    const DB_VERSION = 1;

    const SAMPLE_ITEMS = [
      {
        id: 'sample-1',
        type: 'image',
        src: 'assets/memory_hands_lights.jpg',
        caption: 'Walking under fairy lights, hand in hand',
        date: 'Favourite Evening',
        tilt: -2.4,
        tapeTilt: 3,
        isSample: true,
        order: 1,
      },
      {
        id: 'sample-2',
        type: 'image',
        src: 'assets/memory_evening_dinner.jpg',
        caption: 'Candlelight, laughter, and just the two of us',
        date: 'Dinner Date',
        tilt: 2.1,
        tapeTilt: -2.5,
        isSample: true,
        order: 2,
      },
      {
        id: 'sample-3',
        type: 'image',
        src: 'assets/memory_stargazing_night.jpg',
        caption: 'Late-night talks under the quiet city stars',
        date: 'Midnight Promise',
        tilt: -1.5,
        tapeTilt: 2,
        isSample: true,
        order: 3,
      },
    ];

    let db = null;
    let memoryItems = [];
    const activeObjectUrls = new Map();
    let replacingId = null;

    function openDB() {
      return new Promise((resolve) => {
        if (!('indexedDB' in window)) {
          resolve(null);
          return;
        }
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const database = e.target.result;
          if (!database.objectStoreNames.contains(STORE_NAME)) {
            database.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
      });
    }

    function dbGetAll() {
      return new Promise((resolve) => {
        if (!db) return resolve([]);
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => resolve([]);
        } catch (_) {
          resolve([]);
        }
      });
    }

    function dbPut(record) {
      return new Promise((resolve) => {
        if (!db) return resolve(false);
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(record);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    }

    function dbDelete(id) {
      return new Promise((resolve) => {
        if (!db) return resolve(false);
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    }

    function getHiddenSamples() {
      try {
        return new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.sampleHidden) || '[]'));
      } catch (_) {
        return new Set();
      }
    }

    function hideSample(id) {
      const set = getHiddenSamples();
      set.add(id);
      try {
        localStorage.setItem(STORAGE_KEYS.sampleHidden, JSON.stringify(Array.from(set)));
      } catch (_) {}
    }

    function getMediaUrl(item) {
      if (item.blob) {
        if (!activeObjectUrls.has(item.id)) {
          activeObjectUrls.set(item.id, URL.createObjectURL(item.blob));
        }
        return activeObjectUrls.get(item.id);
      }
      return item.src || '';
    }

    function releaseUrl(id) {
      if (activeObjectUrls.has(id)) {
        URL.revokeObjectURL(activeObjectUrls.get(id));
        activeObjectUrls.delete(id);
      }
    }

    function renderGrid() {
      const grid = $('#memoriesGrid');
      if (!grid) return;

      if (!memoryItems.length) {
        grid.innerHTML = `
          <div class="memories-empty">
            <h3>Your scrapbook awaits</h3>
            <p>Upload favourite photographs or videos above to fill these pages with your story.</p>
          </div>`;
        return;
      }

      grid.innerHTML = memoryItems.map((item) => {
        const url = getMediaUrl(item);
        const tilt = Number.isFinite(item.tilt) ? item.tilt : -1.5;
        const tapeTilt = Number.isFinite(item.tapeTilt) ? item.tapeTilt : 1.5;
        const mediaHtml = item.type === 'video'
          ? `<video src="${escapeHtml(url)}" controls playsinline preload="metadata"></video>`
          : `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.caption || 'Our memory')}" data-lightbox="${escapeHtml(item.id)}" />`;

        return `
          <article class="polaroid-card" data-id="${escapeHtml(item.id)}" style="--tilt: ${tilt}deg; --tape-tilt: ${tapeTilt}deg;">
            <span class="polaroid-tape" aria-hidden="true"></span>
            <span class="polaroid-heart-pin" aria-hidden="true">${item.type === 'video' ? '\u2764\ufe0f' : '\u2665'}</span>
            <div class="polaroid-media-wrap">
              ${mediaHtml}
              ${item.isSample ? '<span class="sample-ribbon">Sample &middot; Replaceable</span>' : ''}
            </div>
            <div class="polaroid-body">
              <textarea
                rows="2"
                class="polaroid-caption-input"
                placeholder="Write a sweet memory caption\u2026"
                data-field="caption"
                aria-label="Memory caption"
              >${escapeHtml(item.caption || '')}</textarea>
              <input
                type="text"
                class="polaroid-date-input"
                value="${escapeHtml(item.date || '')}"
                placeholder="Add a date or place"
                data-field="date"
                aria-label="Memory date"
              />
              <div class="polaroid-actions">
                <button type="button" class="polaroid-btn" data-action="replace">Replace</button>
                <button type="button" class="polaroid-btn is-delete" data-action="delete">Delete</button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    function flashUploadStatus(msg) {
      const el = $('#uploadToast');
      if (!el) return;
      el.textContent = msg;
      el.hidden = false;
      clearTimeout(el._timer);
      el._timer = setTimeout(() => { el.hidden = true; }, 3200);
    }

    async function addFiles(fileList) {
      const files = Array.from(fileList || []).filter(
        (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
      );
      if (!files.length) {
        flashUploadStatus('Please choose valid image or video files.');
        return;
      }

      for (const file of files) {
        const isVideo = file.type.startsWith('video/');
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        const record = {
          id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type: isVideo ? 'video' : 'image',
          blob: file,
          caption: baseName || (isVideo ? 'Our special video moment' : 'One of my favourite memories'),
          date: new Date().toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
          tilt: +(Math.random() * 5 - 2.5).toFixed(2),
          tapeTilt: +(Math.random() * 6 - 3).toFixed(2),
          isSample: false,
          order: Date.now() + Math.random(),
        };
        memoryItems.push(record);
        await dbPut(record);
      }

      renderGrid();
      flashUploadStatus(`Added ${files.length} ${files.length === 1 ? 'memory' : 'memories'} to your scrapbook \u2764\ufe0f`);
    }

    async function replaceItemWithFile(id, file) {
      if (!file || (!file.type.startsWith('image/') && !file.type.startsWith('video/'))) return;
      const idx = memoryItems.findIndex((m) => m.id === id);
      if (idx === -1) return;

      const old = memoryItems[idx];
      releaseUrl(old.id);
      if (old.isSample) {
        hideSample(old.id);
      }

      const updated = {
        ...old,
        id: old.isSample ? `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` : old.id,
        type: file.type.startsWith('video/') ? 'video' : 'image',
        blob: file,
        src: undefined,
        isSample: false,
      };

      memoryItems[idx] = updated;
      await dbPut(updated);
      renderGrid();
      flashUploadStatus('Memory replaced beautifully \u2728');
    }

    async function deleteItem(id) {
      const idx = memoryItems.findIndex((m) => m.id === id);
      if (idx === -1) return;
      const item = memoryItems[idx];
      releaseUrl(item.id);
      if (item.isSample) {
        hideSample(item.id);
      } else {
        await dbDelete(item.id);
      }
      memoryItems.splice(idx, 1);
      renderGrid();
      showToast('Memory removed.');
    }

    async function updateItemMeta(id, field, value) {
      const item = memoryItems.find((m) => m.id === id);
      if (!item) return;
      item[field] = value;
      if (!item.isSample) {
        await dbPut(item);
      } else {
        // Persist edited sample caption override locally
        try {
          localStorage.setItem(`ny_sample_${id}_${field}`, value);
        } catch (_) {}
      }
    }

    function openLightbox(item) {
      const modal = $('#lightboxModal');
      const img = $('#lightboxImg');
      const cap = $('#lightboxCaption');
      const dt = $('#lightboxDate');
      img.src = getMediaUrl(item);
      img.alt = item.caption || 'Memory';
      cap.textContent = item.caption || '';
      dt.textContent = item.date || '';
      modal.hidden = false;
    }

    async function init() {
      db = await openDB();
      const saved = await dbGetAll();
      saved.sort((a, b) => (a.order || 0) - (b.order || 0));

      const hidden = getHiddenSamples();
      const visibleSamples = SAMPLE_ITEMS.filter((s) => !hidden.has(s.id)).map((s) => ({
        ...s,
        caption: localStorage.getItem(`ny_sample_${s.id}_caption`) ?? s.caption,
        date: localStorage.getItem(`ny_sample_${s.id}_date`) ?? s.date,
      }));

      memoryItems = [...visibleSamples, ...saved];
      renderGrid();

      // Upload inputs
      $('#photoUploadInput').addEventListener('change', (e) => {
        addFiles(e.target.files);
        e.target.value = '';
      });
      $('#videoUploadInput').addEventListener('change', (e) => {
        addFiles(e.target.files);
        e.target.value = '';
      });

      const replaceInput = $('#replaceMediaInput');
      replaceInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (file && replacingId) {
          replaceItemWithFile(replacingId, file);
        }
        replacingId = null;
        e.target.value = '';
      });

      // Drag & Drop support
      const dropZone = $('#dropZone');
      ['dragenter', 'dragover'].forEach((evt) => {
        dropZone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropZone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'drop'].forEach((evt) => {
        dropZone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropZone.classList.remove('is-dragover');
        });
      });
      dropZone.addEventListener('drop', (e) => {
        if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
      });

      // Delegated Polaroid Grid Events
      const grid = $('#memoriesGrid');
      grid.addEventListener('click', (e) => {
        const card = e.target.closest('.polaroid-card');
        if (!card) return;
        const id = card.dataset.id;

        const actionBtn = e.target.closest('[data-action]');
        if (actionBtn) {
          if (actionBtn.dataset.action === 'delete') {
            deleteItem(id);
          } else if (actionBtn.dataset.action === 'replace') {
            replacingId = id;
            replaceInput.click();
          }
          return;
        }

        const img = e.target.closest('img[data-lightbox]');
        if (img) {
          const item = memoryItems.find((m) => m.id === id);
          if (item) openLightbox(item);
        }
      });

      grid.addEventListener('input', (e) => {
        const field = e.target.dataset?.field;
        if (!field) return;
        const card = e.target.closest('.polaroid-card');
        if (!card) return;
        updateItemMeta(card.dataset.id, field, e.target.value);
      });

      // Lightbox close
      const modal = $('#lightboxModal');
      $('#lightboxClose').addEventListener('click', () => { modal.hidden = true; });
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.hidden = true;
      });
    }

    return { init };
  })();

  /* --------------------------------------------------------------------------
     6. SLIDE 3 — Japanese Hanabi Fireworks Engine (with Water Reflections!)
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
      ['#ff4d6d', '#ff8fa3', '#ffd6e0'], // Crimson Rose
      ['#ffd166', '#ffea99', '#fff8d6'], // Imperial Gold
      ['#c77dff', '#e0aaff', '#ff70a6'], // Kyoto Violet Pink
      ['#ff5d8f', '#ffb3c6', '#ffe066'], // Pink Gold
      ['#ff3c5c', '#ffd166', '#d88cff'], // Grand Hanabi Mix
    ];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function launchRocket(targetX, targetY) {
      const tx = targetX ?? (w * (0.14 + Math.random() * 0.72));
      const ty = targetY ?? (h * (0.12 + Math.random() * 0.34));
      const sx = tx + (Math.random() - 0.5) * 90;
      const sy = h * 0.78;
      const palette = palettes[Math.floor(Math.random() * palettes.length)];
      const shape = Math.random() < 0.16 ? 'heart' : Math.random() < 0.45 ? 'willow' : 'chrysanthemum';

      rockets.push({
        x: sx,
        y: sy,
        vx: (tx - sx) / 38,
        vy: (ty - sy) / 38,
        targetY: ty,
        palette,
        shape,
        trail: [],
      });
    }

    function triggerSkyFlash(color) {
      if (!flashEl) return;
      flashEl.style.background = `radial-gradient(circle at 50% 28%, ${color}, transparent 68%)`;
      flashEl.style.opacity = '0.26';
      clearTimeout(flashEl._t);
      flashEl._t = setTimeout(() => { flashEl.style.opacity = '0'; }, 190);
    }

    function explode(r) {
      const isHeart = r.shape === 'heart';
      const isWillow = r.shape === 'willow';
      const count = isHeart ? 56 : isWillow ? 88 : 74;
      const baseSpeed = (Math.min(w, h) / 145) * (0.85 + Math.random() * 0.55);

      triggerSkyFlash(r.palette[0]);

      for (let i = 0; i < count; i++) {
        let vx;
        let vy;
        if (isHeart) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          vx = hx * 0.24;
          vy = hy * 0.24;
        } else {
          const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          const ring = i % 3 === 0 ? 0.68 : 1;
          const spd = baseSpeed * ring * (0.82 + Math.random() * 0.34);
          vx = Math.cos(angle) * spd;
          vy = Math.sin(angle) * spd;
        }

        const color = r.palette[i % r.palette.length];
        sparks.push({
          x: r.x,
          y: r.y,
          vx,
          vy,
          color,
          life: 1,
          decay: isWillow ? 0.008 + Math.random() * 0.005 : 0.012 + Math.random() * 0.008,
          size: isWillow ? 2.1 : 2.3 + Math.random() * 1.1,
          gravity: isWillow ? 0.068 : 0.042,
          drag: isWillow ? 0.975 : 0.982,
          twinkle: Math.random() > 0.4,
          prevX: r.x,
          prevY: r.y,
        });
      }
    }

    function grandFinale() {
      const spots = [0.22, 0.38, 0.5, 0.62, 0.78];
      spots.forEach((p, idx) => {
        setTimeout(() => {
          launchRocket(w * p, h * (0.14 + (idx % 2) * 0.14));
        }, idx * 170);
      });
    }

    function frame(now) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);

      // Gentle rhythmic auto-launches
      if (now - lastAuto > 920 + Math.random() * 480) {
        lastAuto = now;
        launchRocket();
        if (Math.random() < 0.38) {
          setTimeout(() => { if (running) launchRocket(); }, 220);
        }
      }

      // Update & draw rising rockets
      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;

        ctx.strokeStyle = 'rgba(255, 224, 152, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.fillStyle = '#fff5d4';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      const waterLine = h * 0.79;

      // Update & draw firework sparks + shimmering lake reflections
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;

        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle && s.life < 0.45 ? (Math.sin(now * 0.04 + i) > 0 ? 1 : 0.25) : 1;
        const alpha = Math.max(0, s.life * flicker);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Soft glowing core
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // Real-time mirrored lake reflection below the shoreline
        if (s.y < waterLine) {
          const dist = waterLine - s.y;
          const ry = waterLine + dist * 0.42;
          if (ry < h) {
            const ripple = Math.sin(now * 0.008 + ry * 0.14) * 3.5;
            ctx.globalAlpha = alpha * 0.3;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.ellipse(s.x + ripple, ry, s.size * 2.2, s.size * 0.8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      resize();
      lastAuto = performance.now() - 400;
      setTimeout(() => { if (running) grandFinale(); }, 250);
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
      rockets.length = 0;
      sparks.length = 0;
      ctx.clearRect(0, 0, w, h);
    }

    function init() {
      resize();
      window.addEventListener('resize', () => {
        if (running) resize();
      });
      canvas.addEventListener('pointerdown', (e) => {
        if (!running) return;
        const rect = canvas.getBoundingClientRect();
        launchRocket(e.clientX - rect.left, Math.min(e.clientY - rect.top, h * 0.56));
      });
      $('#grandBurstBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        grandFinale();
      });
    }

    return { init, start, stop };
  })();

  /* --------------------------------------------------------------------------
     6B. SLIDE 2 — 90° Overhead Top-Down Interactive Pool of Chocolates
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

      // Curated overhead layout so every brand sits clearly visible inside the pool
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

      barPlan.forEach((p, i) => {
        poolBars.push({
          ...p,
          phase: i * 0.9,
          bobAmp: 2.2 + (i % 3) * 0.9,
          bounce: 0,
        });
      });

      // Ferrero Rocher golden spheres & glossy dark/milk truffles filling every gap
      for (let i = 0; i < 48; i++) {
        const angle = (i * 2.39996); // golden angle spiral for lush even coverage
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

      // Crimson rose petals scattered around the marble pool deck
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const d = 1.12 + Math.random() * 0.24;
        deckPetals.push({ a, d, rot: Math.random() * Math.PI * 2, size: 7 + Math.random() * 5 });
      }

      // Flickering golden candles around the marble rim
      const candleAngles = [-2.55, -1.9, -1.2, -0.55, 0.5, 1.15, 1.92, 2.55];
      candleAngles.forEach((a, i) => {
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
      const chips = $$('.choco-bar-chip');
      chips.forEach((c) => c.classList.toggle('is-selected', c.dataset.brand === brand));
      const noteText = $('#chocoNoteText');
      if (noteText && BRAND_NOTES[brand]) noteText.textContent = BRAND_NOTES[brand];

      // Playfully bounce every matching bar in the overhead pool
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

    function drawChocolateDeck(cx, cy, rx, ry, t) {
      // Deep velvet burgundy floor surrounding the pool from straight above
      const floor = ctx.createRadialGradient(cx, cy, rx * 0.5, cx, cy, Math.max(w, h) * 0.72);
      floor.addColorStop(0, '#3a0e1b');
      floor.addColorStop(0.55, '#1d060d');
      floor.addColorStop(1, '#080205');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 0, w, h);

      // Ornate white-and-gold marble pool rim (strict overhead oval)
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
      ctx.shadowBlur = 46;
      const rimGrad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      rimGrad.addColorStop(0, '#f3eadb');
      rimGrad.addColorStop(0.32, '#d8c5a3');
      rimGrad.addColorStop(0.66, '#f6efe2');
      rimGrad.addColorStop(1, '#c7ab82');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 34, ry + 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Inner antique gold lip bevel
      ctx.strokeStyle = '#c89a45';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rose petals scattered around the marble rim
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

      // Warm overhead flickering candles along the rim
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

    function drawMeltedChocolateSurface(cx, cy, rx, ry, t) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();

      // Deep velvety liquid chocolate gradient
      const choco = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.25, rx * 0.08, cx, cy, rx * 1.15);
      choco.addColorStop(0, '#6e3819');
      choco.addColorStop(0.42, '#4a210d');
      choco.addColorStop(0.78, '#2d1206');
      choco.addColorStop(1, '#1a0903');
      ctx.fillStyle = choco;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

      // Slow glossy melted caramel & milk-chocolate swirl ribbons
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

      // Soft golden specular shimmer waves
      ctx.strokeStyle = 'rgba(255, 224, 168, 0.13)';
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 4; k++) {
        const yOff = ((k / 4) - 0.5) * ry * 1.2 + Math.sin(t * 0.7 + k) * 14;
        ctx.beginPath();
        ctx.moveTo(cx - rx * 0.85, cy + yOff);
        ctx.bezierCurveTo(
          cx - rx * 0.25, cy + yOff + Math.sin(t + k) * 26,
          cx + rx * 0.25, cy + yOff - Math.cos(t + k) * 26,
          cx + rx * 0.85, cy + yOff
        );
        ctx.stroke();
      }

      // Interactive concentric chocolate ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 1.65;
        rp.alpha -= 0.011;
        if (rp.alpha <= 0 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(246, 206, 138, ${rp.alpha * 0.65})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Soft inner shadow around pool edge for real depth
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

      // Soft chocolate pool contact shadow
      ctx.fillStyle = 'rgba(12, 4, 2, 0.55)';
      ctx.beginPath();
      ctx.arc(2, 4, tr.r * 1.04, 0, Math.PI * 2);
      ctx.fill();

      if (tr.kind === 'ferrero') {
        // Golden dimpled foil sphere
        const g = ctx.createRadialGradient(-tr.r * 0.3, -tr.r * 0.32, 1, 0, 0, tr.r);
        g.addColorStop(0, '#fff2b8');
        g.addColorStop(0.4, '#e0ac38');
        g.addColorStop(0.85, '#8c5e12');
        g.addColorStop(1, '#4c2e06');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, tr.r, 0, Math.PI * 2);
        ctx.fill();
        // Tiny foil sparkle facets
        ctx.fillStyle = 'rgba(255, 250, 224, 0.72)';
        ctx.beginPath();
        ctx.arc(-tr.r * 0.28, -tr.r * 0.28, 2.2, 0, Math.PI * 2);
        ctx.arc(tr.r * 0.2, -tr.r * 0.1, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const g = ctx.createRadialGradient(-tr.r * 0.3, -tr.r * 0.35, 1, 0, 0, tr.r);
        if (tr.kind === 'dark') {
          g.addColorStop(0, '#7c4728');
          g.addColorStop(0.55, '#3b190b');
          g.addColorStop(1, '#1a0904');
        } else {
          g.addColorStop(0, '#b87645');
          g.addColorStop(0.55, '#6a3619');
          g.addColorStop(1, '#2f1408');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, tr.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawFloatingBar(bar, cx, cy, rx, ry, t) {
      const style = BAR_STYLES[bar.b];
      if (!style) return;
      const scaleFactor = clamp(rx / 500, 0.64, 1.08);
      const bw = style.w * scaleFactor;
      const bh = style.h * scaleFactor;
      const x = cx + bar.nx * rx;
      const y = cy + bar.ny * ry + Math.sin(t * 1.35 + bar.phase) * bar.bobAmp;
      const isHighlighted = activeBrand === bar.b;
      const zoom = (isHighlighted ? 1.12 : 1) + bar.bounce * 0.14;

      bar._hit = { x, y, r: Math.max(bw, bh) * 0.56 };

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(bar.rot + Math.sin(t * 0.7 + bar.phase) * 0.03);
      ctx.scale(zoom, zoom);

      // Soft dark cast shadow on melted chocolate surface
      ctx.fillStyle = 'rgba(10, 3, 1, 0.62)';
      drawRoundedRect(-bw * 0.5 + 4, -bh * 0.5 + 7, bw, bh, 6);
      ctx.fill();

      // Foil wrapper body
      const grad = ctx.createLinearGradient(-bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
      grad.addColorStop(0, style.bg1);
      grad.addColorStop(1, style.bg2);
      ctx.fillStyle = grad;
      if (isHighlighted) {
        ctx.shadowColor = 'rgba(255, 224, 132, 0.8)';
        ctx.shadowBlur = 22;
      }
      drawRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crimped shiny wrapper ends
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(-bw * 0.5, -bh * 0.5, 6 * scaleFactor, bh);
      ctx.fillRect(bw * 0.5 - 6 * scaleFactor, -bh * 0.5, 6 * scaleFactor, bh);

      // Crisp border rim
      ctx.strokeStyle = isHighlighted ? '#fff3c4' : style.rim;
      ctx.lineWidth = isHighlighted ? 2.2 : 1.3;
      drawRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
      ctx.stroke();

      // Glossy diagonal foil highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.35, -bh * 0.5);
      ctx.lineTo(-bw * 0.08, -bh * 0.5);
      ctx.lineTo(-bw * 0.28, bh * 0.5);
      ctx.lineTo(-bw * 0.48, bh * 0.5);
      ctx.closePath();
      ctx.fill();

      // Brand Typography
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = style.text;
      ctx.font = `700 ${Math.round(13.5 * scaleFactor)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(style.label, 0, -4 * scaleFactor);
      ctx.font = `600 ${Math.round(7.4 * scaleFactor)}px "Plus Jakarta Sans", sans-serif`;
      ctx.globalAlpha = 0.88;
      ctx.fillText(style.sub, 0, 9.5 * scaleFactor);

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

      drawChocolateDeck(cx, cy, rx, ry, time);
      drawMeltedChocolateSurface(cx, cy, rx, ry, time);

      // Draw floating truffles & Ferrero Rocher spheres
      for (const tr of truffles) {
        tr.bounce = Math.max(0, tr.bounce - dt * 2.4);
        drawTruffle(tr, cx, cy, rx, ry, time);
      }

      // Draw floating labeled chocolate bars packed overhead
      for (const bar of poolBars) {
        bar.bounce = Math.max(0, bar.bounce - dt * 2.2);
        drawFloatingBar(bar, cx, cy, rx, ry, time);
      }

      // Chocolate Rain drops splashing into the overhead pool
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.vy;
        d.vy += 0.14;
        d.rot += d.vrot;
        if (d.y >= d.targetY) {
          addRipple(d.x, d.targetY, 64);
          drops.splice(i, 1);
          continue;
        }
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

      // Ripple gently under pointer movement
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

      // Click any chocolate bar floating inside the overhead pool!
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

      const chips = $$('.choco-bar-chip');
      chips.forEach((chip) => {
        chip.addEventListener('click', () => {
          selectBrand(chip.dataset.brand || 'dairymilk');
        });
      });

      const rainBtn = $('#chocoRainBtn');
      if (rainBtn) {
        rainBtn.addEventListener('click', () => spawnBurst(42));
      }
    }

    return { init, start, stop };
  })();

  /* --------------------------------------------------------------------------
     7. SLIDE 5 — Exact Hinglish Message Typing Animation
  -------------------------------------------------------------------------- */
  const typingScene = (() => {
    // EXACT user message preserved verbatim across poetic lines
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

    function stop() {
      clearTimeout(timer);
    }

    function renderLines(upToLine, currentSlice, showCursor = true) {
      let html = '';
      for (let i = 0; i < upToLine; i++) {
        html += `<span class="typing-line">${escapeHtml(EXACT_LINES[i])}</span>`;
      }
      if (upToLine < EXACT_LINES.length) {
        html += `<span class="typing-line">${escapeHtml(currentSlice)}${showCursor ? '<span class="typing-cursor" aria-hidden="true"></span>' : ''}</span>`;
      } else if (showCursor) {
        html += '<span class="typing-cursor" aria-hidden="true"></span>';
      }
      container.innerHTML = html;
    }

    function step() {
      if (STATE.currentSlide !== 4) return;
      if (lineIdx >= EXACT_LINES.length) {
        renderLines(EXACT_LINES.length, '', false);
        return;
      }

      const line = EXACT_LINES[lineIdx];
      charIdx++;
      renderLines(lineIdx, line.slice(0, charIdx), true);

      if (charIdx >= line.length) {
        lineIdx++;
        charIdx = 0;
        timer = setTimeout(step, 540);
      } else {
        const ch = line[charIdx - 1];
        const delay = ch === ',' ? 180 : ch === '.' ? 260 : 38 + Math.random() * 24;
        timer = setTimeout(step, delay);
      }
    }

    function start() {
      stop();
      lineIdx = 0;
      charIdx = 0;
      renderLines(0, '', true);
      timer = setTimeout(step, 380);
    }

    function revealAll() {
      stop();
      renderLines(EXACT_LINES.length, '', false);
    }

    function init() {
      $('#replayTypingBtn').addEventListener('click', start);
      $('#revealTypingBtn').addEventListener('click', revealAll);
    }

    return { init, start, stop };
  })();

  /* --------------------------------------------------------------------------
     8. SLIDE 5 — Romantic Disco Ballroom & Choreographed Couple Dance + Kiss
  -------------------------------------------------------------------------- */
  const ballroom = (() => {
    const canvas = $('#danceCanvas');
    const ctx = canvas.getContext('2d');
    const stageEl = $('.ballroom-stage');
    const finaleOverlay = $('#finaleOverlay');
    const phaseText = $('#dancePhaseText');
    const playPauseLabel = $('#danceToggleLabel');

    let w = 0;
    let h = 0;
    let dpr = 1;
    let running = false;
    let paused = false;
    let rafId = null;
    let lastTs = 0;
    let elapsed = 0;
    let finaleShown = false;

    const ACT_TIMINGS = {
      embraceEnd: 5.2,
      waltzEnd: 12.2,
      spinEnd: 18.8,
      closerEnd: 23.0,
      kissEnd: 28.0,
    };

    const discoSpeckles = Array.from({ length: 68 }, () => ({
      rx: Math.random(),
      ry: 0.14 + Math.random() * 0.78,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.4,
      r: 1.8 + Math.random() * 4.5,
      color: ['#fff6d6', '#ff8fb1', '#e4b3ff', '#ffd166'][Math.floor(Math.random() * 4)],
    }));

    const floorPetals = Array.from({ length: 24 }, (_, i) => ({
      angle: (i / 24) * Math.PI * 2,
      radius: 0.7 + Math.random() * 0.75,
      size: 4 + Math.random() * 4.5,
      speed: 0.25 + Math.random() * 0.35,
    }));

    const kissParticles = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnKissHeart(cx, cy) {
      kissParticles.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy - 30 + (Math.random() - 0.5) * 50,
        vy: -(28 + Math.random() * 46),
        vx: (Math.random() - 0.5) * 24,
        size: 5 + Math.random() * 9,
        life: 1,
        decay: 0.22 + Math.random() * 0.22,
        isHeart: Math.random() > 0.35,
      });
    }

    function drawDiscoBall(t) {
      const bx = w * 0.5;
      const by = h * 0.16;
      const radius = clamp(Math.min(w, h) * 0.055, 22, 42);

      // Subtle hanging rod sheen
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 226, 176, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx, by - radius);
      ctx.stroke();

      // Radiant halo around the disco ball
      const halo = ctx.createRadialGradient(bx, by, radius * 0.4, bx, by, radius * 3.8);
      halo.addColorStop(0, 'rgba(255, 232, 185, 0.45)');
      halo.addColorStop(0.35, 'rgba(245, 118, 165, 0.2)');
      halo.addColorStop(0.7, 'rgba(176, 98, 240, 0.08)');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by, radius * 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Shimmering facet shimmer overlay directly on the ball
      ctx.beginPath();
      ctx.arc(bx, by, radius, 0, Math.PI * 2);
      ctx.clip();
      const grad = ctx.createRadialGradient(bx - radius * 0.3, by - radius * 0.3, 2, bx, by, radius);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      grad.addColorStop(0.45, 'rgba(235, 210, 225, 0.35)');
      grad.addColorStop(1, 'rgba(65, 22, 45, 0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(bx - radius, by - radius, radius * 2, radius * 2);

      for (let row = -3; row <= 3; row++) {
        for (let col = -4; col <= 4; col++) {
          const offset = ((col + t * 1.4) % 8) - 4;
          const fx = bx + offset * (radius * 0.28);
          const fy = by + row * (radius * 0.28);
          const twinkle = Math.max(0, Math.sin(t * 4.5 + row * 1.7 + col * 2.3));
          if (twinkle > 0.35) {
            ctx.fillStyle = `rgba(255, 248, 220, ${twinkle * 0.75})`;
            ctx.fillRect(fx - 2.5, fy - 2.5, 5, 5);
          }
        }
      }
      ctx.restore();

      // Moving ballroom mirror speckles
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const sp of discoSpeckles) {
        const sx = ((sp.rx + t * 0.018 * sp.speed) % 1) * w;
        const sy = sp.ry * h + Math.sin(t * sp.speed + sp.phase) * 8;
        const alpha = 0.08 + 0.32 * Math.max(0, Math.sin(t * 2.4 * sp.speed + sp.phase));
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(sx, sy, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawSpotlightPool(cx, floorY, scale, intensity, kissWarmth) {
      ctx.save();
      const rx = 140 * scale;
      const ry = 32 * scale;
      const g = ctx.createRadialGradient(cx, floorY, 6, cx, floorY, rx);
      g.addColorStop(0, `rgba(255, ${lerp(185, 118, kissWarmth)}, ${lerp(205, 145, kissWarmth)}, ${0.42 * intensity})`);
      g.addColorStop(0.55, `rgba(205, 48, 92, ${0.22 * intensity})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, floorY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft vertical light cone on couple
      const cone = ctx.createLinearGradient(cx, h * 0.16, cx, floorY);
      cone.addColorStop(0, `rgba(255, 224, 178, ${0.14 * intensity})`);
      cone.addColorStop(0.65, `rgba(235, 102, 148, ${0.1 * intensity})`);
      cone.addColorStop(1, `rgba(255, 200, 215, ${0.04 * intensity})`);
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(cx - 26 * scale, h * 0.16);
      ctx.lineTo(cx + 26 * scale, h * 0.16);
      ctx.lineTo(cx + 150 * scale, floorY);
      ctx.lineTo(cx - 150 * scale, floorY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Load our centerpiece realistic anime couple illustration
    const animeCoupleImg = new Image();
    animeCoupleImg.src = 'assets/anime_couple.png';

    const shootingStars = Array.from({ length: 4 }, (_, idx) => ({
      x: Math.random() * 0.9,
      y: 0.08 + idx * 0.09,
      len: 85 + Math.random() * 75,
      speed: 0.14 + Math.random() * 0.1,
      delay: Math.random() * 5,
    }));

    function drawShootingStars(t) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const s of shootingStars) {
        const phase = ((t + s.delay) % 6.5) / 1.4;
        if (phase > 1) continue;
        const sx = (s.x - phase * 0.45) * w;
        const sy = (s.y + phase * 0.24) * h;
        const grad = ctx.createLinearGradient(sx, sy, sx + s.len, sy - s.len * 0.52);
        const alpha = Math.sin(phase * Math.PI) * 0.72;
        grad.addColorStop(0, `rgba(255, 245, 215, ${alpha})`);
        grad.addColorStop(0.35, `rgba(255, 168, 202, ${alpha * 0.65})`);
        grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + s.len, sy - s.len * 0.52);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawAnimeRibbons(cx, floorY, targetH, t, intensity) {
      if (intensity <= 0.04) return;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let r = 0; r < 2; r++) {
        ctx.beginPath();
        const color = r === 0
          ? `rgba(255, 218, 145, ${0.42 * intensity})`
          : `rgba(255, 108, 152, ${0.38 * intensity})`;
        ctx.strokeStyle = color;
        ctx.lineWidth = r === 0 ? 2.6 : 2;
        const steps = 42;
        for (let i = 0; i <= steps; i++) {
          const p = i / steps;
          const angle = t * 2.1 + p * Math.PI * 2.6 + r * Math.PI;
          const radius = (targetH * (0.28 + 0.16 * Math.sin(p * Math.PI))) * (0.9 + 0.15 * intensity);
          const py = floorY - targetH * (0.1 + p * 0.72);
          const px = cx + Math.cos(angle) * radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawAnimeCouple(targetH, swayDeg, scaleX, alpha, glowStrength = 0) {
      if (!animeCoupleImg.complete || !animeCoupleImg.naturalWidth || alpha <= 0.01) return;
      const drawW = (animeCoupleImg.naturalWidth / animeCoupleImg.naturalHeight) * targetH;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.rotate((swayDeg * Math.PI) / 180);
      ctx.scale(scaleX, 1);
      ctx.shadowColor = `rgba(255, ${Math.round(lerp(130, 206, glowStrength))}, ${Math.round(lerp(158, 165, glowStrength))}, ${0.45 + 0.25 * glowStrength})`;
      ctx.shadowBlur = 22 + 24 * glowStrength;
      // Ground shoes firmly at (0, 0)
      ctx.drawImage(animeCoupleImg, -drawW * 0.5, -targetH, drawW, targetH);
      ctx.restore();
    }

    function drawSwirlingPetals(cx, floorY, scale, t, intensity) {
      ctx.save();
      for (const p of floorPetals) {
        const a = p.angle + t * p.speed * (1 + intensity * 2.2);
        const rx = (128 + intensity * 46) * p.radius * scale;
        const ry = 26 * p.radius * scale;
        const px = cx + Math.cos(a) * rx;
        const lift = intensity > 0.3 ? Math.abs(Math.sin(a * 2 + t * 1.4)) * (26 + intensity * 72) : 0;
        const py = floorY + Math.sin(a) * ry - lift;
        ctx.fillStyle = Math.sin(a) > 0 ? 'rgba(224, 58, 92, 0.88)' : 'rgba(155, 20, 52, 0.68)';
        ctx.beginPath();
        ctx.ellipse(px, py, p.size * scale * 0.92, p.size * scale * 0.45, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawKissParticles(dt) {
      for (let i = kissParticles.length - 1; i >= 0; i--) {
        const pt = kissParticles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= pt.decay * dt;
        if (pt.life <= 0) {
          kissParticles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life);
        if (pt.isHeart) {
          ctx.translate(pt.x, pt.y);
          ctx.scale(pt.size / 14, pt.size / 14);
          ctx.fillStyle = '#ff6b8f';
          ctx.beginPath();
          ctx.moveTo(0, 5);
          ctx.bezierCurveTo(-7, -2, -13, -7, -6, -12);
          ctx.bezierCurveTo(-2, -15, 0, -10, 0, -8);
          ctx.bezierCurveTo(0, -10, 2, -15, 6, -12);
          ctx.bezierCurveTo(13, -7, 7, -2, 0, 5);
          ctx.fill();
        } else {
          ctx.fillStyle = '#ffe39e';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    function computePose(t) {
      // Act I: Eyes locked in tender embrace
      if (t < ACT_TIMINGS.embraceEnd) {
        const p = easeInOut(t / ACT_TIMINGS.embraceEnd);
        return {
          act: 'Janam Janam \u2022 Eyes locked in a gentle embrace\u2026',
          offsetX: Math.sin(t * 0.8) * 14 * p,
          swayDeg: Math.sin(t * 1.1) * 2.2,
          spinScaleX: 1,
          ribbonIntensity: 0.25 * p,
          kissBlend: 0,
          zoom: lerp(0.96, 1.03, p),
          petalIntensity: 0.28,
          glowStrength: 0.2,
        };
      }

      // Act II: Dreamy Anime Slow Waltz across the starry mirror floor
      if (t < ACT_TIMINGS.waltzEnd) {
        const local = t - ACT_TIMINGS.embraceEnd;
        return {
          act: 'Dancing slowly across the starry floor\u2026',
          offsetX: Math.sin(local * 0.88) * Math.min(w * 0.12, 108),
          swayDeg: Math.sin(local * 1.76) * 3.8,
          spinScaleX: 1,
          ribbonIntensity: 0.55,
          kissBlend: 0,
          zoom: 1.06,
          petalIntensity: 0.62,
          glowStrength: 0.38,
        };
      }

      // Act III: Swirling Anime Spin with glowing golden-rose light ribbons
      if (t < ACT_TIMINGS.spinEnd) {
        const local = t - ACT_TIMINGS.waltzEnd;
        const dur = ACT_TIMINGS.spinEnd - ACT_TIMINGS.waltzEnd;
        const p = local / dur;
        // Silky 3D turn pulse (never flat-snaps)
        const spinPulse = Math.cos(p * Math.PI * 2);
        return {
          act: 'Spinning through starlight & rose petals\u2026',
          offsetX: Math.sin(p * Math.PI * 2) * 36,
          swayDeg: Math.sin(local * 2.3) * 3.6,
          spinScaleX: 0.82 + 0.18 * spinPulse,
          ribbonIntensity: 1.0,
          kissBlend: 0.2,
          zoom: 1.1 + 0.05 * Math.sin(p * Math.PI),
          petalIntensity: 1.0,
          glowStrength: 0.72,
        };
      }

      // Act IV: Intimate Anime Movie Close-Up Zoom
      if (t < ACT_TIMINGS.closerEnd) {
        const p = easeInOut((t - ACT_TIMINGS.spinEnd) / (ACT_TIMINGS.closerEnd - ACT_TIMINGS.spinEnd));
        return {
          act: 'Holding you close as the world fades away\u2026',
          offsetX: 0,
          swayDeg: Math.sin(t * 0.85) * 1.2 * (1 - p),
          spinScaleX: 1,
          ribbonIntensity: lerp(0.85, 0.45, p),
          kissBlend: lerp(0.25, 0.8, p),
          zoom: lerp(1.12, 1.3, p),
          petalIntensity: 0.78,
          glowStrength: lerp(0.65, 0.92, p),
        };
      }

      // Act V: Golden Promise Under the Starry Disco Ball
      const p = easeOutCubic((t - ACT_TIMINGS.closerEnd) / 2.2);
      return {
        act: 'Janam Janam \u2014 every lifetime with you \u2764\ufe0f',
        offsetX: 0,
        swayDeg: Math.sin(t * 0.6) * 0.7,
        spinScaleX: 1,
        ribbonIntensity: 0.65,
        kissBlend: lerp(0.8, 1, p),
        zoom: lerp(1.3, 1.36, p),
        petalIntensity: 0.92,
        glowStrength: lerp(0.92, 1.0, p),
      };
    }

    function showFinale() {
      if (finaleShown) return;
      finaleShown = true;
      stageEl.classList.add('is-finale');
      finaleOverlay.classList.add('is-visible');
      setTimeout(() => finaleOverlay.classList.add('show-line-1'), 350);
      setTimeout(() => finaleOverlay.classList.add('show-line-2'), 1900);
    }

    function resetFinale() {
      finaleShown = false;
      stageEl.classList.remove('is-finale');
      finaleOverlay.classList.remove('is-visible', 'show-line-1', 'show-line-2');
    }

    function frame(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      if (!paused) {
        elapsed += dt;
      }

      ctx.clearRect(0, 0, w, h);
      drawShootingStars(elapsed);
      drawDiscoBall(elapsed);

      const pose = computePose(elapsed);
      if (phaseText) phaseText.textContent = pose.act;

      const baseScale = clamp(Math.min(w, h) / 540, 0.65, 1.25) * pose.zoom;
      const targetH = clamp(h * 0.52, 260, 440) * pose.zoom;
      const floorY = h * 0.82;
      const cx = w * 0.5 + pose.offsetX;

      drawSpotlightPool(cx, floorY, baseScale, finaleShown ? 0.45 : 1, pose.kissBlend);
      drawSwirlingPetals(cx, floorY, baseScale, elapsed, pose.petalIntensity);

      // Soft Mirror Reflection on shiny marble ballroom floor
      ctx.save();
      ctx.translate(cx, floorY + 2);
      ctx.scale(1, -0.45);
      drawAnimeCouple(targetH, pose.swayDeg, pose.spinScaleX, finaleShown ? 0.14 : 0.28, 0);
      ctx.restore();

      // Main Illuminated Realistic Anime Couple
      ctx.save();
      ctx.translate(cx, floorY);
      drawAnimeCouple(targetH, pose.swayDeg, pose.spinScaleX, finaleShown ? 0.62 : 1, pose.glowStrength);
      ctx.restore();

      // Makoto Shinkai golden-rose light ribbons spiraling gently around couple
      drawAnimeRibbons(cx, floorY, targetH, elapsed, finaleShown ? 0.25 : pose.ribbonIntensity);

      // Emit golden heart embers & sparkles during spin & finale
      if (!paused && ((elapsed > ACT_TIMINGS.waltzEnd && Math.random() < 0.34))) {
        spawnKissHeart(cx, floorY - targetH * 0.62);
      }

      drawKissParticles(dt);

      if (elapsed >= ACT_TIMINGS.kissEnd) {
        showFinale();
      }

      rafId = requestAnimationFrame(frame);
    }

    function start(reset = false) {
      if (reset) {
        elapsed = 0;
        paused = false;
        kissParticles.length = 0;
        resetFinale();
        if (playPauseLabel) playPauseLabel.textContent = 'Pause Dance';
      }
      if (running) return;
      running = true;
      lastTs = 0;
      resize();
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    function togglePause() {
      paused = !paused;
      if (playPauseLabel) playPauseLabel.textContent = paused ? 'Resume Dance' : 'Pause Dance';
    }

    function replay() {
      elapsed = 0;
      paused = false;
      kissParticles.length = 0;
      resetFinale();
      if (playPauseLabel) playPauseLabel.textContent = 'Pause Dance';
      if (!running) start(false);
    }

    function init() {
      resize();
      window.addEventListener('resize', () => {
        if (running) resize();
      });
      $('#dancePlayPauseBtn').addEventListener('click', togglePause);
      $('#hudReplayBtn').addEventListener('click', replay);
      $('#replayDanceBtn').addEventListener('click', replay);
      $('#restartAllBtn').addEventListener('click', () => goToSlide(0));
    }

    return { init, start, stop, replay };
  })();

  /* --------------------------------------------------------------------------
     9. Wire Up Global Navigation, Audio & Entry Curtain
  -------------------------------------------------------------------------- */
  function initApp() {
    ambient.init();
    music.init();
    loveLetter.init();
    chocolatePool.init();
    memories.init();
    fireworks.init();
    typingScene.init();
    ballroom.init();
    updateProgressUI(0);
    music.syncUI();

    // Entry curtain dismiss & gentle music start
    $('#beginBtn').addEventListener('click', () => {
      STATE.started = true;
      document.body.classList.remove('no-scroll');
      $('#welcomeCurtain').classList.add('is-dismissed');
      music.start();
    });

    // Audio controls
    $('#musicPlayBtn').addEventListener('click', music.togglePlay);
    $('#musicMuteBtn').addEventListener('click', music.toggleMute);
    $('#hudMusicBtn').addEventListener('click', music.togglePlay);
    $('#hudMuteBtn').addEventListener('click', music.toggleMute);

    // Slide progress dots
    $$('.step-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.goto);
        if (!Number.isNaN(idx)) goToSlide(idx);
      });
    });

    // Next / Back buttons anywhere in document
    document.addEventListener('click', (e) => {
      const nextBtn = e.target.closest('[data-next]');
      if (nextBtn) {
        goToSlide(Number(nextBtn.dataset.next));
        return;
      }
      const prevBtn = e.target.closest('[data-prev]');
      if (prevBtn) {
        goToSlide(Number(prevBtn.dataset.prev));
      }
    });

    // Keyboard navigation (skip when typing)
    document.addEventListener('keydown', (e) => {
      if (!STATE.started) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' && STATE.currentSlide < STATE.totalSlides - 1) {
        goToSlide(STATE.currentSlide + 1);
      } else if (e.key === 'ArrowLeft' && STATE.currentSlide > 0) {
        goToSlide(STATE.currentSlide - 1);
      } else if (e.key === 'Escape') {
        const modal = $('#lightboxModal');
        if (modal && !modal.hidden) modal.hidden = true;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
