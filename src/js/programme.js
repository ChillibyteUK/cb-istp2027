/**
 * Programme — day tabs (WAI-ARIA tabs pattern: arrow keys, Home/End).
 * Without JS every day shows in turn; this reveals the tab row and hides the inactive days.
 */
export function initProgramme() {
	document.querySelectorAll('.programme').forEach((root) => {
		const list = root.querySelector('[role="tablist"]');
		const tabs = [...root.querySelectorAll('[role="tab"]')];
		if (!list || tabs.length < 2) return;

		const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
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
			tab.addEventListener('keydown', (event) => {
				const last = tabs.length - 1;
				const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
				if (next === undefined) return;
				event.preventDefault();
				select(next, true);
			});
		});
	});
}
