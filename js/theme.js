/*!
 * cb-istp2027 v1.0.0 (https://github.com/ChillibyteUK/cb-istp2027)
 * Copyright 2026 Chillibyte - DS
 * Licensed under GPL-3.0
 */
(function () {
	'use strict';

	/**
	 * Mobile nav toggle. Wires any button with aria-controls pointing at a
	 * .navbar-collapse to show/hide it and keep aria-expanded in sync — this is
	 * the entire replacement for Bootstrap's Collapse component for this use case.
	 */
	function initNavToggle() {
	  document.querySelectorAll('.navbar-toggler[aria-controls]').forEach(toggler => {
	    const target = document.getElementById(toggler.getAttribute('aria-controls'));
	    if (!target) return;
	    toggler.addEventListener('click', () => {
	      const isOpen = target.classList.toggle('is-open');
	      toggler.setAttribute('aria-expanded', String(isOpen));
	    });

	    // Close after choosing a link — expected mobile nav behaviour.
	    target.querySelectorAll('a').forEach(link => {
	      link.addEventListener('click', () => {
	        target.classList.remove('is-open');
	        toggler.setAttribute('aria-expanded', 'false');
	      });
	    });
	  });
	}

	/**
	 * Click-to-open nav dropdowns. Each dropdown-toggle button shows/hides its
	 * linked .dropdown-menu and keeps aria-expanded in sync. Clicking elsewhere,
	 * or pressing Escape, closes whatever is open — this is the entire
	 * replacement for hover-based submenus.
	 */
	function initNavDropdowns() {
	  const toggles = document.querySelectorAll('.dropdown-toggle[aria-controls]');
	  function close(toggle) {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    menu.classList.remove('is-open');
	    toggle.setAttribute('aria-expanded', 'false');
	  }
	  function closeAllExcept(except) {
	    toggles.forEach(toggle => {
	      if (toggle !== except) close(toggle);
	    });
	  }
	  toggles.forEach(toggle => {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    toggle.addEventListener('click', event => {
	      event.stopPropagation();
	      const isOpen = menu.classList.toggle('is-open');
	      toggle.setAttribute('aria-expanded', String(isOpen));
	      closeAllExcept(toggle);
	    });
	  });
	  document.addEventListener('click', event => {
	    if (event.target.closest('.dropdown-menu')) return;
	    closeAllExcept();
	  });
	  document.addEventListener('keydown', event => {
	    if (event.key !== 'Escape') return;
	    const openToggle = Array.from(toggles).find(toggle => toggle.getAttribute('aria-expanded') === 'true');
	    closeAllExcept();
	    if (openToggle) openToggle.focus();
	  });
	}

	/**
	 * Native <dialog> wiring — replaces Bootstrap's Modal component entirely.
	 * showModal()/close() do the heavy lifting (focus trap, Escape-to-close,
	 * ::backdrop); this just connects trigger/close buttons to a target dialog.
	 *
	 * Markup:
	 *   <button data-dialog-target="my-dialog">Open</button>
	 *   <dialog id="my-dialog">
	 *     <button data-dialog-close>Close</button>
	 *     ...
	 *   </dialog>
	 *
	 * A dialog containing <iframe data-src="..."> (click-to-play video embeds)
	 * only loads the iframe when the dialog opens — nothing is fetched or
	 * tracked until asked for — and unloads it again on close, so background
	 * playback stops the moment the modal closes.
	 */
	function initDialogs() {
	  document.querySelectorAll('[data-dialog-target]').forEach(trigger => {
	    const dialog = document.getElementById(trigger.getAttribute('data-dialog-target'));
	    if (!(dialog instanceof HTMLDialogElement)) return;
	    trigger.addEventListener('click', () => {
	      dialog.querySelectorAll('iframe[data-src]').forEach(frame => {
	        if (!frame.getAttribute('src')) frame.setAttribute('src', frame.getAttribute('data-src'));
	      });
	      dialog.showModal();
	    });
	    dialog.querySelectorAll('[data-dialog-close]').forEach(closeBtn => {
	      closeBtn.addEventListener('click', () => dialog.close());
	    });

	    // Click on the backdrop (the dialog element itself, outside its content) closes it.
	    dialog.addEventListener('click', event => {
	      if (event.target === dialog) dialog.close();
	    });

	    // Unload lazy iframes on close — removes the video from the page so
	    // playback (and tracking) stops, ready to load fresh next open.
	    dialog.addEventListener('close', () => {
	      dialog.querySelectorAll('iframe[data-src]').forEach(frame => {
	        frame.removeAttribute('src');
	      });
	    });
	  });
	}

	/**
	 * Smooth scroll via Lenis, synced with GSAP ScrollTrigger through a single
	 * gsap-ticker-driven loop — this sync is the whole point: Lenis on its own
	 * rAF loop leaves ScrollTrigger reading native scroll positions that no
	 * longer match what's on screen, desyncing every scroll-driven trigger on
	 * the page. Self-guarding: no-ops if the Lenis global isn't present;
	 * reduced-motion visitors get native scrolling instead of a hijacked one.
	 */
	function initLenis() {
	  if (typeof window.Lenis === 'undefined') return;
	  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	  const lenis = new window.Lenis({
	    lerp: 0.1
	  });
	  if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
	    try {
	      window.gsap.registerPlugin(window.ScrollTrigger);
	      lenis.on('scroll', window.ScrollTrigger.update);
	      window.gsap.ticker.add(time => {
	        lenis.raf(time * 1000);
	      });
	      window.gsap.ticker.lagSmoothing(0);
	      return;
	    } catch (error) {
	      // Fall through to a standalone rAF loop below.
	    }
	  }
	  function raf(time) {
	    lenis.raf(time);
	    requestAnimationFrame(raf);
	  }
	  requestAnimationFrame(raf);
	}

	/**
	 * Scroll reveals — adds .is-visible to .reveal elements as they enter the
	 * viewport; the animation itself is CSS (src/css/reveal.css).
	 *
	 * Progressive enhancement: the hidden starting state only exists once this
	 * has added .reveal-ready to <html>, so without JS (or with reduced motion,
	 * or no IntersectionObserver) everything is simply visible. Elements already
	 * in view when this runs are shown immediately, in the same task as the class
	 * is added, so they never flash hidden. Never runs in the block editor — that
	 * has its own document and doesn't load theme.min.js.
	 */
	/**
	 * Grids stagger: each child of these lists reveals a beat after the one before
	 * it, in rows of four. Added here, not in the markup, so the render templates
	 * stay plain.
	 */
	const STAGGERED_LISTS = '.people__list, .image-cards__list, .key-facts__list, .latest-news__list, .news-listing__list';
	function staggerGrids() {
	  document.querySelectorAll(STAGGERED_LISTS).forEach(list => {
	    [...list.children].forEach((child, index) => {
	      child.classList.add('reveal');
	      child.style.setProperty('--reveal-delay', `${index % 4 * 0.08}s`);
	    });
	  });
	}
	function initReveal() {
	  staggerGrids();
	  const items = document.querySelectorAll('.reveal');
	  if (!items.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	    return;
	  }
	  const observer = new IntersectionObserver(entries => {
	    entries.forEach(entry => {
	      if (!entry.isIntersecting) return;
	      entry.target.classList.add('is-visible');
	      observer.unobserve(entry.target);
	    });
	  }, {
	    rootMargin: '0px 0px -10% 0px',
	    threshold: 0.1
	  });
	  items.forEach(item => {
	    if (item.getBoundingClientRect().top < window.innerHeight) {
	      item.classList.add('is-visible');
	    } else {
	      observer.observe(item);
	    }
	  });
	  document.documentElement.classList.add('reveal-ready');
	}

	/**
	 * Title & Text Reveal: the "Read more" / "Show less" toggle. Progressive
	 * enhancement — the server renders the hidden content visible and the toggle
	 * hidden, so without JavaScript nothing is lost. This hides the content, shows
	 * the toggle, and flips aria-expanded and the label on click.
	 */
	function initTextReveal() {
	  document.querySelectorAll('.text-reveal').forEach(block => {
	    const toggle = block.querySelector('.text-reveal__toggle');
	    const panel = block.querySelector('.text-reveal__panel');
	    const label = toggle && toggle.querySelector('.text-reveal__toggle-label');
	    if (!toggle || !panel || !label) return;
	    block.classList.add('is-enhanced');
	    panel.hidden = true;
	    toggle.addEventListener('click', () => {
	      const opening = toggle.getAttribute('aria-expanded') !== 'true';
	      toggle.setAttribute('aria-expanded', String(opening));
	      panel.hidden = !opening;
	      label.textContent = opening ? toggle.dataset.less : toggle.dataset.more;
	    });
	  });
	}

	/**
	 * News Listing — Ajax category filters and pagination.
	 *
	 * Progressive enhancement: the filters and page links are real links
	 * (?news_cat=, ?news_page=) that work without JS. This intercepts them, fetches
	 * the same card/pagination markup from the REST endpoint (inc/news.php), swaps
	 * it in, updates the URL, and announces the result count. If the request
	 * fails it falls back to following the link normally.
	 */
	function initNewsListing() {
	  document.querySelectorAll('[data-news-listing]').forEach(root => {
	    const list = root.querySelector('[data-news-list]');
	    const pagination = root.querySelector('[data-news-pagination]');
	    const status = root.querySelector('[data-news-status]');
	    const {
	      endpoint,
	      base,
	      perPage,
	      exclude,
	      excerpt
	    } = root.dataset;
	    let controller;
	    async function load(category, page, push, href) {
	      controller?.abort();
	      controller = new AbortController();
	      const section = root.closest('.news-listing');
	      section?.classList.add('is-loading');
	      const params = new URLSearchParams({
	        category,
	        page,
	        per_page: perPage,
	        exclude,
	        excerpt: excerpt === '1' ? '1' : '0',
	        base
	      });
	      try {
	        const response = await fetch(`${endpoint}?${params}`, {
	          signal: controller.signal
	        });
	        if (!response.ok) throw new Error(response.status);
	        const data = await response.json();
	        list.innerHTML = data.cards || '<li class="news-listing__none">No articles found.</li>';
	        pagination.innerHTML = data.pagination;
	        if (status) status.textContent = data.status;
	        root.querySelectorAll('.news-listing__pill').forEach(pill => {
	          if ((pill.dataset.newsCat || '') === category) {
	            pill.setAttribute('aria-current', 'true');
	          } else {
	            pill.removeAttribute('aria-current');
	          }
	        });
	        if (push) history.pushState({
	          category,
	          page
	        }, '', href);
	        // After paging, bring the top of the listing back into view.
	        if (page > 1 || push) {
	          const top = root.getBoundingClientRect().top;
	          if (top < 0) {
	            window.scrollTo({
	              top: window.scrollY + top - 100,
	              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
	            });
	          }
	        }
	      } catch (error) {
	        if (error.name === 'AbortError') return;
	        window.location.href = href;
	      } finally {
	        section?.classList.remove('is-loading');
	      }
	    }
	    root.addEventListener('click', event => {
	      const link = event.target.closest('[data-news-link]');
	      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
	      event.preventDefault();
	      load(link.dataset.newsCat || '', Number(link.dataset.newsPage) || 1, true, link.href);
	    });
	    window.addEventListener('popstate', () => {
	      const params = new URLSearchParams(window.location.search);
	      load(params.get('news_cat') || '', Number(params.get('news_page')) || 1, false, window.location.href);
	    });
	  });
	}

	/**
	 * Copy-link buttons ([data-copy-link]) — copies the URL and announces it.
	 * Hidden without clipboard support rather than offering a dead button.
	 */
	function initCopyLink() {
	  document.querySelectorAll('[data-copy-link]').forEach(button => {
	    if (!navigator.clipboard) {
	      button.closest('li')?.remove();
	      return;
	    }
	    const status = button.closest('.article__share')?.querySelector('[data-copy-status]');
	    button.addEventListener('click', async () => {
	      try {
	        await navigator.clipboard.writeText(button.dataset.copyLink);
	        if (status) status.textContent = 'Link copied';
	        setTimeout(() => status && (status.textContent = ''), 3000);
	      } catch (e) {
	        if (status) status.textContent = 'Could not copy the link';
	      }
	    });
	  });
	}

	/**
	 * Delegate Notices — "Show all" for long lists.
	 *
	 * Without JS every notice is visible. With it, a list that declares
	 * data-limit shows that many and tucks the rest behind a toggle button
	 * (aria-expanded, controlling the list).
	 */
	function initDelegateNotices() {
	  document.querySelectorAll('.delegate-notices__list[data-limit]').forEach(list => {
	    const limit = Number(list.dataset.limit);
	    const items = [...list.children];
	    const button = list.parentElement.querySelector('.delegate-notices__toggle');
	    if (!button || items.length <= limit) return;
	    const label = button.querySelector('span');
	    const set = open => {
	      items.forEach((item, index) => {
	        item.hidden = !open && index >= limit;
	      });
	      button.setAttribute('aria-expanded', String(open));
	      label.textContent = open ? button.dataset.less : button.dataset.more;
	    };
	    set(false);
	    button.hidden = false;
	    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
	  });
	}

	/**
	 * Programme — day tabs (WAI-ARIA tabs pattern: arrow keys, Home/End).
	 * Without JS every day shows in turn; this reveals the tab row and hides the inactive days.
	 */
	function initProgramme() {
	  document.querySelectorAll('.programme').forEach(root => {
	    const list = root.querySelector('[role="tablist"]');
	    const tabs = [...root.querySelectorAll('[role="tab"]')];
	    if (!list || tabs.length < 2) return;
	    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
	    const select = (index, focus) => {
	      tabs.forEach((tab, i) => {
	        tab.setAttribute('aria-selected', String(i === index));
	        tab.tabIndex = i === index ? 0 : -1;
	        if (panels[i]) panels[i].hidden = i !== index;
	      });
	      if (focus) tabs[index].focus();
	    };
	    list.hidden = false;
	    root.classList.add('is-enhanced');
	    select(0, false);
	    tabs.forEach((tab, index) => {
	      tab.addEventListener('click', () => select(index, false));
	      tab.addEventListener('keydown', event => {
	        const last = tabs.length - 1;
	        const next = {
	          ArrowRight: index === last ? 0 : index + 1,
	          ArrowLeft: index === 0 ? last : index - 1,
	          Home: 0,
	          End: last
	        }[event.key];
	        if (next === undefined) return;
	        event.preventDefault();
	        select(next, true);
	      });
	    });
	  });
	}

	/**
	 * Accordions — native <details>, made exclusive and animated.
	 *
	 * A container marked data-accordion holds the details elements that belong
	 * together: opening one closes the others. Opening and closing animate the
	 * height (Web Animations API) unless the visitor prefers reduced motion, in
	 * which case they just toggle. Without JS the details still open and close on
	 * their own, independently.
	 */
	const DURATION = 260;
	function reducedMotion() {
	  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}
	function animateDetails(details, opening) {
	  if (details._accordionAnimation) {
	    details._accordionAnimation.cancel();
	  }
	  const summary = details.querySelector(':scope > summary');
	  if (reducedMotion() || !summary || !details.animate) {
	    details.open = opening;
	    return;
	  }
	  const start = details.offsetHeight;
	  if (opening) {
	    details.open = true;
	  }
	  const borders = details.offsetHeight - details.clientHeight;
	  const end = opening ? details.scrollHeight + borders : summary.offsetHeight + borders;
	  details.style.overflow = 'hidden';
	  const animation = details.animate({
	    height: [`${start}px`, `${end}px`]
	  }, {
	    duration: DURATION,
	    easing: 'ease'
	  });
	  details._accordionAnimation = animation;
	  const finish = () => {
	    if (details._accordionAnimation !== animation) return;
	    details._accordionAnimation = null;
	    details.open = opening;
	    details.style.overflow = '';
	  };
	  animation.onfinish = finish;
	  animation.oncancel = () => {
	    if (details._accordionAnimation === animation) {
	      details._accordionAnimation = null;
	      details.style.overflow = '';
	    }
	  };
	}
	function initAccordions() {
	  document.querySelectorAll('[data-accordion]').forEach(group => {
	    const items = [...group.querySelectorAll('details')];
	    // The state each item is heading for, which can differ from its open attribute mid-animation.
	    const wanted = new Map(items.map(details => [details, details.open]));
	    const set = (details, open) => {
	      wanted.set(details, open);
	      animateDetails(details, open);
	    };
	    items.forEach(details => {
	      const summary = details.querySelector(':scope > summary');
	      if (!summary) return;
	      summary.addEventListener('click', event => {
	        event.preventDefault();
	        if (wanted.get(details)) {
	          set(details, false);
	          return;
	        }
	        items.forEach(other => {
	          if (other !== details && wanted.get(other)) set(other, false);
	        });
	        set(details, true);
	      });
	    });
	  });
	}

	/*
	 * Links that open in a new tab say so to screen readers (WCAG 3.2.5 / Silktide
	 * "links open in a new window without warning"). Structural, so done once here
	 * rather than per block.
	 */
	function initLinkA11y() {
	  document.querySelectorAll('a[target="_blank"]').forEach(link => {
	    if (link.querySelector('[data-newtab]')) {
	      return;
	    }
	    const note = document.createElement('span');
	    note.className = 'visually-hidden';
	    note.dataset.newtab = '';
	    note.textContent = ' (opens in a new tab)';
	    link.append(note);
	  });
	}

	document.addEventListener('DOMContentLoaded', () => {
	  initReveal();
	  initLenis();
	  initNavToggle();
	  initNavDropdowns();
	  initDialogs();
	  initTextReveal();
	  initNewsListing();
	  initCopyLink();
	  initDelegateNotices();
	  initProgramme();
	  initAccordions();
	  initLinkA11y();
	});

})();
//# sourceMappingURL=theme.js.map
