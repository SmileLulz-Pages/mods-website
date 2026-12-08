(() => {
    // HEADER HEIGHT
    const header = document.querySelector('header');

    if (header) {
        const setHeaderHeight = () => {
            document.documentElement.style.setProperty(
                '--header-h',
                `${header.offsetHeight}px`
            );
        };

        setHeaderHeight();

        if ('ResizeObserver' in window) {
            new ResizeObserver(setHeaderHeight).observe(header);
        } else {
            window.addEventListener('resize', setHeaderHeight);
        }
    }


    // WIKI NAVIGATION

    const btn = document.querySelector('.wiki-menu-btn');
    const sidebar = document.getElementById('wiki-sidebar');
    const overlay = document.getElementById('wiki-overlay');

    if (!btn || !sidebar || !overlay) return;

    const mobileQuery = window.matchMedia('(max-width: 768px)');

    let isOpen = false;
    let previousBodyOverflow = '';


    // FOCUSABLE ELEMENTS
    function getFocusableElements() {
        return [
            ...sidebar.querySelectorAll(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        ].filter(element =>
            !element.hasAttribute('hidden') &&
            element.getAttribute('aria-hidden') !== 'true'
        );
    }


    // DRAWER STATE
    function updateDrawerState() {
        const mobile = mobileQuery.matches;

        sidebar.inert = mobile && !isOpen;

        sidebar.setAttribute('aria-hidden', String(mobile && !isOpen));

        btn.setAttribute('aria-expanded', String(mobile && isOpen));

        if (mobile && isOpen) {
            sidebar.classList.add('open');
            overlay.classList.add('open');
        } else {
            sidebar.classList.remove('open');
            overlay.classList.remove('open');
        }

        if (!mobile || !isOpen) {
            document.body.style.overflow = previousBodyOverflow;
        }
    }


    // OPEN DRAWER
    function openDrawer() {
        if (!mobileQuery.matches || isOpen) return;

        previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        isOpen = true;

        sidebar.inert = false;
        sidebar.setAttribute('aria-hidden', 'false');

        sidebar.classList.add('open');
        overlay.classList.add('open');

        btn.setAttribute('aria-expanded', 'true');

        const firstLink = getFocusableElements()[0];

        if (firstLink) {
            firstLink.focus();
        }
    }


    // CLOSE DRAWER
    function closeDrawer(returnFocus = true) {
        if (!isOpen) return;

        isOpen = false;

        sidebar.classList.remove('open');
        overlay.classList.remove('open');

        btn.setAttribute('aria-expanded', 'false');

        sidebar.inert = true;
        sidebar.setAttribute('aria-hidden', 'true');

        document.body.style.overflow = previousBodyOverflow;

        if (returnFocus && mobileQuery.matches) {
            btn.focus();
        }
    }


    // MENU BUTTON
    btn.addEventListener('click', () => {
        if (isOpen) {
            closeDrawer();
        } else {
            openDrawer();
        }
    });


    // OVERLAY
    overlay.addEventListener('click', () => {
        closeDrawer();
    });


    // SIDEBAR LINKS
    sidebar.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (isOpen) {
                closeDrawer(false);
            }
        });
    });


    // KEYBOARD NAVIGATION
    document.addEventListener('keydown', event => {
        if (!isOpen) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            closeDrawer();
            return;
        }

        if (event.key === 'Tab') {
            const elements = getFocusableElements();

            if (!elements.length) {
                event.preventDefault();
                return;
            }

            const first = elements[0];
            const last = elements[elements.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });


    // VIEWPORT CHANGES

    function handleViewportChange() {
        const wasOpen = isOpen;

        isOpen = false;

        if (wasOpen) {
            document.body.style.overflow = previousBodyOverflow;
        }

        updateDrawerState();
    }

    if (mobileQuery.addEventListener) {
        mobileQuery.addEventListener('change', handleViewportChange);
    } else {
        mobileQuery.addListener(handleViewportChange);
    }


    // INITIAL STATE
    updateDrawerState();
})();
