(function () {
    const header = document.querySelector('header');
    if (header) {
        const setH = () => document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
        setH();
        new ResizeObserver(setH).observe(header);
    }

    const btn = document.querySelector('.wiki-menu-btn');
    const sidebar = document.getElementById('wiki-sidebar');
    const overlay = document.getElementById('wiki-overlay');

    if (!btn || !sidebar || !overlay) return;

    function open() {
        sidebar.classList.add('open');
        overlay.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function close() {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    btn.addEventListener('click', () => {
        if (sidebar.classList.contains('open')) close();
        else open();
    });

    overlay.addEventListener('click', close);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar.classList.contains('open')) close();
    });

    sidebar.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
        if (sidebar.classList.contains('open')) close();
        });
    });
})();
