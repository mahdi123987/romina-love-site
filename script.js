(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  // ---------- Music: the visitor chooses their own local audio file. ----------
  const musicToggle = byId('musicToggle');
  const musicPanel = byId('musicPanel');
  const closeMusic = byId('closeMusic');
  const music = byId('backgroundMusic');
  const playMusic = byId('playMusic');
  const pauseMusic = byId('pauseMusic');
  const musicStatus = byId('musicStatus');
  const musicVolume = byId('musicVolume');
  const audioFile = byId('audioFile');
  const musicFileName = byId('musicFileName');
  let selectedAudioUrl = null;

  function setMusicPanelOpen(open) {
    if (!musicPanel || !musicToggle) return;
    musicPanel.hidden = !open;
    musicToggle.classList.toggle('is-open', open);
    musicToggle.setAttribute('aria-expanded', String(open));
  }

  musicToggle?.addEventListener('click', () => setMusicPanelOpen(Boolean(musicPanel?.hidden)));
  closeMusic?.addEventListener('click', () => setMusicPanelOpen(false));

  async function startMusic() {
    if (!music) return false;
    const hasAudioSource = Boolean(music.src || music.currentSrc || music.querySelector('source'));
    if (!hasAudioSource) {
      if (musicStatus) musicStatus.textContent = 'اول فایل آهنگ دلخواهت رو انتخاب کن.';
      setMusicPanelOpen(true);
      return false;
    }
    try {
      await music.play();
      if (musicStatus) musicStatus.textContent = 'آهنگت در حال پخشه ♡';
      musicToggle?.classList.add('is-playing');
      return true;
    } catch (error) {
      musicToggle?.classList.remove('is-playing');
      if (musicStatus) musicStatus.textContent = 'پخش آهنگ انجام نشد؛ یک فایل صوتی معتبر انتخاب کن.';
      return false;
    }
  }

  playMusic?.addEventListener('click', startMusic);
  pauseMusic?.addEventListener('click', () => {
    music?.pause();
    musicToggle?.classList.remove('is-playing');
    if (musicStatus) musicStatus.textContent = 'پخش آهنگ متوقف شد.';
  });

  if (music && musicVolume) {
    music.volume = Number(musicVolume.value);
    musicVolume.addEventListener('input', () => { music.volume = Number(musicVolume.value); });
  }

  music?.addEventListener('play', () => musicToggle?.classList.add('is-playing'));
  music?.addEventListener('pause', () => musicToggle?.classList.remove('is-playing'));
  music?.addEventListener('error', () => {
    musicToggle?.classList.remove('is-playing');
    if (musicStatus) musicStatus.textContent = 'این فایل قابل پخش نیست؛ یک MP3 یا فایل صوتی معتبر انتخاب کن.';
  });

  audioFile?.addEventListener('change', () => {
    const file = audioFile.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      if (musicStatus) musicStatus.textContent = 'لطفاً یک فایل صوتی معتبر انتخاب کن.';
      return;
    }
    if (selectedAudioUrl) URL.revokeObjectURL(selectedAudioUrl);
    selectedAudioUrl = URL.createObjectURL(file);
    music.src = selectedAudioUrl;
    music.load();
    if (musicFileName) musicFileName.textContent = file.name;
    if (musicStatus) musicStatus.textContent = 'آهنگ انتخاب شد؛ در صورت تمایل دکمه پخش رو بزن.';
    setMusicPanelOpen(true);
    startMusic();
  });

  // ---------- Persian letter modal. ----------
  const letterDialog = byId('letterDialog');
  const openLetterButtons = [byId('openLetter'), byId('openLetterText')].filter(Boolean);
  const closeLetter = byId('closeLetter');

  function openLetter() {
    if (!letterDialog) return;
    if (typeof letterDialog.showModal === 'function') letterDialog.showModal();
    else letterDialog.setAttribute('open', '');
  }

  openLetterButtons.forEach((button) => button.addEventListener('click', openLetter));
  closeLetter?.addEventListener('click', () => {
    if (typeof letterDialog?.close === 'function') letterDialog.close();
    else letterDialog?.removeAttribute('open');
  });
  letterDialog?.addEventListener('click', (event) => {
    if (event.target === letterDialog && typeof letterDialog.close === 'function') letterDialog.close();
  });

  // ---------- Tiny heart burst used by the gift and surprises. ----------
  function burstHearts(container, count = 34, colors = ['#e9a2d8', '#c79be9', '#f4c1e6', '#ad83d0', '#fff']) {
    if (!container) return;
    const symbols = ['♥', '♡', '❤', 'ღ'];
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const heart = document.createElement('span');
      heart.className = 'burst-heart';
      heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const distance = 80 + Math.random() * 260;
      heart.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
      heart.style.setProperty('--ty', `${Math.sin(angle) * distance - 25}px`);
      heart.style.setProperty('--duration', `${prefersReducedMotion ? 0.5 : 1.5 + Math.random() * 1.25}s`);
      heart.style.setProperty('--size', `${13 + Math.random() * 20}px`);
      heart.style.setProperty('--rotate', `${Math.round(Math.random() * 110 - 55)}deg`);
      heart.style.setProperty('--heart-color', colors[Math.floor(Math.random() * colors.length)]);
      heart.addEventListener('animationend', () => heart.remove(), { once: true });
      fragment.appendChild(heart);
    }
    container.appendChild(fragment);
    window.setTimeout(() => {
      container.querySelectorAll('.burst-heart').forEach((heart) => heart.remove());
    }, prefersReducedMotion ? 800 : 3400);
  }

  // ---------- The original three-tap gift. ----------
  let giftTaps = 0;
  let giftOpened = false;
  const giftArea = byId('giftArea');
  const giftButton = byId('giftButton');
  const giftBox = byId('giftBox');
  const giftInstruction = byId('giftInstruction');
  const tapCountLabel = byId('tapCount');
  const loveReveal = byId('loveReveal');
  const heartBurst = byId('heartBurst');
  const giftHelp = byId('giftHelp');

  function updateGiftCounter() {
    const digits = ['۰', '۱', '۲', '۳'];
    if (tapCountLabel) tapCountLabel.textContent = `${digits[giftTaps]} از ۳`;
  }

  function handleGiftTap(event) {
    event?.preventDefault();
    if (giftOpened || !giftButton || !giftArea) return;

    giftTaps = Math.min(giftTaps + 1, 3);
    updateGiftCounter();

    if (giftBox) {
      giftBox.classList.remove('is-tapping');
      // Restart the CSS wiggle without relying on the Web Animations API.
      void giftBox.offsetWidth;
      giftBox.classList.add('is-tapping');
    }

    if (giftTaps === 1) {
      if (giftInstruction) giftInstruction.innerHTML = 'دو ضربه‌ی دیگه مونده <span>♡</span>';
      if (giftHelp) giftHelp.textContent = 'آفرین! دو بار دیگه لمسش کن';
      return;
    }
    if (giftTaps === 2) {
      if (giftInstruction) giftInstruction.innerHTML = 'فقط یک ضربه‌ی دیگه <span>♡</span>';
      if (giftHelp) giftHelp.textContent = 'فقط یکی مونده…';
      return;
    }

    giftOpened = true;
    giftArea.classList.add('is-open');
    giftButton.disabled = true;
    giftButton.setAttribute('aria-label', 'جعبه باز شد: I LOVE YOU');
    if (giftInstruction) giftInstruction.textContent = 'این سورپرایز برای توئه ♡';
    if (giftHelp) giftHelp.textContent = 'از ته قلبم، فقط برای تو…';
    window.setTimeout(() => {
      if (loveReveal) loveReveal.hidden = false;
      burstHearts(heartBurst, 88);
    }, 350);
  }
  giftButton?.addEventListener('click', handleGiftTap);

  // ---------- Four hidden surprises and unlock progress. ----------
  const completedSurprises = new Set();
  const progressCount = byId('surpriseProgressCount');
  const progressBar = byId('surpriseProgressBar');
  const progressHint = byId('surpriseProgressHint');
  const finaleButton = byId('finaleButton');
  const finaleUnlockCopy = byId('finaleUnlockCopy');
  const finaleLockIcon = byId('finaleLockIcon');
  const persianDigits = ['۰', '۱', '۲', '۳', '۴'];

  function markSurpriseComplete(key) {
    if (completedSurprises.has(key)) return;
    completedSurprises.add(key);
    const count = completedSurprises.size;
    if (progressCount) progressCount.textContent = `${persianDigits[count]} از ۴`;
    if (progressBar) progressBar.style.width = `${(count / 4) * 100}%`;
    const card = document.querySelector(`[data-surprise-card="${key}"]`);
    card?.classList.add('is-discovered');

    if (count === 4) {
      if (progressHint) progressHint.textContent = 'همه‌ی سوپرایزها رو پیدا کردی! آخرین راز آماده‌ست. ♡';
      if (finaleButton) {
        finaleButton.disabled = false;
        finaleButton.innerHTML = '<span class="finale-button-icon">✧</span> باز کردن آخرین سوپرایز <span class="finale-button-heart">♡</span>';
      }
      if (finaleUnlockCopy) finaleUnlockCopy.textContent = 'چهار سوپرایز رو پیدا کردی؛ حالا آخرین پیام فقط برای توئه.';
      finaleLockIcon?.classList.add('is-unlocked');
    } else if (progressHint) {
      progressHint.textContent = `آفرین! ${persianDigits[count]} سوپرایز از ۴ تا رو پیدا کردی. ادامه بده ♡`;
    }
  }

  // 1) Mystery gift box.
  const mysteryGiftButton = byId('mysteryGiftButton');
  const mysteryGiftMessage = byId('mysteryGiftMessage');
  mysteryGiftButton?.addEventListener('click', () => {
    if (mysteryGiftButton.classList.contains('is-open')) return;
    mysteryGiftButton.classList.add('is-open');
    mysteryGiftButton.setAttribute('aria-expanded', 'true');
    mysteryGiftButton.disabled = true;
    if (mysteryGiftMessage) mysteryGiftMessage.hidden = false;
    const card = mysteryGiftButton.closest('.surprise-card');
    burstHearts(card, 32);
    byId('mysteryGiftAction')?.replaceChildren(document.createTextNode('کادوت باز شد ♡'));
    markSurpriseComplete('gift');
  });

  // 2) Message in a bottle.
  const bottleButton = byId('bottleButton');
  const bottleMessage = byId('bottleMessage');
  bottleButton?.addEventListener('click', () => {
    if (bottleButton.classList.contains('is-open')) return;
    bottleButton.classList.add('is-open');
    bottleButton.setAttribute('aria-expanded', 'true');
    bottleButton.disabled = true;
    if (bottleMessage) bottleMessage.hidden = false;
    byId('bottleAction')?.replaceChildren(document.createTextNode('پیامت رسید ♡'));
    burstHearts(bottleButton.closest('.surprise-card'), 24);
    markSurpriseComplete('bottle');
  });

  // 3) Blooming flower.
  const flowerButton = byId('flowerButton');
  const flowerMessage = byId('flowerMessage');
  flowerButton?.addEventListener('click', () => {
    if (flowerButton.classList.contains('is-bloomed')) return;
    flowerButton.classList.add('is-bloomed');
    flowerButton.setAttribute('aria-expanded', 'true');
    flowerButton.disabled = true;
    if (flowerMessage) flowerMessage.hidden = false;
    byId('flowerAction')?.replaceChildren(document.createTextNode('این گل برای تو شکفت ♡'));
    burstHearts(flowerButton.closest('.surprise-card'), 26);
    markSurpriseComplete('flower');
  });

  // 4) Scratch card: canvas uses pointer events, so both mouse and touch work.
  const scratchCard = byId('scratchCard');
  const scratchCanvas = byId('scratchCanvas');
  const scratchHint = byId('scratchHint');
  const scratchFallback = byId('scratchFallback');
  const scratchFallbackButton = byId('scratchFallbackButton');
  let scratchContext = null;
  let isScratching = false;
  let scratchComplete = false;
  let lastScratchPoint = null;
  let scratchCheckCounter = 0;

  function drawScratchSurface() {
    if (!scratchCanvas || !scratchCard) return;
    const rect = scratchCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scratchCanvas.width = Math.round(rect.width * dpr);
    scratchCanvas.height = Math.round(rect.height * dpr);
    scratchContext = scratchCanvas.getContext('2d', { willReadFrequently: true });
    if (!scratchContext) {
      if (scratchFallback) scratchFallback.hidden = false;
      return;
    }
    scratchContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    const width = rect.width;
    const height = rect.height;
    scratchContext.globalCompositeOperation = 'source-over';
    scratchContext.clearRect(0, 0, width, height);

    // Pearlescent lavender foil with a soft diagonal metallic sheen.
    const gradient = scratchContext.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#fff8ff');
    gradient.addColorStop(.16, '#e7ccf5');
    gradient.addColorStop(.34, '#ba91db');
    gradient.addColorStop(.51, '#f4dff8');
    gradient.addColorStop(.72, '#a97bc9');
    gradient.addColorStop(.88, '#dfb9eb');
    gradient.addColorStop(1, '#fff5ff');
    scratchContext.fillStyle = gradient;
    scratchContext.fillRect(0, 0, width, height);

    const sheen = scratchContext.createLinearGradient(0, height, width, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(.44, 'rgba(255,255,255,.32)');
    sheen.addColorStop(.52, 'rgba(255,255,255,.72)');
    sheen.addColorStop(.62, 'rgba(255,255,255,.12)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    scratchContext.fillStyle = sheen;
    scratchContext.fillRect(0, 0, width, height);

    // Fine pearlescent speckles and tiny four-point stars.
    for (let i = 0; i < 95; i += 1) {
      const x = (i * 47.7) % width;
      const y = (i * 31.9 + (i % 7) * 11) % height;
      const radius = i % 9 === 0 ? 1.8 : .7 + (i % 4) * .22;
      scratchContext.beginPath();
      scratchContext.arc(x, y, radius, 0, Math.PI * 2);
      scratchContext.fillStyle = i % 3 === 0 ? 'rgba(255,250,255,.82)' : 'rgba(255,235,255,.38)';
      scratchContext.fill();
    }

    // Double engraved border and ornamental corner flourishes.
    scratchContext.strokeStyle = 'rgba(255,247,255,.88)';
    scratchContext.lineWidth = 1.4;
    scratchContext.strokeRect(7, 7, width - 14, height - 14);
    scratchContext.strokeStyle = 'rgba(255,225,171,.88)';
    scratchContext.lineWidth = 1;
    scratchContext.strokeRect(12, 12, width - 24, height - 24);
    scratchContext.strokeStyle = 'rgba(255,255,255,.72)';
    scratchContext.lineWidth = 2;
    [[20,20,1,1],[width-20,20,-1,1],[20,height-20,1,-1],[width-20,height-20,-1,-1]].forEach(([x,y,sx,sy]) => {
      scratchContext.beginPath();
      scratchContext.moveTo(x, y + sy * 15);
      scratchContext.quadraticCurveTo(x, y, x + sx * 15, y);
      scratchContext.stroke();
    });

    // Center seal and message printed on the foil.
    scratchContext.textAlign = 'center';
    scratchContext.textBaseline = 'middle';
    scratchContext.shadowColor = 'rgba(112,65,147,.42)';
    scratchContext.shadowBlur = 9;
    scratchContext.fillStyle = 'rgba(255,250,255,.98)';
    scratchContext.font = '25px Georgia, serif';
    scratchContext.fillText('♡   ✧   ♡', width / 2, height / 2 - 28);
    scratchContext.shadowBlur = 0;
    scratchContext.fillStyle = 'rgba(255,255,255,.98)';
    scratchContext.font = '700 15px "Vazirmatn", Tahoma, sans-serif';
    scratchContext.fillText('یه راز برای تو', width / 2, height / 2 + 4);
    scratchContext.fillStyle = 'rgba(255,248,255,.94)';
    scratchContext.font = '12px "Vazirmatn", Tahoma, sans-serif';
    scratchContext.fillText('با انگشت یا موس روی کارت بکش', width / 2, height / 2 + 31);

    // Little foil hearts at both ends.
    scratchContext.fillStyle = 'rgba(255,244,255,.92)';
    scratchContext.font = '17px Georgia, serif';
    scratchContext.fillText('♡', 30, height / 2);
    scratchContext.fillText('♡', width - 30, height / 2);
  }

  function getScratchPoint(event) {
    const rect = scratchCanvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function revealScratchCard() {
    if (scratchComplete) return;
    scratchComplete = true;
    isScratching = false;
    scratchCanvas?.classList.add('is-cleared');
    if (scratchHint) scratchHint.textContent = 'پیام مخفیت پیدا شد! ♡';
    scratchCard?.classList.add('is-revealed');
    if (scratchCanvas) {
      scratchCanvas.style.opacity = '0';
      window.setTimeout(() => { scratchCanvas.hidden = true; }, 550);
    }
    burstHearts(scratchCard, 30);
    markSurpriseComplete('scratch');
  }

  function checkScratchProgress() {
    if (!scratchCanvas || !scratchContext || scratchComplete) return;
    try {
      const width = scratchCanvas.width;
      const height = scratchCanvas.height;
      const pixels = scratchContext.getImageData(0, 0, width, height).data;
      const stride = 16;
      let total = 0;
      let cleared = 0;
      for (let i = 3; i < pixels.length; i += stride * 4) {
        total += 1;
        if (pixels[i] < 80) cleared += 1;
      }
      if (total && cleared / total > 0.34) revealScratchCard();
    } catch (error) {
      // If pixel inspection is unavailable, the explicit fallback button remains usable.
      if (scratchFallback) scratchFallback.hidden = false;
    }
  }

  if (scratchCanvas) {
    drawScratchSurface();
    window.addEventListener('resize', () => {
      if (!scratchComplete) drawScratchSurface();
    }, { passive: true });

    scratchCanvas.addEventListener('pointerdown', (event) => {
      if (scratchComplete) return;
      event.preventDefault();
      isScratching = true;
      lastScratchPoint = getScratchPoint(event);
      scratchCanvas.setPointerCapture?.(event.pointerId);
      scratchContext.globalCompositeOperation = 'destination-out';
      scratchContext.lineWidth = 38;
      scratchContext.lineCap = 'round';
      scratchContext.lineJoin = 'round';
      scratchContext.beginPath();
      scratchContext.arc(lastScratchPoint.x, lastScratchPoint.y, 19, 0, Math.PI * 2);
      scratchContext.fill();
      checkScratchProgress();
    });

    scratchCanvas.addEventListener('pointermove', (event) => {
      if (!isScratching || scratchComplete) return;
      event.preventDefault();
      const point = getScratchPoint(event);
      scratchContext.globalCompositeOperation = 'destination-out';
      scratchContext.lineWidth = 38;
      scratchContext.lineCap = 'round';
      scratchContext.lineJoin = 'round';
      scratchContext.beginPath();
      scratchContext.moveTo(lastScratchPoint.x, lastScratchPoint.y);
      scratchContext.lineTo(point.x, point.y);
      scratchContext.stroke();
      lastScratchPoint = point;
      scratchCheckCounter += 1;
      if (scratchCheckCounter % 4 === 0) checkScratchProgress();
    });

    const finishScratch = () => {
      if (!isScratching) return;
      isScratching = false;
      checkScratchProgress();
    };
    scratchCanvas.addEventListener('pointerup', finishScratch);
    scratchCanvas.addEventListener('pointercancel', finishScratch);
    scratchCanvas.addEventListener('lostpointercapture', finishScratch);
  }

  scratchFallbackButton?.addEventListener('click', revealScratchCard);

  // ---------- Magical night mode with a saved preference when storage is available. ----------
  const nightModeToggle = byId('nightModeToggle');
  const nightModeLabel = byId('nightModeLabel');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function setNightMode(enabled, save = true) {
    document.body.classList.toggle('night-mode', enabled);
    nightModeToggle?.setAttribute('aria-pressed', String(enabled));
    if (nightModeLabel) nightModeLabel.textContent = enabled ? 'حالت روز' : 'حالت شب';
    const icon = nightModeToggle?.querySelector('.theme-toggle-icon');
    if (icon) icon.textContent = enabled ? '☀' : '☾';
    if (themeColor) themeColor.content = enabled ? '#211832' : '#9b78bd';
    if (save) {
      try { localStorage.setItem('romina-night-mode', enabled ? 'on' : 'off'); } catch (error) { /* storage may be disabled */ }
    }
  }

  let savedNightMode = false;
  try { savedNightMode = localStorage.getItem('romina-night-mode') === 'on'; } catch (error) { /* storage may be disabled */ }
  setNightMode(savedNightMode, false);
  nightModeToggle?.addEventListener('click', () => {
    setNightMode(!document.body.classList.contains('night-mode'));
  });

  // ---------- Last surprise: unlock after all four hidden surprises are found. ----------
  const finaleOverlay = byId('finaleOverlay');
  const finaleClose = byId('closeFinale');
  const finaleParticles = byId('finaleParticles');
  const finaleMusicHint = byId('finaleMusicHint');
  let lastFocusedElement = null;

  function createFinaleStarsAndHearts() {
    if (!finaleParticles) return;
    finaleParticles.replaceChildren();
    const total = 95;
    const symbols = ['♡', '♥', '✧', '✦', '❤'];
    for (let i = 0; i < total; i += 1) {
      const particle = document.createElement('span');
      particle.className = 'finale-particle';
      particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.setProperty('--delay', `${Math.random() * 2.8}s`);
      particle.style.setProperty('--duration', `${prefersReducedMotion ? 2 : 3.2 + Math.random() * 4.5}s`);
      particle.style.setProperty('--size', `${12 + Math.random() * 25}px`);
      particle.style.setProperty('--drift', `${Math.round(Math.random() * 130 - 65)}px`);
      finaleParticles.appendChild(particle);
    }
  }

  async function openFinale() {
    if (!finaleButton || finaleButton.disabled || !finaleOverlay) return;
    lastFocusedElement = document.activeElement;
    finaleOverlay.hidden = false;
    document.body.classList.add('finale-open');
    createFinaleStarsAndHearts();
    finaleClose?.focus();
    if (music?.src || music?.currentSrc || music?.querySelector('source')) {
      const played = await startMusic();
      if (finaleMusicHint) finaleMusicHint.textContent = played ? 'این لحظه رو با آهنگ دلخواهت به خاطر بسپار ♡' : 'برای پخش آهنگ، دکمه پخش بالای صفحه رو بزن.';
    } else if (finaleMusicHint) {
      finaleMusicHint.textContent = 'اگه دوست داری، آهنگ دلخواهت رو از بالای صفحه انتخاب کن؛ این لحظه برای توئه. ♡';
    }
  }

  function closeFinale() {
    if (!finaleOverlay) return;
    finaleOverlay.hidden = true;
    document.body.classList.remove('finale-open');
    if (finaleParticles) finaleParticles.replaceChildren();
    lastFocusedElement?.focus?.();
  }

  finaleButton?.addEventListener('click', openFinale);
  finaleClose?.addEventListener('click', closeFinale);
  finaleOverlay?.addEventListener('click', (event) => {
    if (event.target === finaleOverlay) closeFinale();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && finaleOverlay && !finaleOverlay.hidden) closeFinale();
  });

  window.addEventListener('beforeunload', () => {
    if (selectedAudioUrl) URL.revokeObjectURL(selectedAudioUrl);
  });
})();
