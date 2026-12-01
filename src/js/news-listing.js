/**
 * News Listing — Ajax category filters and pagination.
 *
 * Progressive enhancement: the filters and page links are real links
 * (?news_cat=, ?news_page=) that work without JS. This intercepts them, fetches
 * the same card/pagination markup from the REST endpoint (inc/news.php), swaps
 * it in, updates the URL, and announces the result count. If the request
 * fails it falls back to following the link normally.
 */
export function initNewsListing() {
	document.querySelectorAll('[data-news-listing]').forEach((root) => {
		const list = root.querySelector('[data-news-list]');
		const pagination = root.querySelector('[data-news-pagination]');
		const status = root.querySelector('[data-news-status]');
		const { endpoint, base, perPage, exclude, excerpt } = root.dataset;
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
				base,
			});

			try {
				const response = await fetch(`${endpoint}?${params}`, { signal: controller.signal });
				if (!response.ok) throw new Error(response.status);
				const data = await response.json();

				list.innerHTML = data.cards || '<li class="news-listing__none">No articles found.</li>';
				pagination.innerHTML = data.pagination;
				if (status) status.textContent = data.status;

				root.querySelectorAll('.news-listing__pill').forEach((pill) => {
					if ((pill.dataset.newsCat || '') === category) {
						pill.setAttribute('aria-current', 'true');
					} else {
						pill.removeAttribute('aria-current');
					}
				});

				if (push) history.pushState({ category, page }, '', href);
				// After paging, bring the top of the listing back into view.
				if (page > 1 || push) {
					const top = root.getBoundingClientRect().top;
					if (top < 0) {
						window.scrollTo({
							top: window.scrollY + top - 100,
							behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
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

		root.addEventListener('click', (event) => {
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
