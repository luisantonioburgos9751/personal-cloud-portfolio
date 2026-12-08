
(() => {
  'use strict';

  const home = document.querySelector('#home-page');
  const projects = document.querySelector('#projects-page');
  const caseStudy = document.querySelector('#case-page');

  const pages = { home, projects, case: caseStudy };

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const steps = [
    {
      title: 'The visitor requests the website',
      description: "The browser connects to the portfolio's CloudFront URL using HTTPS.",
      active: ['browser', 'cloudfront'],
      edges: ['first']
    },
    {
      title: 'CloudFront checks its cache',
      description: 'CloudFront serves a cached response when possible. A cache miss requires an origin request.',
      active: ['cloudfront'],
      edges: []
    },
    {
      title: 'CloudFront requests the origin object',
      description: 'Origin Access Control signs the request to the private S3 bucket with SigV4. Anonymous direct S3 access remains blocked.',
      active: ['cloudfront', 's3'],
      edges: ['second']
    },
    {
      title: 'Amazon S3 returns the file',
      description: 'For an authorized origin request, S3 returns the static website object to CloudFront.',
      active: ['cloudfront', 's3'],
      edges: ['second']
    },
    {
      title: 'The page reaches the browser',
      description: 'CloudFront delivers the response to the visitor over HTTPS. The infrastructure and deployment tools do not sit in the visitor request path.',
      active: ['browser', 'cloudfront'],
      edges: ['first']
    }
  ];

  let stepIndex = 0;
  let playing = null;

  const countEl = document.querySelector('#arch-count');
  const titleEl = document.querySelector('#arch-step-title');
  const descriptionEl = document.querySelector('#arch-step-description');
  const playEl = document.querySelector('#arch-play');

  function stopPlayback() {
    if (playing !== null) {
      window.clearInterval(playing);
    }

    playing = null;
    playEl.textContent = 'Play sequence';
  }

  function showStep(next) {
    stepIndex = (next + steps.length) % steps.length;

    const s = steps[stepIndex];

    countEl.textContent = `Step ${stepIndex + 1} of ${steps.length}`;
    titleEl.textContent = s.title;
    descriptionEl.textContent = s.description;

    document.querySelectorAll('[data-arch]').forEach(el => {
      el.classList.toggle(
        'active',
        s.active.includes(el.dataset.arch)
      );
    });

    document.querySelectorAll('[data-edge]').forEach(el => {
      el.classList.toggle(
        'active',
        s.edges.includes(el.dataset.edge)
      );
    });

    document.querySelectorAll('[data-step]').forEach(el => {
      if (Number(el.dataset.step) === stepIndex) {
        el.setAttribute('aria-current', 'step');
      } else {
        el.removeAttribute('aria-current');
      }
    });
  }

  function scrollTop() {
    window.scrollTo({
      top: 0,
      behavior: 'auto'
    });
  }

  function route() {
    stopPlayback();

    const routeName = decodeURIComponent(
      location.hash.replace(/^#/, '')
    ) || 'home';

    let view = 'home';

    if (routeName === 'projects') {
      view = 'projects';
    } else if (routeName === 'case-study') {
      view = 'case';
    }

    Object.entries(pages).forEach(([key, el]) => {
      el.hidden = key !== view;
    });

    document.querySelectorAll('[data-nav]').forEach(el => {
      const section = el.dataset.nav;

      const active =
        (section === 'projects' && view === 'projects') ||
        (section === 'home' &&
          view === 'home' &&
          !['about', 'skills', 'contact'].includes(routeName)) ||
        (section === routeName && view === 'home');

      if (active) {
        el.setAttribute('aria-current', 'page');
      } else {
        el.removeAttribute('aria-current');
      }
    });

    if (view === 'case') {
      showStep(0);
    }

    if (
      view === 'home' &&
      ['about', 'skills', 'contact', 'selected-work'].includes(routeName)
    ) {
      // Go directly to the requested section without jumping to the top.
      requestAnimationFrame(() => {
        document.getElementById(routeName)?.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      });
    } else {
      scrollTop();
    }
  }

  document.querySelector('#arch-back').addEventListener(
    'click',
    () => {
      stopPlayback();
      showStep(stepIndex - 1);
    }
  );

  document.querySelector('#arch-next').addEventListener(
    'click',
    () => {
      stopPlayback();
      showStep(stepIndex + 1);
    }
  );

  document.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => {
      stopPlayback();
      showStep(Number(button.dataset.step));
    });
  });

  playEl.addEventListener('click', () => {
    if (playing !== null) {
      stopPlayback();
      return;
    }

    showStep(0);
    playEl.textContent = 'Pause';

    playing = window.setInterval(() => {
      if (stepIndex >= steps.length - 1) {
        stopPlayback();
      } else {
        showStep(stepIndex + 1);
      }
    }, 2300);
  });

  const art = document.querySelector('.hero-art');
  const inner = document.querySelector('.hero-art-inner');
  const precisePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
  ).matches;
  // Activate 3D interaction only with a precise pointer (mouse).
  if (art && inner && !reduceMotion && precisePointer) {
    art.addEventListener('pointermove', event => {
      const rect = art.getBoundingClientRect();

      const yaw =
        ((event.clientX - rect.left) / rect.width - 0.5) * 8;

      const pitch =
        -((event.clientY - rect.top) / rect.height - 0.5) * 6;

      inner.style.setProperty('--ry', `${yaw.toFixed(2)}deg`);
      inner.style.setProperty('--rx', `${pitch.toFixed(2)}deg`);
    });

    art.addEventListener('pointerleave', () => {
      inner.style.setProperty('--ry', '0deg');
      inner.style.setProperty('--rx', '0deg');
    });
  }
  // Do not transform the artwork while the user swipes on a touchscreen.
  if (art && inner && !reduceMotion && precisePointer) {
    art.addEventListener('pointermove', event => {
      const rect = art.getBoundingClientRect();

      const yaw =
        ((event.clientX - rect.left) / rect.width - 0.5) * 8;

      const pitch =
        -((event.clientY - rect.top) / rect.height - 0.5) * 6;

      inner.style.setProperty('--ry', `${yaw.toFixed(2)}deg`);
      inner.style.setProperty('--rx', `${pitch.toFixed(2)}deg`);
    });

    art.addEventListener('pointerleave', () => {
      inner.style.setProperty('--ry', '0deg');
      inner.style.setProperty('--rx', '0deg');
    });
  }


  // Global scroll reveal animation.
  // Only runs when motion is allowed.

  if (
    !reduceMotion &&
    'IntersectionObserver' in window
  ) {
    const revealSelectors = [
      '.section-intro',
      '.project-spotlight',
      '.about-title-col',
      '.about-copy p',
      '.focus-heading',
      '.focus-feature',
      '.contact-layout',
      '.projects-header',
      '.catalog-item',
      '.case-header',
      '.arch-intro',
      '.arch-frame',
      '.case-section .case-two-col'
    ];

    const elements = document.querySelectorAll(
      revealSelectors.join(', ')
    );

    elements.forEach(element => {
      element.classList.add('reveal-item');
    });

    
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          entry.target.classList.toggle(
            'is-visible',
            entry.isIntersecting
          );
        });
      },
      {
        // Low threshold works for tall content on narrow mobile screens.
        threshold: 0.01,
        rootMargin: '0px 0px -5% 0px'
      }
    );

    elements.forEach(element => {
      observer.observe(element);
    });

    document.documentElement.classList.add(
      'has-reveal'
    );
  }

  window.addEventListener('hashchange', route);

  route();
})();
