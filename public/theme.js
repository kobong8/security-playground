try {
  const preference = localStorage.getItem('security-playground-theme')
  if (preference === 'light' || preference === 'dark') document.documentElement.dataset.theme = preference
} catch { /* Follow the system preference if storage is unavailable. */ }
