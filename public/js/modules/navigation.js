export function highlightActiveMenuItem() {
    const currentPath = window.location.pathname || '/';
    const normalizedPath = (currentPath === '' || currentPath === '/') ? '/' : currentPath.replace(/\/$/, '') || '/';
    const navLinks = document.querySelectorAll('nav a');

    navLinks.forEach(link => {
        link.classList.remove('active');
        const linkHref = link.getAttribute('href');

        if (linkHref && linkHref !== '#') {
            const linkPath = linkHref.startsWith('/') ? linkHref : `/${linkHref}`;
            const normalizedLinkPath = (linkPath === '/index.html' || linkPath === '/') ? '/' : linkPath.replace(/\.html$/, '');
            if (normalizedPath === normalizedLinkPath) {
                link.classList.add('active');
            }
        }
    });
}