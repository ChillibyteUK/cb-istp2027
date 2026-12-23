/*
 * Links that open in a new tab say so to screen readers (WCAG 3.2.5 / Silktide
 * "links open in a new window without warning"). Structural, so done once here
 * rather than per block.
 */
export function initLinkA11y() {
	document.querySelectorAll('a[target="_blank"]').forEach((link) => {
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
