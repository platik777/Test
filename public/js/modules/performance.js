export function initPerformanceTracking() {
    window.addEventListener('load', displayLoadTime);
}

function displayLoadTime() {
    const loadTime = performance.now();
    const clientRenderElement = document.getElementById('client-render-time');
    if (clientRenderElement) {
        clientRenderElement.textContent = `Время загрузки страницы на клиенте: ${loadTime.toFixed(2)} мс`;
        return;
    }

    const footer = document.querySelector('footer');
    if (!footer) return;

    const loadTimeElement = document.createElement('div');
    loadTimeElement.className = 'load-time-info';
    loadTimeElement.innerHTML = `<p>Время загрузки страницы на клиенте: ${loadTime.toFixed(2)} мс</p>`;

    const footerBottom = footer.querySelector('.footer-bottom');
    if (footerBottom) {
        footer.insertBefore(loadTimeElement, footerBottom);
    } else {
        footer.appendChild(loadTimeElement);
    }
}