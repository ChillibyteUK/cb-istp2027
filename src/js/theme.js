import { initNavToggle } from './nav-toggle';
import { initNavDropdowns } from './nav-dropdown';
import { initDialogs } from './dialog';
import { initLenis } from './lenis-init';
import { initReveal } from './reveal';
import { initTextReveal } from './text-reveal';
import { initNewsListing } from './news-listing';
import { initCopyLink } from './copy-link';
import { initDelegateNotices } from './delegate-notices';
import { initProgramme } from './programme';
import { initAccordions } from './accordion';
import { initLinkA11y } from './a11y';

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
