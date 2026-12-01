/**
 * Delegate Notices — "Show all" for long lists.
 *
 * Without JS every notice is visible. With it, a list that declares
 * data-limit shows that many and tucks the rest behind a toggle button
 * (aria-expanded, controlling the list).
 */
export function initDelegateNotices() {
	document.querySelectorAll('.delegate-notices__list[data-limit]').forEach((list) => {
		const limit = Number(list.dataset.limit);
		const items = [...list.children];
		const button = list.parentElement.querySelector('.delegate-notices__toggle');
		if (!button || items.length <= limit) return;

		const label = button.querySelector('span');
		const set = (open) => {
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
