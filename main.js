// Entry point — charge les scripts selon la page courante

(function () {
  const page = document.body.dataset.page;

  if (page === 'home') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/gh/nslt-studio/encorps@main/home.js';
    script.defer = true;
    document.head.appendChild(script);
  }
})();
