/* ============================================================
   For you: an immersive 3D love surprise
   Plain JavaScript + Three.js (loaded from a CDN) + GSAP.

   0. Personalise   names, reasons, letter, music   ← edit this
   1. Slides        messages, colours and bouquets
   2. UI            headline, buttons, letter, input
   3. 3D scene      intro rose, falling petals, storm, bouquets
   4. Timelines     gate, intro, reveal, transitions
   ============================================================ */

(async function () {
  'use strict';

  // Minified build (about half the download). Start fetching it right away, in parallel with everything else.
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
  const threeImport = import(THREE_URL);
  threeImport.catch(() => {}); // a failure is handled where the scene is built

  /* ------------------------------------------------------------
     0. PERSONALISE
     Her name can also come from the link: index.html?to=Anna
     ------------------------------------------------------------ */
  const CONFIG = {
    to: 'My Love', // her name
    from: 'Yours, always', // how you sign the letter
    youtube: '', // or play a song from YouTube instead: paste its link here
    music: 'music/our-song.mp3', // or your own song file: put it in the music folder with this name
    musicStart: 0, // start the song at this many seconds, e.g. 19 (write 19, never 019 or 00: a leading 0 breaks the page)

    // Shown one at a time when she taps the button on a slide
    reasons: [
      'The way your eyes light up when you talk about something you love.',
      'You make even the most boring errands feel like an adventure.',
      'Your laugh. Honestly, it could fix a bad day on its own.',
      'You care about people quietly, without needing anyone to notice.',
      'You are brave in ways you do not even realise.',
      'The little messages you send, just because.',
      'You remember the small things that matter to people.',
      'With you, silence is comfortable and talking is easy.',
      'You make me want to be a better person, without ever asking.',
      'You are the first person I want to tell everything to.',
      'The way you say my name.',
      'Simply because you are you, and there is nobody else like you.',
    ],

    // The letter on the last slide. {name} becomes her name.
    letter: [
      'I wanted to make you something you could open whenever you need reminding of how loved you are.',
      'You have a way of making ordinary days feel lighter. Your kindness, your laugh, the way you care about the people around you: none of it goes unnoticed, at least not by me.',
      'On the days you feel like you are not enough, I hope you come back here and remember that you are more than enough. You always have been.',
      'Thank you for being exactly who you are. I am so lucky I get to know you.',
    ],
  };

  const urlName = new URLSearchParams(location.search).get('to');
  if (urlName && urlName.trim()) CONFIG.to = urlName.trim().slice(0, 40);
  const fill = (text) => text.replace(/\{name\}/g, CONFIG.to);

  /* ------------------------------------------------------------
     1. SLIDES
     To use a photo instead of the 3D flowers, set `image` to a
     transparent PNG, e.g. image: 'images/roses.png'.
     `action`: 'reason' shows the next reason, 'letter' opens the letter.
     ------------------------------------------------------------ */
  const CREAM = '#f5eee3';

  const SLIDES = [
    {
      name: 'You',
      eyebrow: 'For {name}',
      bg: '#0f1a15',
      ink: '#f3ece2',
      accent: '#e2394f',
      headline: ['Some people are worth every', 'rose.'],
      line: 'I wanted to make you something that feels the way you make me feel: soft, bright and a little bit unreal.',
      button: 'Tell me why',
      action: 'reason',
      image: '',
      petals: ['#b3122e', '#d62b45', '#8c0b21', '#e8556a', '#c41d3a'],
      bouquet: {
        types: ['rose'],
        colors: ['#b0102b', '#c8183a', '#9a0c25', '#d42a46'],
        leaf: '#2f5a3a',
        paper: '#ece3d3',
        tissue: '#3b5546',
        ribbon: '#f1d3cf',
      },
    },
    {
      name: 'Your smile',
      eyebrow: 'The best part of my day',
      bg: '#f4e4dc',
      ink: '#3a2225',
      accent: '#c2475f',
      headline: ['Your smile is my favourite', 'place.'],
      line: 'When you laugh, the whole day gets lighter. I keep a collection of those moments, and I never get tired of them.',
      button: 'One more reason',
      action: 'reason',
      image: '',
      petals: ['#f2a7b8', '#e98aa2', '#f7c9d2', '#d76a87', '#fbe3e7'],
      bouquet: {
        types: ['bloom', 'rose', 'bloom'],
        colors: ['#f4b6c2', '#eea0b3', '#f9d3da', '#e7849d'],
        leaf: '#5f8a63',
        paper: '#fffaf5',
        tissue: '#e7b9c4',
        ribbon: '#c2475f',
      },
    },
    {
      name: 'Thank you',
      eyebrow: 'Something I do not say enough',
      bg: '#fbf7ee',
      ink: '#2e2317',
      accent: '#c85a0c',
      headline: ['Thank you for being', 'you.'],
      line: 'For your patience, your kindness, the way you listen. You make the people around you better, and I am one of them.',
      button: 'And another',
      action: 'reason',
      image: '',
      petals: ['#f59a23', '#f7c548', '#ee6b26', '#ffd66b', '#f3b03a'],
      bouquet: {
        types: ['daisy', 'rose', 'daisy', 'bloom'],
        colors: ['#f59a23', '#f7c548', '#ee6b26', '#ffcf4d'],
        center: '#5a3417',
        leaf: '#4f7d3a',
        paper: '#c9a27a',
        tissue: '#f4ead8',
        ribbon: '#2f6a4a',
      },
    },
    {
      name: 'Always',
      eyebrow: 'Never forget this',
      bg: '#2a0c16',
      ink: '#f7e9e4',
      accent: '#ff8fa6',
      headline: ['You are so very', 'loved.'],
      line: 'Not for what you do, just for who you are. Not only on the good days, but on the hard ones too.',
      button: 'Open my letter',
      action: 'letter',
      image: '',
      petals: ['#e8556a', '#f7c9d2', '#fff1ee', '#c8183a', '#f2a7b8'],
      bouquet: {
        types: ['rose', 'bloom', 'rose'],
        colors: ['#c8183a', '#f4b6c2', '#fff4f0', '#e7849d'],
        leaf: '#3f6b4a',
        paper: '#f6efe6',
        tissue: '#5a1a2a',
        ribbon: '#ff8fa6',
      },
    },
  ];

  /* ------------------------------------------------------------
     Shared state: tweened by GSAP, read every frame by the scene
     ------------------------------------------------------------ */
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    reduced: reducedMQ.matches,
    mobile: window.innerWidth < 760,
    phase: 'intro', // 'intro' | 'main'
    introT: 0, // 0 → 1 petals gathering into the rose
    dive: 0, // 0 → 1 camera flight into the rose
    slide: 0, // slide shown by the 3D scene
    stormP: 0, // 0 → 1 progress of a petal storm
    storm: 0, // bell curve of stormP
    stormDir: 1, // sweep direction
    stormPalette: 0, // slide whose colours the storm carries
    snapBg: false,
    vis: Object.fromEntries(SLIDES.map((_, i) => ['v' + i, 0])), // bouquet visibility per slide
    mouse: { x: 0, y: 0 },
  };

  /* ------------------------------------------------------------
     2. UI
     ------------------------------------------------------------ */
  const $ = (s) => document.querySelector(s);
  const html = document.documentElement;
  const ui = {
    app: $('#app'),
    canvas: $('#gl'),
    gate: $('#gate'),
    open: $('#open'),
    intro: $('#intro'),
    brandName: $('#brandName'),
    brandTag: $('#brandTag'),
    brand: $('#brand'),
    skip: $('#skip'),
    veil: $('#veil'),
    logo: $('#logo'),
    music: $('#music'),
    musicLabel: $('#musicLabel'),
    letterLink: $('#letterLink'),
    eyebrow: $('#eyebrow'),
    headline: $('#headline'),
    line: $('#line'),
    action: $('#action'),
    actionLabel: $('#actionLabel'),
    num: $('#num'),
    total: $('#total'),
    name: $('#name'),
    dots: $('#dots'),
    hint: $('#hint'),
    prev: $('#prev'),
    next: $('#next'),
    toast: $('#toast'),
    letter: $('#letter'),
    letterCard: $('#letterCard'),
    letterClose: $('#letterClose'),
    letterTitle: $('#letterTitle'),
    letterBody: $('#letterBody'),
    letterSign: $('#letterSign'),
  };

  // Names everywhere
  ui.logo.textContent = `For ${CONFIG.to}`;
  ui.brandName.textContent = `For ${CONFIG.to}`;
  ui.letterTitle.textContent = `My dearest ${CONFIG.to},`;
  ui.letterSign.textContent = CONFIG.from;
  CONFIG.letter.forEach((p) => {
    const el = document.createElement('p');
    el.textContent = fill(p);
    ui.letterBody.appendChild(el);
  });

  const gsap = window.gsap;
  if (!gsap) {
    // GSAP did not load (offline?): show the first slide without animation.
    html.classList.remove('anim');
    return;
  }

  // ?slide=2 opens on a given slide (1-based) and skips the intro; ?skip skips the intro only
  const params = new URLSearchParams(location.search);
  const startSlide = Math.min(Math.max((parseInt(params.get('slide'), 10) || 1) - 1, 0), SLIDES.length - 1);
  const skipRequested = params.has('skip') || params.has('slide');
  state.slide = startSlide;

  let current = startSlide; // slide shown by the text
  let busy = false;
  let lastChange = 0;
  let introTl = null;
  let letterOpen = false;

  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const WORDS = () => ui.headline.querySelectorAll('.wi');
  const REST = () => document.querySelectorAll('#copy .reveal');

  ui.total.textContent = pad(SLIDES.length);
  SLIDES.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', s.name);
    b.addEventListener('click', () => goTo(i));
    ui.dots.appendChild(b);
  });

  // Split the intro name into letters
  ui.brandName.innerHTML = [...ui.brandName.textContent]
    .map((c) => `<span class="ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`)
    .join('');

  function renderSlide(i) {
    const s = SLIDES[i];
    const st = ui.app.style;
    st.setProperty('--bg', s.bg);
    st.setProperty('--ink', s.ink);
    st.setProperty('--accent', s.accent);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', s.bg);

    ui.eyebrow.textContent = fill(s.eyebrow);
    const word = (w, accent) =>
      `<span class="w">${accent ? `<em class="wi">${esc(w)}</em>` : `<span class="wi">${esc(w)}</span>`}</span>`;
    ui.headline.innerHTML =
      fill(s.headline[0]).split(' ').map((w) => word(w)).join(' ') + ' ' + word(fill(s.headline[1]), true);
    ui.line.textContent = fill(s.line);
    ui.actionLabel.textContent = s.button;
    ui.num.textContent = pad(i + 1);
    ui.name.textContent = s.name;
    [...ui.dots.children].forEach((d, k) => d.setAttribute('aria-selected', String(k === i)));

    // Park the new text out of sight, ready to be revealed
    if (state.reduced) gsap.set([...WORDS(), ...REST()], { opacity: 0 });
    else {
      gsap.set(WORDS(), { yPercent: 115, rotate: 3 });
      gsap.set(REST(), { opacity: 0, y: 26 });
    }
  }

  function revealIn() {
    const tl = gsap.timeline();
    if (state.reduced) {
      tl.to([...WORDS(), ...REST()], { opacity: 1, duration: 0.4 });
      return tl;
    }
    tl.to(WORDS(), { yPercent: 0, rotate: 0, duration: 1.05, stagger: 0.06, ease: 'expo.out' }, 0);
    tl.to(REST(), { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.2);
    return tl;
  }

  function revealOut() {
    const tl = gsap.timeline();
    if (state.reduced) {
      tl.to([...WORDS(), ...REST()], { opacity: 0, duration: 0.25 });
      return tl;
    }
    tl.to(WORDS(), { yPercent: -115, rotate: -2, duration: 0.5, stagger: 0.035, ease: 'power3.in' }, 0);
    tl.to(REST(), { opacity: 0, y: -24, duration: 0.4, stagger: 0.05, ease: 'power2.in' }, 0);
    return tl;
  }

  /* ---------- Reasons: shuffled, no repeats until all are shown ---------- */
  let reasonBag = [];
  let toastTimer;
  function nextReason() {
    if (!reasonBag.length) reasonBag = [...CONFIG.reasons].sort(() => Math.random() - 0.5);
    return reasonBag.pop();
  }
  function showToast(text) {
    ui.toast.textContent = text;
    ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 4800);
  }
  ui.action.addEventListener('click', () => {
    if (SLIDES[current].action === 'letter') openLetter();
    else showToast(fill(nextReason()));
  });

  /* ---------- Letter ---------- */
  let letterTl = null;
  let lastFocus = null;
  function openLetter() {
    if (letterOpen || state.phase !== 'main') return;
    letterOpen = true;
    lastFocus = document.activeElement;
    ui.toast.classList.remove('show');
    ui.letter.hidden = false;
    ui.letterCard.scrollTop = 0;
    if (gl) gl.shower();
    const lines = ui.letterCard.querySelectorAll('.letter-kicker, h2, .letter-body p, .letter-sign');
    if (letterTl) letterTl.kill();
    letterTl = gsap.timeline();
    letterTl.fromTo(ui.letter, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0);
    if (state.reduced) {
      gsap.set(lines, { opacity: 1, y: 0 });
    } else {
      letterTl.fromTo(ui.letterCard, { y: 60, rotate: -2, scale: 0.96 }, { y: 0, rotate: 0, scale: 1, duration: 1.1, ease: 'expo.out' }, 0.1);
      letterTl.fromTo(lines, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.35, ease: 'power2.out' }, 0.5);
    }
    ui.letterClose.focus({ preventScroll: true });
  }
  function closeLetter() {
    if (!letterOpen) return;
    if (letterTl) letterTl.kill();
    letterTl = gsap.to(ui.letter, {
      opacity: 0,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: () => {
        ui.letter.hidden = true;
        letterOpen = false;
        if (lastFocus) lastFocus.focus({ preventScroll: true });
      },
    });
  }
  ui.letterClose.addEventListener('click', closeLetter);
  ui.letterLink.addEventListener('click', openLetter);
  ui.letter.addEventListener('click', (e) => {
    if (e.target === ui.letter) closeLetter();
  });

  /* ---------- Music: from YouTube (CONFIG.youtube) or an mp3 file (CONFIG.music) ---------- */
  let audio = null;
  let yt = null; // the YouTube player, once it is ready
  let wantMusic = false; // she has tapped in, so play as soon as the song is ready
  const ytFade = { v: 0 };
  const ytId = (() => {
    const m = (CONFIG.youtube || '').match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/);
    return m ? m[1] : '';
  })();

  function setupYouTube() {
    const holder = document.createElement('div');
    holder.id = 'ytPlayer';
    // Kept off-screen: the song is only background music
    holder.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px;pointer-events:none;';
    document.body.appendChild(holder);
    window.onYouTubeIframeAPIReady = () => {
      new YT.Player('ytPlayer', {
        videoId: ytId,
        playerVars: { autoplay: 0, controls: 0, playsinline: 1, rel: 0, start: CONFIG.musicStart || 0 },
        events: {
          onReady: (e) => {
            yt = e.target;
            yt.setVolume(0);
            ui.music.hidden = false;
            if (wantMusic) playMusic();
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.ENDED) {
              // loop the song
              yt.seekTo(CONFIG.musicStart || 0, true);
              yt.playVideo();
            }
            ui.musicLabel.textContent = e.data === YT.PlayerState.PLAYING ? 'Music off' : 'Music on';
          },
          onError: () => {
            console.warn('The YouTube song could not play (the video may block embedding). Trying CONFIG.music instead.');
            yt = null;
            ui.music.hidden = true;
            setupMp3();
            if (wantMusic) playMusic();
          },
        },
      });
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = setupMp3;
    document.head.appendChild(tag);
    ui.music.addEventListener('click', () => {
      if (!yt) return;
      if (yt.getPlayerState() === YT.PlayerState.PLAYING) yt.pauseVideo();
      else playMusic();
    });
  }

  if (ytId) setupYouTube();
  else setupMp3();

  function setupMp3() {
    if (!CONFIG.music || audio) return;
    audio = new Audio();
    // Only fetch the song's details now; the song itself streams once she taps in,
    // so it does not slow down the first load on a phone connection
    audio.preload = 'metadata';
    audio.volume = 0;
    // Loop back to musicStart (not 0:00) each time the song ends
    audio.addEventListener('ended', () => {
      if (!audio) return;
      audio.currentTime = CONFIG.musicStart || 0;
      audio.play().catch(() => {});
    });
    // The music button only appears once the song has actually loaded
    audio.addEventListener('loadedmetadata', () => {
      ui.music.hidden = false;
      if (CONFIG.musicStart && audio.currentTime < CONFIG.musicStart) audio.currentTime = CONFIG.musicStart;
    });
    audio.addEventListener('error', () => {
      console.warn(`Song not found at "${CONFIG.music}". Add the file or change CONFIG.music.`);
      ui.music.hidden = true;
      audio = null;
    });
    audio.src = CONFIG.music;
    const setLabel = () => (ui.musicLabel.textContent = audio && !audio.paused ? 'Music off' : 'Music on');
    ui.music.addEventListener('click', () => {
      if (!audio) return;
      if (audio.paused) playMusic();
      else audio.pause();
      setLabel();
    });
    audio.addEventListener('play', setLabel);
    audio.addEventListener('pause', setLabel);
  }
  function playMusic() {
    wantMusic = true;
    if (yt) {
      yt.playVideo();
      ytFade.v = yt.getVolume();
      gsap.to(ytFade, { v: 60, duration: 3, overwrite: true, onUpdate: () => yt && yt.setVolume(ytFade.v) });
      return;
    }
    if (!audio) return;
    audio.play().then(() => gsap.to(audio, { volume: 0.6, duration: 3 })).catch(() => {});
  }

  // Magnetic buttons (mouse only, not with reduced motion)
  if (!state.reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      });
    });
  }

  renderSlide(startSlide);

  /* ------------------------------------------------------------
     3. 3D SCENE
     ------------------------------------------------------------ */
  let gl = null;
  // Built in the background: the "Open your surprise" button shows straight away instead of waiting for this
  const sceneReady = (async () => {
    try {
      // Give up on the 3D scene if the CDN does not answer within 15 seconds (slow mobile data)
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Three.js load timed out')), 15000));
      const THREE = await Promise.race([threeImport, timeout]);
      gl = createScene(THREE);
    } catch (err) {
      console.warn('3D scene unavailable, showing the page without it.', err);
      gl = null;
      html.classList.add('no-gl');
      ui.canvas.style.display = 'none';
    }
    html.classList.add('loaded');
  })();

  function createScene(THREE) {
    const CAM_Z = 12;
    const TAN = Math.tan(THREE.MathUtils.degToRad(20)); // half of the 40° fov
    const VIEW_H = 2 * TAN * CAM_Z; // visible height at z = 0
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const UP = V(0, 1, 0);
    const ZAX = V(0, 0, 1);
    const rnd = (a, b) => a + Math.random() * (b - a);
    const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    // Phones (Android and iPhone) have sharp screens but weaker GPUs: render fewer pixels there
    // and skip antialiasing on high-density screens, where it is barely visible but costly
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const dpr = window.devicePixelRatio || 1;
    const renderer = new THREE.WebGLRenderer({
      canvas: ui.canvas,
      antialias: dpr < 2,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(dpr, touch ? 1.5 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0, CAM_Z);

    const cream = new THREE.Color(CREAM);
    const bgs = SLIDES.map((s) => new THREE.Color(s.bg));
    const startBg = state.reduced ? bgs[0] : cream;
    scene.background = startBg.clone();
    scene.fog = new THREE.Fog(startBg.clone(), 14, 30);

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    scene.add(new THREE.HemisphereLight('#fff5ec', '#3a2a20', 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(5, 7, 9);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#ffd9e0', 0.6);
    rim.position.set(-6, -2, 4);
    scene.add(rim);

    /* ---------- Geometry helpers ---------- */

    /** One cupped petal: base at origin, length along +Y, cup facing +Z. */
    function makePetalGeometry({ cup = 0.4, curl = 0.2, segU = 8, segV = 10 } = {}) {
      const pos = [];
      const uv = [];
      const colr = [];
      const idx = [];
      for (let j = 0; j <= segV; j++) {
        const v = j / segV;
        const w = 0.5 * Math.pow(Math.sin(Math.PI * (v * 0.92 + 0.04)), 0.55) * (0.75 + 0.25 * v);
        for (let i = 0; i <= segU; i++) {
          const u = (i / segU) * 2 - 1;
          pos.push(u * w, v, cup * u * u * w * 2 - curl * v * v * v);
          uv.push((u + 1) / 2, v);
          const shade = 0.62 + 0.38 * v - 0.08 * Math.abs(u);
          colr.push(shade, shade, shade);
        }
      }
      const row = segU + 1;
      for (let j = 0; j < segV; j++) {
        for (let i = 0; i < segU; i++) {
          const a = j * row + i;
          idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    const _X = V(0, 0, 0), _Y = V(0, 0, 0), _Z = V(0, 0, 0), _R = V(0, 0, 0), _T = V(0, 0, 0), _S = V(0, 0, 0);

    /** Matrix for one petal of a flower whose axis is +Z. */
    function petalMatrix(a, r, open, s, w = 1, z = 0) {
      _R.set(Math.cos(a), Math.sin(a), 0);
      _T.set(-Math.sin(a), Math.cos(a), 0);
      _Y.copy(_R).multiplyScalar(Math.sin(open)).addScaledVector(ZAX, Math.cos(open)).normalize();
      _X.copy(_T).negate();
      _Z.crossVectors(_X, _Y);
      const m = new THREE.Matrix4().makeBasis(_X, _Y, _Z);
      m.scale(_S.set(s * w, s, s));
      m.setPosition(_R.x * r, _R.y * r, z);
      return m;
    }

    /** Golden-angle spiral: tight upright centre opening to wide outer petals. */
    function roseLayout(n, o = {}) {
      const { rMin = 0.05, rMax = 1, openMin = 0.1, openMax = 1.3, sMin = 0.4, sMax = 1, zMax = 0.5, w = 1, rand = Math.random } = o;
      const out = [];
      for (let i = 0; i < n; i++) {
        const u = n > 1 ? i / (n - 1) : 0;
        const a = i * 2.39996 + (rand() - 0.5) * 0.3;
        const r = rMin + (rMax - rMin) * Math.sqrt(u);
        const open = openMin + (openMax - openMin) * Math.pow(u, 0.85) + (rand() - 0.5) * 0.08;
        const s = (sMin + (sMax - sMin) * u) * (0.92 + rand() * 0.16);
        out.push({ matrix: petalMatrix(a, r, open, s, w * (0.9 + rand() * 0.2), zMax * (1 - u)), u });
      }
      return out;
    }

    /** Even ring of petals (daisy / gerbera). */
    function ringLayout(n, { r, open, s, w = 1, a0 = 0, z = 0, u = 1, rand = Math.random }) {
      const out = [];
      for (let j = 0; j < n; j++) {
        const a = a0 + (j / n) * Math.PI * 2;
        out.push({ matrix: petalMatrix(a, r, open + (rand() - 0.5) * 0.1, s * (0.93 + rand() * 0.14), w, z), u });
      }
      return out;
    }

    /** Feathered alpha map so near petals read as out of focus. */
    function softPetalTexture() {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 128, 128);
      ctx.translate(64, 64);
      ctx.scale(0.78, 1);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.9)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 64, 0, Math.PI * 2);
      ctx.fill();
      return new THREE.CanvasTexture(c);
    }

    /** Seeded random numbers, so each bouquet looks the same on every load. */
    function mulberry32(seed) {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    const petalMat = (extra) =>
      new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55, ...extra });

    /* ---------- Intro rose ---------- */
    function createIntroRose(count) {
      const geo = makePetalGeometry({ cup: 0.45, curl: 0.25 });
      const mat = petalMat({ roughness: 0.5 });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      mesh.frustumCulled = false;
      const group = new THREE.Group();
      group.add(mesh);

      const deep = new THREE.Color('#5e0716');
      const bright = new THREE.Color('#d9364f');
      const parts = roseLayout(count, {
        rMin: 0.06, rMax: 1.5, openMin: 0.12, openMax: 1.45, sMin: 0.45, sMax: 1.5, zMax: 0.9,
      }).map(({ matrix, u }, i) => {
        const tp = V(0, 0, 0), tq = new THREE.Quaternion(), ts = V(0, 0, 0);
        matrix.decompose(tp, tq, ts);
        const sp = V(0, 0, 0).randomDirection().multiplyScalar(9 + Math.random() * 7);
        sp.z = Math.min(sp.z - 4, 6);
        const sq = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3),
        );
        mesh.setColorAt(i, deep.clone().lerp(bright, Math.pow(u, 0.7)).offsetHSL(0, 0, (Math.random() - 0.5) * 0.06));
        return { tp, tq, ts, sp, sq, delay: u * 0.45, ph: Math.random() * 6.3 };
      });
      mesh.instanceColor.needsUpdate = true;

      const qz = new THREE.Quaternion();
      return {
        group,
        update(dt, time) {
          const fit = Math.min(1, (VIEW_H * camera.aspect) / 7);
          group.scale.setScalar(fit);
          group.position.y = 0.6 * fit;
          group.rotation.z += dt * 0.12;
          const t = state.introT;
          for (let i = 0; i < parts.length; i++) {
            const p = parts[i];
            const raw = clamp01(t * 1.45 - p.delay);
            const k = raw * raw * (3 - 2 * raw);
            const spin = (1 - k) * 3.2;
            dummy.position.lerpVectors(p.sp, p.tp, k);
            const { x, y } = dummy.position;
            dummy.position.x = x * Math.cos(spin) - y * Math.sin(spin);
            dummy.position.y = x * Math.sin(spin) + y * Math.cos(spin) + Math.sin(time + p.ph) * 0.3 * (1 - k);
            dummy.quaternion.slerpQuaternions(p.sq, p.tq, k);
            qz.setFromAxisAngle(ZAX, spin);
            dummy.quaternion.premultiply(qz);
            dummy.scale.copy(p.ts).multiplyScalar(0.35 + 0.65 * k);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        },
        dispose() {
          geo.dispose();
          mat.dispose();
        },
      };
    }

    /* ---------- Falling petals: one depth band per InstancedMesh ---------- */
    const softTex = softPetalTexture();

    function createPetalLayer({ count, z, size, soft = false, speed = 1 }) {
      const geo = makePetalGeometry({ cup: 0.4, curl: 0.18, segU: 6, segV: 8 });
      const mat = soft
        ? petalMat({ roughness: 0.6, transparent: true, alphaMap: softTex, opacity: 0.85, depthWrite: false })
        : petalMat();
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      mesh.frustumCulled = false;
      mesh.renderOrder = soft ? 2 : 0;

      const aspect = camera.aspect;
      const parts = Array.from({ length: count }, () => {
        const pz = rnd(z[0], z[1]);
        const hh = (CAM_Z - pz) * TAN * 1.15;
        return {
          x: rnd(-hh * aspect, hh * aspect), y: rnd(-hh, hh), z: pz,
          s: rnd(size[0], size[1]),
          rx: rnd(0, 6.3), ry: rnd(0, 6.3), rz: rnd(0, 6.3),
          vr: rnd(0.4, 1.4) * (Math.random() < 0.5 ? -1 : 1),
          fall: rnd(0.3, 0.65), ph: rnd(0, 6.3), push: rnd(0.7, 1.3), c: Math.random(),
        };
      });

      let shown = -1;
      function recolor() {
        const pal = SLIDES[state.slide].petals;
        parts.forEach((p, i) => {
          col.set(pal[Math.floor(p.c * pal.length)]).offsetHSL(0, 0, (p.c - 0.5) * 0.08);
          mesh.setColorAt(i, col);
        });
        mesh.instanceColor.needsUpdate = true;
        shown = state.slide;
      }
      recolor();

      return {
        mesh,
        update(dt, t) {
          if (shown !== state.slide) recolor();
          const aspect = camera.aspect;
          const storm = state.storm;
          const dir = state.stormDir;
          const sp = speed * (state.reduced ? 0.3 : 1);
          for (let i = 0; i < parts.length; i++) {
            const p = parts[i];
            const depth = (CAM_Z - p.z) / CAM_Z;
            p.y -= (p.fall + storm * 1.2) * sp * dt;
            p.x += (Math.sin(t * 0.6 + p.ph) * 0.25 + storm * 8 * p.push * depth * dir) * sp * dt;
            const spin = p.vr * sp * dt * (1 + storm * 4);
            p.rx += spin;
            p.ry += spin * 0.7;
            p.rz += spin * 0.4;

            const hh = (CAM_Z - p.z) * TAN * 1.15;
            const hw = hh * aspect * 1.05;
            if (p.y < -hh) {
              p.y = hh;
              p.x = rnd(-hw, hw);
            }
            if (p.x > hw) {
              p.x = -hw;
              p.y = rnd(-hh, hh);
            } else if (p.x < -hw) {
              p.x = hw;
              p.y = rnd(-hh, hh);
            }
            dummy.position.set(p.x, p.y, p.z);
            dummy.rotation.set(p.rx, p.ry, p.rz);
            dummy.scale.setScalar(p.s);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        },
        dispose() {
          geo.dispose();
          mat.dispose();
        },
      };
    }

    /* ---------- Storm: big petals close to the camera that hide the change ---------- */
    function createStorm(count) {
      const geo = makePetalGeometry({ cup: 0.45, curl: 0.2, segU: 6, segV: 8 });
      const mat = petalMat({ roughness: 0.5 });
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      mesh.frustumCulled = false;
      mesh.visible = false;

      const parts = Array.from({ length: count }, () => ({
        d: Math.random() * 0.35, y0: rnd(-1.1, 1.1), z: rnd(0, 8.8), s: rnd(0.5, 1.2),
        ph: rnd(0, 6.3), rx: rnd(0, 6.3), ry: rnd(0, 6.3), rz: rnd(0, 6.3), vr: rnd(3, 9),
        c: Math.random(), old: Math.random() < 0.3,
      }));

      let shown = -1;
      function recolor() {
        const next = SLIDES[state.stormPalette].petals;
        const prev = SLIDES[state.slide].petals;
        parts.forEach((p, i) => {
          const pal = p.old ? prev : next;
          mesh.setColorAt(i, col.set(pal[Math.floor(p.c * pal.length)]));
        });
        mesh.instanceColor.needsUpdate = true;
        shown = state.stormPalette;
      }
      recolor();

      return {
        mesh,
        update() {
          const p = state.stormP;
          mesh.visible = p > 0 && p < 1;
          if (!mesh.visible) return;
          if (shown !== state.stormPalette) recolor();
          const aspect = camera.aspect;
          for (let i = 0; i < parts.length; i++) {
            const q = parts[i];
            const l = clamp01((p - q.d) / 0.65);
            const smooth = l * l * (3 - 2 * l);
            const e = l * 0.5 + smooth * 0.5;
            const hh = (CAM_Z - q.z) * TAN;
            const hw = hh * aspect;
            const s = q.s * (1 + (8.8 - q.z) * 0.12);
            const x = -hw * 1.3 - s + e * (hw * 2.6 + s * 2);
            dummy.position.set(
              x * state.stormDir,
              q.y0 * hh + Math.sin(l * 5 + q.ph) * hh * 0.15 + (0.5 - e) * hh * 0.5,
              q.z,
            );
            dummy.rotation.set(q.rx + l * q.vr, q.ry + l * q.vr * 0.7, q.rz + l * q.vr * 0.4);
            dummy.scale.setScalar(l > 0 && l < 1 ? s : 0);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        },
        dispose() {
          geo.dispose();
          mat.dispose();
        },
      };
    }

    /* ---------- Bouquets ---------- */
    const WRAP_BOTTOM = -2.75;
    const WRAP_TOP = 0.3;
    const wrapRadius = (y, top = WRAP_TOP) => {
      const t = THREE.MathUtils.clamp((y - WRAP_BOTTOM) / (top - WRAP_BOTTOM), 0, 1);
      return 0.2 + 1.6 * Math.pow(t, 1.3);
    };

    function flowerLayout(type, rand) {
      if (type === 'rose') {
        return roseLayout(17, { rMin: 0.03, rMax: 0.42, openMin: 0.08, openMax: 1.15, sMin: 0.32, sMax: 0.72, zMax: 0.28, rand });
      }
      if (type === 'bloom') {
        return roseLayout(26, { rMin: 0.04, rMax: 0.6, openMin: 0.35, openMax: 1.5, sMin: 0.3, sMax: 0.66, zMax: 0.25, w: 1.15, rand });
      }
      return [
        ...ringLayout(18, { r: 0.13, open: 1.5, s: 0.62, w: 0.3, z: 0, u: 1, rand }),
        ...ringLayout(13, { r: 0.1, open: 1.32, s: 0.46, w: 0.3, a0: 0.24, z: 0.03, u: 0.6, rand }),
      ];
    }

    function stemMatrix(a, b) {
      const dir = b.clone().sub(a);
      const len = dir.length();
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
      return new THREE.Matrix4().compose(mid, q, V(1, len, 1));
    }

    function buildBouquet(cfg, seed) {
      const rand = mulberry32(seed);
      const out = { petals: [], petalColors: [], leaves: [], leafColors: [], stems: [], centers: [] };

      const heads = [{ phi: 0, th: 0 }];
      for (let k = 0; k < 6; k++) heads.push({ phi: 0.62, th: (k / 6) * Math.PI * 2 + 0.4 });
      for (let k = 0; k < 8; k++) heads.push({ phi: 1.12, th: (k / 8) * Math.PI * 2 });

      const R = 1.15;
      const H = 0.55;
      const base = V(0, -2.5, 0);

      heads.forEach((h, k) => {
        const phi = h.phi + (rand() - 0.5) * 0.12;
        const th = h.th + (rand() - 0.5) * 0.25;
        const dir = V(Math.sin(phi) * Math.sin(th), Math.cos(phi), Math.sin(phi) * Math.cos(th));
        const pos = dir.clone().multiplyScalar(R * (0.92 + rand() * 0.12)).add(V(0, H, 0));
        const axis = dir.clone().lerp(UP, 0.15).normalize();
        const type = cfg.types[k % cfg.types.length];
        const size = (type === 'daisy' ? 0.95 : 0.85) * (0.88 + rand() * 0.25) * (k === 0 ? 1.08 : 1);

        const q = new THREE.Quaternion().setFromUnitVectors(ZAX, axis);
        q.multiply(new THREE.Quaternion().setFromAxisAngle(ZAX, rand() * Math.PI * 2));
        const head = new THREE.Matrix4().compose(pos, q, V(size, size, size));

        const baseCol = new THREE.Color(cfg.colors[(k * 3 + ((rand() * 2) | 0)) % cfg.colors.length]);
        const dark = baseCol.clone().multiplyScalar(0.55);
        for (const { matrix, u } of flowerLayout(type, rand)) {
          out.petals.push(new THREE.Matrix4().multiplyMatrices(head, matrix));
          const c = baseCol.clone().offsetHSL((rand() - 0.5) * 0.02, 0, (rand() - 0.5) * 0.05);
          c.lerp(dark, (1 - u) * 0.3);
          out.petalColors.push(c);
        }
        if (type === 'daisy') {
          out.centers.push(
            new THREE.Matrix4().compose(pos.clone().addScaledVector(axis, 0.05 * size), q, V(0.17 * size, 0.17 * size, 0.08 * size)),
          );
        }
        out.stems.push(stemMatrix(base, pos));
      });

      // Leaves fanning out over the rim of the paper
      const leafCol = new THREE.Color(cfg.leaf);
      const n = 11;
      for (let k = 0; k < n; k++) {
        const th = (k / n) * Math.PI * 2 + (rand() - 0.5) * 0.3;
        const phi = 1.4 + (rand() - 0.5) * 0.2;
        const dir = V(Math.sin(phi) * Math.sin(th), Math.cos(phi), Math.sin(phi) * Math.cos(th));
        const pos = dir.clone().multiplyScalar(R * 0.95).add(V(0, H - 0.15, 0));
        const p2 = phi + 0.35;
        const Y = V(Math.sin(p2) * Math.sin(th), Math.cos(p2), Math.sin(p2) * Math.cos(th)).normalize();
        const X = V(Math.cos(th), 0, -Math.sin(th));
        X.addScaledVector(Y, -X.dot(Y)).normalize();
        const Z = V(0, 0, 0).crossVectors(X, Y);
        const L = 0.9 + rand() * 0.3;
        const m = new THREE.Matrix4().makeBasis(X, Y, Z);
        m.scale(V(0.42 * L, 1.25 * L, L));
        m.setPosition(pos);
        out.leaves.push(m);
        out.leafColors.push(leafCol.clone().offsetHSL(0, 0, (rand() - 0.5) * 0.08));
      }
      return out;
    }

    /** Open paper cone. Wavy top for the tissue layer. */
    function makeWrap({ scale = 1, top = WRAP_TOP, phiStart = 0, phiLength = Math.PI * 2, wavy = false }) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const y = WRAP_BOTTOM + (i / 16) * (top - WRAP_BOTTOM);
        pts.push(new THREE.Vector2(wrapRadius(y, top) * scale, y));
      }
      const g = new THREE.LatheGeometry(pts, 56, phiStart, phiLength);
      if (wavy) {
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          const t = (y - WRAP_BOTTOM) / (top - WRAP_BOTTOM);
          const ang = Math.atan2(x, z);
          const k = 1 + 0.06 * Math.sin(ang * 7) * t;
          p.setXYZ(i, x * k, y + Math.sin(ang * 7) * 0.14 * t * t, z * k);
        }
      }
      g.computeVertexNormals();
      return g;
    }

    /** Satin ribbon: ties around the waist, then sweeps up and around the bouquet. */
    function makeRibbon() {
      const P = [V(0.55, -3.05, 1.05), V(0.5, -2.55, 0.95)];
      const waist = -1.65;
      for (let k = 0; k <= 20; k++) {
        const a = 0.5 + (k / 20) * Math.PI * 2 * 1.15;
        const y = waist + 0.12 * (k / 20);
        const r = wrapRadius(y) + 0.05;
        P.push(V(r * Math.sin(a), y, r * Math.cos(a)));
      }
      const aStart = 0.5 + Math.PI * 2 * 1.15;
      const r0 = wrapRadius(waist + 0.12) + 0.05;
      for (let k = 1; k <= 26; k++) {
        const s = k / 26;
        const a = aStart + s * Math.PI * 1.5;
        const y = waist + 0.12 + s * s * 3.2 + Math.sin(s * Math.PI) * 0.2;
        const r = r0 + s * 1.7;
        P.push(V(r * Math.sin(a), y, r * Math.cos(a)));
      }
      const curve = new THREE.CatmullRomCurve3(P, false, 'centripetal');

      const N = 360;
      const pos = [], nor = [], idx = [];
      const radial = V(0, 0, 0), side = V(0, 0, 0), n = V(0, 0, 0), s2 = V(0, 0, 0), nn = V(0, 0, 0);
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1);
        const p = curve.getPointAt(t);
        const T = curve.getTangentAt(t);
        radial.set(p.x, 0, p.z);
        if (radial.lengthSq() < 1e-4) radial.set(0, 0, 1);
        radial.normalize();
        side.crossVectors(T, radial).normalize();
        n.crossVectors(side, T).normalize();
        const tw = Math.sin(t * Math.PI * 5) * 0.5;
        s2.copy(side).multiplyScalar(Math.cos(tw)).addScaledVector(n, Math.sin(tw));
        const w = 0.13 * Math.min(1, t * 14 + 0.25, (1 - t) * 6 + 0.15);
        pos.push(p.x + s2.x * w, p.y + s2.y * w, p.z + s2.z * w, p.x - s2.x * w, p.y - s2.y * w, p.z - s2.z * w);
        nn.crossVectors(T, s2).normalize();
        nor.push(nn.x, nn.y, nn.z, nn.x, nn.y, nn.z);
        if (i < N - 1) {
          const a = i * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setIndex(idx);
      g.userData.segs = N - 1;
      return g;
    }

    const sharedGeo = {
      petal: makePetalGeometry({ cup: 0.5, curl: 0.22 }),
      leaf: makePetalGeometry({ cup: 0.18, curl: 0.3, segU: 4, segV: 8 }),
      stem: new THREE.CylinderGeometry(0.03, 0.045, 1, 6),
      center: new THREE.SphereGeometry(1, 16, 12),
      wrap: makeWrap({ phiStart: 0.9, phiLength: Math.PI * 2 - 1.2 }),
      tissue: makeWrap({ scale: 0.93, top: 0.75, wavy: true }),
    };
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const loader = new THREE.TextureLoader();

    function createBouquet(index) {
      const slide = SLIDES[index];
      const cfg = slide.bouquet;
      const data = buildBouquet(cfg, 11 + index * 97);

      const outer = new THREE.Group();
      const inner = new THREE.Group();
      const holder = new THREE.Group();
      holder.rotation.x = 0.32;
      holder.position.y = 0.35;
      outer.add(inner);
      inner.add(holder);
      outer.visible = false;

      const flowerParts = [];
      const inst = (geo, mat, list, colors) => {
        if (!list.length) return;
        const m = new THREE.InstancedMesh(geo, mat, list.length);
        list.forEach((mx, i) => {
          m.setMatrixAt(i, mx);
          if (colors) m.setColorAt(i, colors[i]);
        });
        m.instanceMatrix.needsUpdate = true;
        if (colors) m.instanceColor.needsUpdate = true;
        m.frustumCulled = false;
        holder.add(m);
        flowerParts.push(m);
      };
      const side = THREE.DoubleSide;
      inst(sharedGeo.petal, std({ vertexColors: true, side, roughness: 0.5 }), data.petals, data.petalColors);
      inst(sharedGeo.leaf, std({ vertexColors: true, side, roughness: 0.65 }), data.leaves, data.leafColors);
      inst(sharedGeo.stem, std({ color: cfg.leaf, roughness: 0.7 }), data.stems);
      inst(sharedGeo.center, std({ color: cfg.center || '#4a2a14', roughness: 0.95 }), data.centers);
      for (const [geo, color, rough] of [
        [sharedGeo.tissue, cfg.tissue, 0.85],
        [sharedGeo.wrap, cfg.paper, 0.9],
      ]) {
        const m = new THREE.Mesh(geo, std({ color, side, roughness: rough }));
        holder.add(m);
        flowerParts.push(m);
      }

      const ribbonGeo = makeRibbon();
      const ribbon = new THREE.Mesh(ribbonGeo, std({ color: cfg.ribbon, side, roughness: 0.32, metalness: 0.15 }));
      ribbon.frustumCulled = false;
      holder.add(ribbon);

      // Optional photo bouquet: replaces the 3D flowers once it has loaded
      let imageMode = false;
      if (slide.image) {
        loader.load(
          slide.image,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
            const H = 5.8;
            const W = H * (tex.image.width / tex.image.height);
            const plane = new THREE.Mesh(
              new THREE.PlaneGeometry(W, H),
              new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.08, side, fog: false }),
            );
            inner.add(plane);
            flowerParts.forEach((m) => (m.visible = false));
            holder.rotation.x = 0.12;
            imageMode = true;
          },
          undefined,
          () => console.warn(`Could not load ${slide.image}; keeping the 3D bouquet.`),
        );
      }

      const follow = { x: 0, y: 0 };
      scene.add(outer);

      return {
        update(dt, t) {
          const v = state.vis['v' + index];
          outer.visible = v > 0.002;
          if (!outer.visible) return;
          const m = state.reduced ? 0 : 1;
          const vw = VIEW_H * camera.aspect;
          const mobile = state.mobile;
          const base = mobile ? Math.min(0.62, vw / 5.6) : Math.min(0.95, vw / 16);

          // Follow the mouse with a soft lag
          const k = 1 - Math.exp(-dt * 3);
          follow.x += (state.mouse.x * m - follow.x) * k;
          follow.y += (state.mouse.y * m - follow.y) * k;

          outer.position.set(
            (mobile ? 0 : vw * 0.2) + follow.x * 0.3,
            (mobile ? VIEW_H * 0.17 : -0.15) + Math.sin(t * 0.9 + index) * 0.12 * m + follow.y * 0.15,
            0,
          );
          outer.scale.setScalar(base * Math.max(v, 0.0001));

          const r = imageMode ? 0.35 : 1; // flat photos look best with less turn
          inner.rotation.set(
            -follow.y * 0.18 * r,
            (follow.x * 0.5 + Math.sin(t * 0.35 + index) * 0.12 * m) * r + (1 - v) * 2.4,
            Math.sin(t * 0.7 + index) * 0.04 * m,
          );

          // The ribbon draws itself in as the bouquet appears
          ribbonGeo.setDrawRange(0, Math.floor(Math.min(1, v * 1.05) * ribbonGeo.userData.segs) * 6);
        },
      };
    }

    const bouquets = SLIDES.map((_, i) => createBouquet(i));

    /* ---------- Petal sets that depend on screen size ---------- */
    let rose = null;
    let layers = [];
    let storm = null;

    function counts() {
      const r = state.reduced;
      return state.mobile
        ? { far: r ? 40 : 90, mid: r ? 50 : 110, near: r ? 4 : 8, storm: 170, rose: 180 }
        : { far: r ? 90 : 220, mid: r ? 110 : 260, near: r ? 8 : 22, storm: 380, rose: 260 };
    }

    function buildLayers() {
      layers.forEach((l) => {
        scene.remove(l.mesh);
        l.dispose();
      });
      if (storm) {
        scene.remove(storm.mesh);
        storm.dispose();
        storm = null;
      }
      const c = counts();
      layers = [
        createPetalLayer({ count: c.far, z: [-12, -3], size: [0.18, 0.3], speed: 0.8 }),
        createPetalLayer({ count: c.mid, z: [-3, 4], size: [0.2, 0.36] }),
        createPetalLayer({ count: c.near, z: [5.5, 9], size: [0.35, 0.6], speed: 1.4, soft: true }),
      ];
      layers.forEach((l) => scene.add(l.mesh));
      if (!state.reduced) {
        storm = createStorm(c.storm);
        scene.add(storm.mesh);
      }
    }

    if (!state.reduced) {
      rose = createIntroRose(counts().rose);
      scene.add(rose.group);
    }

    /* ---------- Render loop ---------- */
    let last = performance.now();
    renderer.setAnimationLoop((now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      const target = state.phase === 'intro' ? cream : bgs[state.slide];
      if (state.snapBg) {
        scene.background.copy(target);
        state.snapBg = false;
      } else {
        scene.background.lerp(target, 1 - Math.exp(-dt * 3.5));
      }
      scene.fog.color.copy(scene.background);
      state.storm = Math.sin(Math.PI * state.stormP);

      // Intro: fly into the rose. Main: gentle parallax.
      if (state.phase === 'intro') {
        camera.position.set(0, 0, CAM_Z - 11.65 * state.dive);
      } else {
        const m = state.reduced ? 0 : 1;
        camera.position.x += (state.mouse.x * 0.25 * m - camera.position.x) * 0.04;
        camera.position.y += (state.mouse.y * 0.15 * m - camera.position.y) * 0.04;
        camera.position.z = CAM_Z;
      }
      camera.lookAt(0, 0, 0);

      if (rose) rose.update(dt, t);
      for (const l of layers) l.update(dt, t);
      if (storm) storm.update();
      for (const b of bouquets) b.update(dt, t);

      renderer.render(scene, camera);
    });

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const mobile = w < 760;
      if (mobile !== state.mobile) {
        state.mobile = mobile;
        if (state.phase === 'main') buildLayers();
      }
    });

    return {
      enterMain() {
        if (rose) {
          scene.remove(rose.group);
          rose.dispose();
          rose = null;
        }
        buildLayers();
      },
      // A slow sweep of petals in the current colours (when the letter opens)
      shower() {
        if (!storm || busy || state.stormP > 0) return;
        state.stormPalette = state.slide;
        state.stormDir = 1;
        gsap.fromTo(state, { stormP: 0 }, {
          stormP: 1,
          duration: 3,
          ease: 'none',
          onComplete: () => (state.stormP = 0),
        });
      },
    };
  }

  /* ------------------------------------------------------------
     4. TIMELINES
     ------------------------------------------------------------ */
  const canStorm = () => gl && !state.reduced;

  function playIntro() {
    const chars = ui.brandName.querySelectorAll('.ch');
    const tl = gsap.timeline();
    tl.to(state, { introT: 1, duration: 2.7, ease: 'power2.inOut' }, 0);
    tl.fromTo(chars, { opacity: 0, yPercent: 60 }, { opacity: 1, yPercent: 0, duration: 0.9, stagger: 0.045, ease: 'expo.out' }, 1.8);
    tl.fromTo(ui.brandTag, { opacity: 0, y: 10 }, { opacity: 0.7, y: 0, duration: 0.7, ease: 'power3.out' }, 2.25);
    tl.to(ui.brand, { opacity: 0, y: -14, duration: 0.4, ease: 'power2.in' }, 3.1);
    tl.to(state, { dive: 1, duration: 1.1, ease: 'power3.in' }, 3.0);
    tl.to(ui.veil, { opacity: 1, duration: 0.45, ease: 'power1.in' }, 3.6);
    tl.call(enterMain, null, 4.1);
    introTl = tl;
  }

  function enterMain() {
    if (state.phase === 'main') return;
    if (introTl) introTl.kill();
    state.phase = 'main';
    state.dive = 0;
    state.introT = 1;
    state.snapBg = true;
    if (gl) gl.enterMain();
    ui.app.classList.add('is-main');
    gsap.set(ui.veil, { opacity: 1 });

    const fast = !canStorm();
    const tl = gsap.timeline();
    tl.to(ui.veil, { opacity: 0, duration: fast ? 0.4 : 0.9, ease: 'power2.out' }, 0.1);
    const key = 'v' + current;
    if (fast) state.vis[key] = 1;
    else tl.to(state.vis, { [key]: 1, duration: 1.3, ease: 'power3.out' }, 0.2);
    tl.add(revealIn(), 0.35);
    tl.to('.chrome', { opacity: 1, duration: 0.6 }, 0.5);
  }

  function goTo(next) {
    if (busy || letterOpen || state.stormP > 0 || state.phase !== 'main' || next === current) return;
    busy = true;
    const cur = current;
    const n = SLIDES.length;
    // Shortest way round decides which way the storm blows
    const dir = (next - cur + n) % n <= n / 2 ? 1 : -1;
    current = next;
    ui.hint.classList.add('gone');
    const done = () => {
      busy = false;
      lastChange = performance.now();
    };

    if (!canStorm()) {
      const tl = gsap.timeline({ onComplete: done });
      tl.add(revealOut());
      tl.call(() => {
        state.slide = next;
        state.snapBg = true;
        state.vis['v' + cur] = 0;
        state.vis['v' + next] = 1;
        renderSlide(next);
        revealIn();
      });
      return;
    }

    state.stormPalette = next;
    state.stormDir = dir;
    const tl = gsap.timeline({
      onComplete: () => {
        state.stormP = 0;
        done();
      },
    });
    tl.add(revealOut(), 0);
    tl.to(state, { stormP: 1, duration: 1.9, ease: 'none' }, 0);
    tl.to(state.vis, { ['v' + cur]: 0, duration: 0.6, ease: 'back.in(1.4)' }, 0.15);
    tl.call(() => {
      state.slide = next;
      renderSlide(next);
    }, null, 0.85);
    tl.to(state.vis, { ['v' + next]: 1, duration: 1.2, ease: 'power3.out' }, 0.95);
    tl.call(() => revealIn(), null, 1.1);
  }

  const go = (d) => goTo((current + d + SLIDES.length) % SLIDES.length);

  /* ---------- Input: wheel, keys, swipe, mouse ---------- */
  const ready = () => !busy && performance.now() - lastChange > 700;

  window.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) < 12 || !ready()) return;
    go(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (letterOpen) {
      if (e.key === 'Escape') closeLetter();
      if (e.key === 'Tab') {
        e.preventDefault(); // keep focus inside the letter
        ui.letterClose.focus();
      }
      return;
    }
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) go(1);
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) go(-1);
    if (e.key === 'Escape' && state.phase === 'intro') skipIntro();
  });

  let tx = 0;
  let ty = 0;
  window.addEventListener('touchstart', (e) => {
    tx = e.touches[0].clientX;
    ty = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(d) > 50 && ready()) go(d < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    state.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    state.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  ui.prev.addEventListener('click', () => go(-1));
  ui.next.addEventListener('click', () => go(1));

  function skipIntro() {
    if (!started) return;
    if (introTl) introTl.kill();
    gsap.set(ui.veil, { opacity: 1 });
    enterMain();
  }
  ui.skip.addEventListener('click', skipIntro);

  if (window.matchMedia('(pointer: coarse)').matches) ui.hint.textContent = 'Swipe, there is more';

  /* ---------- Start: wait for her to tap "Open your surprise" ---------- */
  // The 3D scene may still be downloading: wait for it (the "Gathering petals…" line shows meanwhile)
  let started = false;
  function begin() {
    sceneReady.then(() => {
      started = true;
      if (canStorm()) playIntro();
      else enterMain();
    });
  }

  if (skipRequested) {
    ui.app.classList.remove('gate-on');
    sceneReady.then(() => {
      started = true;
      enterMain();
    });
  } else {
    ui.gate.hidden = false;
    gsap.fromTo(ui.gate.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power3.out' });
    ui.open.focus({ preventScroll: true });
    ui.open.addEventListener('click', () => {
      playMusic();
      gsap.to(ui.gate, {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.in',
        onComplete: () => {
          ui.gate.hidden = true;
          ui.app.classList.remove('gate-on');
          begin();
        },
      });
    }, { once: true });
  }
})();
