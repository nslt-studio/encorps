export function init() {

  // --- LOADER ---
  const loader      = document.querySelector('.loader');
  const loaderInner = loader.querySelector('.loader-inner');

  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    loaderInner.classList.add('fade-out');
    document.body.style.overflow = '';
  }, 1250);

  setTimeout(() => {
    loader.style.display = 'none';
  }, 2500);


  // --- SCROLL PROGRESS ---
  const container = document.getElementById('scroll-container');
  const progress  = document.getElementById('progress');

  container.addEventListener('scroll', () => {
    const scrollTop = container.scrollTop;
    const maxScroll = container.scrollHeight - container.clientHeight;
    const pct = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
    progress.textContent = pct.toFixed(1) + '%';
  });


  // --- BACKGROUND + FADE-IN SECTIONS ---
  const vertBg           = document.querySelector('.vert-bg.animated');
  const bgSections       = container.querySelectorAll('.section');
  const visibilityTimers = new Map();

  const getInner = sec => sec.querySelector(':scope > div');

  function updateHeight(sec) {
    const inner = getInner(sec);
    if (!inner) return;
    vertBg.style.height = `${inner.offsetHeight + 120}px`;
  }

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const sec = entry.target;

      if (entry.isIntersecting) {
        updateHeight(sec);
        const timer = setTimeout(() => sec.classList.add('visible'), 150);
        visibilityTimers.set(sec, timer);
      } else {
        const t = visibilityTimers.get(sec);
        if (t) clearTimeout(t);
        visibilityTimers.delete(sec);
        sec.classList.remove('visible');
      }
    });
  }, { root: container, rootMargin: '0px', threshold: 0.5 });

  bgSections.forEach(sec => {
    sec.classList.remove('visible');
    obs.observe(sec);
  });

  window.addEventListener('load', () => {
    for (const sec of bgSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top >= 0 && rect.top < window.innerHeight) {
        updateHeight(sec);
        sec.classList.add('visible');
        break;
      }
    }
  });


  // --- INFO PANEL + COST MODALS ---
  const infoBtn     = document.querySelector('.nav-button[data-nav="info"]');
  const infoPanel   = document.querySelector('.info');
  const costButtons = document.querySelectorAll('.cost-button[data-cost]');
  const costModals  = document.querySelectorAll('.cost-modal[data-modal]');

  const labelInfo  = infoBtn.textContent;
  const labelClose = 'Fermer';
  let activeEl = null;

  function openEl(el) {
    activeEl = el;
    el.classList.add('open');
    if (el === infoPanel) infoBtn.textContent = labelClose;
    document.addEventListener('click', onOutsideClick);
    document.addEventListener('keydown', onEsc);
  }

  function closeEl() {
    if (!activeEl) return;
    activeEl.classList.remove('open');
    if (activeEl === infoPanel) infoBtn.textContent = labelInfo;
    document.removeEventListener('click', onOutsideClick);
    document.removeEventListener('keydown', onEsc);
    activeEl = null;
  }

  function toggleEl(el) {
    activeEl === el ? closeEl() : (closeEl(), openEl(el));
  }

  function onOutsideClick(e) {
    const clickedInside  = activeEl && activeEl.contains(e.target);
    const clickedCostBtn = [...costButtons].some(b => b.contains(e.target));
    const clickedInfoBtn = infoBtn.contains(e.target);
    if (!clickedInside && !clickedCostBtn && !clickedInfoBtn) closeEl();
  }

  function onEsc(e) {
    if (e.key === 'Escape') closeEl();
  }

  infoBtn.addEventListener('click', e => {
    e.stopPropagation();
    toggleEl(infoPanel);
  });

  costButtons.forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const modal = document.querySelector(`.cost-modal[data-modal="${btn.dataset.cost}"]`);
      if (modal) toggleEl(modal);
    });
  });

  costModals.forEach(modal => {
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', e => { e.stopPropagation(); closeEl(); });
  });

  const infoCloseBtn = infoPanel.querySelector('.info-close');
  if (infoCloseBtn) infoCloseBtn.addEventListener('click', e => { e.stopPropagation(); closeEl(); });


  // --- NAV SCROLL + ACTIVE STATE ---
  const navButtons    = document.querySelectorAll('.nav-button[data-nav]');
  const navSections   = container.querySelectorAll('.section[data-section]');

  function setActiveButton(activeBtn) {
    navButtons.forEach(btn => btn.classList.toggle('active', btn === activeBtn));
  }

  navButtons.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const target = container.querySelector(`.section[data-section="${btn.dataset.nav}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  container.addEventListener('scroll', () => {
    const scrollTop = container.scrollTop;
    const maxScroll = container.scrollHeight - container.clientHeight;
    if (scrollTop === 0 || scrollTop >= maxScroll) setActiveButton(null);
  });

  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const btn = document.querySelector(`.nav-button[data-nav="${entry.target.dataset.section}"]`);
        setActiveButton(btn);
      }
    });
  }, { root: container, threshold: 0.5 });

  navSections.forEach(sec => navObserver.observe(sec));


  // --- MEDIA REVEAL ---
  document.querySelectorAll('img, video').forEach(el => {
    const reveal = () => { el.style.opacity = '1'; };
    if (el.tagName === 'IMG') {
      el.complete ? reveal() : el.addEventListener('load', reveal, { once: true });
    } else {
      el.readyState >= 3 ? reveal() : el.addEventListener('canplay', reveal, { once: true });
    }
  });


  // --- PAGE RELOAD ON BACK/FORWARD CACHE ---
  window.onpageshow = function (event) {
    if (event.persisted) window.location.reload();
  };

}
