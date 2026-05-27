export function preventZoom() {
  document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
    document.body.style.zoom = '1';
  });

  document.addEventListener('gesturechange', (e) => {
    e.preventDefault();
    document.body.style.zoom = '1';
  });

  document.addEventListener('gestureend', (e) => {
    e.preventDefault();
    document.body.style.zoom = '1';
  });

  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      e.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });

  let lastTap = 0;
  document.addEventListener('touchstart', (e) => {
    const now = Date.now();
    if (now - lastTap <= 300) {
      e.preventDefault();
    }
    lastTap = now;
  }, { passive: false });

  document.addEventListener('wheel', (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
    }
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=')) {
      e.preventDefault();
    }
  });

  console.log('✅ Zoom bloqueado: viewport e gestos');
}
