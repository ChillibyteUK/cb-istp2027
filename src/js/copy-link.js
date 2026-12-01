/**
 * Copy-link buttons ([data-copy-link]) — copies the URL and announces it.
 * Hidden without clipboard support rather than offering a dead button.
 */
export function initCopyLink() {
	document.querySelectorAll('[data-copy-link]').forEach((button) => {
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
