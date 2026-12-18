/* ============================================================
   LEADERSEDUTOUR — Winter Elegance Christmas Seasonal Effects
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  if (!document.body || !document.body.classList.contains('christmas-theme')) {
    return;
  }

  const BANNER_DISMISSED_KEY = 'xmas_banner_dismissed';
  const SNOW_ENABLED_KEY = 'xmas_snow_enabled';

  // ===== HOLIDAY BANNER HEIGHT SYNC & DISMISS =====
  const banner = document.getElementById('christmasBanner');
  const bannerCloseBtn = document.getElementById('xmasBannerClose');

  const syncBannerHeight = () => {
    if (!banner || document.body.classList.contains('xmas-banner-dismissed')) {
      document.body.style.setProperty('--xmas-banner-h', '0px');
      return;
    }
    const h = banner.offsetHeight || 42;
    document.body.style.setProperty('--xmas-banner-h', `${h}px`);
  };

  let isDismissed = false;
  try {
    isDismissed = sessionStorage.getItem(BANNER_DISMISSED_KEY) === '1';
  } catch {
    isDismissed = false;
  }

  if (isDismissed) {
    document.body.classList.add('xmas-banner-dismissed');
    document.body.style.setProperty('--xmas-banner-h', '0px');
  } else {
    syncBannerHeight();
  }

  if (bannerCloseBtn) {
    bannerCloseBtn.addEventListener('click', () => {
      document.body.classList.add('xmas-banner-dismissed');
      document.body.style.setProperty('--xmas-banner-h', '0px');
      try {
        sessionStorage.setItem(BANNER_DISMISSED_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    });
  }

  window.addEventListener('resize', syncBannerHeight);

  // ===== NAVBAR FAIRY-LIGHT GARLAND =====
  const lightsEl = document.getElementById('xmasLights');
  if (lightsEl) {
    lightsEl.innerHTML = '';
    for (let i = 0; i < 18; i++) {
      const bulb = document.createElement('span');
      bulb.className = 'xmas-bulb';
      bulb.style.animationDelay = `${(i % 6) * 0.45}s`;
      lightsEl.appendChild(bulb);
    }
  }

  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // ===== ENTRANCE HOLIDAY BELL -> UNWRAPPING GIFT BOX -> CARD =====
  const giftOverlay = document.getElementById('xmasGiftOverlay');
  const giftBox = document.getElementById('xmasGiftBox');
  const overlayCloseBtn = document.getElementById('xmasOverlayClose');
  const overlayContinueBtn = document.getElementById('xmasOverlayContinue');
  const replayBtn = document.getElementById('xmasReplayBtn');

  let stageTimers = [];

  const clearStageTimers = () => {
    while (stageTimers.length) {
      clearTimeout(stageTimers.pop());
    }
  };

  const setGiftStage = (stage) => {
    if (giftOverlay) {
      giftOverlay.setAttribute('data-stage', stage);
    }
  };

  const closeGiftOverlay = () => {
    clearStageTimers();
    if (!giftOverlay) return;
    giftOverlay.classList.remove('is-open');
    giftOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const triggerUnwrapToCard = () => {
    if (!giftOverlay) return;
    clearStageTimers();
    setGiftStage('unwrap');
    stageTimers.push(setTimeout(() => {
      setGiftStage('card');
    }, 800));
  };

  const playGiftSequence = () => {
    if (!giftOverlay) return;
    clearStageTimers();
    giftOverlay.classList.add('is-open');
    giftOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (prefersReducedMotion) {
      setGiftStage('card');
      return;
    }

    setGiftStage('bell');
    stageTimers.push(setTimeout(() => setGiftStage('box'), 1500));
    stageTimers.push(setTimeout(() => setGiftStage('unwrap'), 2350));
    stageTimers.push(setTimeout(() => setGiftStage('card'), 3150));
  };

  if (giftOverlay) {
    if (giftBox) {
      giftBox.addEventListener('click', () => {
        if (giftOverlay.getAttribute('data-stage') === 'box') {
          triggerUnwrapToCard();
        }
      });
      giftBox.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && giftOverlay.getAttribute('data-stage') === 'box') {
          e.preventDefault();
          triggerUnwrapToCard();
        }
      });
    }

    if (overlayCloseBtn) overlayCloseBtn.addEventListener('click', closeGiftOverlay);
    if (overlayContinueBtn) overlayContinueBtn.addEventListener('click', closeGiftOverlay);

    giftOverlay.addEventListener('click', (e) => {
      if (e.target === giftOverlay) {
        closeGiftOverlay();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && giftOverlay.classList.contains('is-open')) {
        closeGiftOverlay();
      }
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', playGiftSequence);
    }

    playGiftSequence();
  }

  // ===== AMBIENT SNOWFALL CANVAS =====
  const canvas = document.getElementById('christmasSnowCanvas');
  const snowToggleBtn = document.getElementById('snowToggleBtn');

  if (!canvas || typeof canvas.getContext !== 'function') {
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let snowEnabled = !prefersReducedMotion;
  try {
    const savedSnow = sessionStorage.getItem(SNOW_ENABLED_KEY);
    if (savedSnow === '0') snowEnabled = false;
    else if (savedSnow === '1') snowEnabled = true;
  } catch {
    // Ignore storage errors
  }

  let flakes = [];
  let rafId = null;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  const createFlakes = () => {
    const count = window.innerWidth >= 768 ? 52 : 26;
    const width = canvas.width || window.innerWidth || 1200;
    const height = canvas.height || window.innerHeight || 800;
    flakes = [];

    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.4 + Math.random() * 2.6,
        speedY: 0.45 + Math.random() * 0.9,
        swayAmp: 0.3 + Math.random() * 0.7,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.25 + Math.random() * 0.5,
        gold: Math.random() < 0.18
      });
    }
  };

  const clearCanvas = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const renderFrame = () => {
    if (!snowEnabled) {
      rafId = null;
      return;
    }

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.speedY;
      f.phase += f.swayFreq;
      f.x += Math.sin(f.phase) * f.swayAmp;

      if (f.y - f.r > height) {
        f.y = -f.r * 2;
        f.x = Math.random() * width;
      }
      if (f.x - f.r > width) {
        f.x = -f.r;
      } else if (f.x + f.r < 0) {
        f.x = width + f.r;
      }

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.gold
        ? `rgba(255, 209, 102, ${(f.opacity * 0.85).toFixed(2)})`
        : `rgba(255, 255, 255, ${f.opacity.toFixed(2)})`;
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(renderFrame);
  };

  const startSnow = () => {
    if (rafId !== null) return;
    if (flakes.length === 0) createFlakes();
    rafId = window.requestAnimationFrame(renderFrame);
  };

  const stopSnow = () => {
    if (rafId !== null && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearCanvas();
  };

  const updateToggleUI = () => {
    if (!snowToggleBtn) return;
    snowToggleBtn.setAttribute('aria-pressed', snowEnabled ? 'true' : 'false');
    snowToggleBtn.classList.toggle('is-off', !snowEnabled);
    const labelEl = snowToggleBtn.querySelector('.xmas-snow-label');
    if (labelEl) {
      labelEl.textContent = snowEnabled ? 'Snow: On' : 'Snow: Off';
    }
  };

  if (snowToggleBtn) {
    snowToggleBtn.addEventListener('click', () => {
      snowEnabled = !snowEnabled;
      try {
        sessionStorage.setItem(SNOW_ENABLED_KEY, snowEnabled ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      updateToggleUI();
      if (snowEnabled) {
        startSnow();
      } else {
        stopSnow();
      }
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId !== null && window.cancelAnimationFrame) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (snowEnabled) {
      startSnow();
    }
  });

  window.addEventListener('resize', () => {
    resizeCanvas();
    createFlakes();
  });

  resizeCanvas();
  createFlakes();
  updateToggleUI();
  if (snowEnabled) {
    startSnow();
  }
});
