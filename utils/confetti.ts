import confetti from 'canvas-confetti';

export const triggerConfetti = (type: 'like' | 'superlike' | 'nope' = 'like') => {
  const duration = 2000;
  const colors = type === 'superlike' 
    ? ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'] // Blue, purple, pink, orange
    : type === 'like'
    ? ['#10b981', '#34d399', '#6ee7b7'] // Green shades
    : ['#ef4444', '#f87171']; // Red shades

  const count = type === 'superlike' ? 200 : type === 'like' ? 100 : 50;

  confetti({
    particleCount: count,
    angle: 60,
    spread: 55,
    origin: { x: 0 },
    colors: colors,
  });

  confetti({
    particleCount: count,
    angle: 120,
    spread: 55,
    origin: { x: 1 },
    colors: colors,
  });

  // Center burst for superlike
  if (type === 'superlike') {
    setTimeout(() => {
      confetti({
        particleCount: 100,
        startVelocity: 30,
        spread: 360,
        origin: { x: 0.5, y: 0.5 },
        colors: colors,
      });
    }, 300);
  }
};

export const triggerFireworks = () => {
  const duration = 3000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

  function randomInRange(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      colors: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'],
    });
    
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      colors: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'],
    });
  }, 250);
};

