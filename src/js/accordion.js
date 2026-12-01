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
	const animation = details.animate({ height: [`${start}px`, `${end}px`] }, { duration: DURATION, easing: 'ease' });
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

export function initAccordions() {
	document.querySelectorAll('[data-accordion]').forEach((group) => {
		const items = [...group.querySelectorAll('details')];
		// The state each item is heading for, which can differ from its open attribute mid-animation.
		const wanted = new Map(items.map((details) => [details, details.open]));

		const set = (details, open) => {
			wanted.set(details, open);
			animateDetails(details, open);
		};

		items.forEach((details) => {
			const summary = details.querySelector(':scope > summary');
			if (!summary) return;

			summary.addEventListener('click', (event) => {
				event.preventDefault();
				if (wanted.get(details)) {
					set(details, false);
					return;
				}
				items.forEach((other) => {
					if (other !== details && wanted.get(other)) set(other, false);
				});
				set(details, true);
			});
		});
	});
}
