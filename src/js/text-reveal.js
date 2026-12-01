/**
 * Title & Text Reveal: the "Read more" / "Show less" toggle. Progressive
 * enhancement — the server renders the hidden content visible and the toggle
 * hidden, so without JavaScript nothing is lost. This hides the content, shows
 * the toggle, and flips aria-expanded and the label on click.
 */
export function initTextReveal() {
	document.querySelectorAll('.text-reveal').forEach((block) => {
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
