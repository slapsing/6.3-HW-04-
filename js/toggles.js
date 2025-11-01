export function setupIconToggle(btn) {
    if (!btn) return;
    btn.addEventListener('click', () => {
        const active = btn.classList.toggle('is-active');
        btn.setAttribute('aria-pressed', String(active));
    });
}

export function setupInfoButton(btn) {
    if (!btn) return;
    btn.addEventListener('click', () => {
        const de = document.documentElement;
        const clientW = de.clientWidth, clientH = de.clientHeight;
        const innerW = window.innerWidth, innerH = window.innerHeight;
        const screenW = window.screen?.width, screenH = window.screen?.height;
        const dpr = window.devicePixelRatio || 1;
        alert(
            [
                `Видимая область (client): ${clientW} × ${clientH}px`,
                `Окно (inner): ${innerW} × ${innerH}px`,
                `Экран устройства: ${screenW} × ${screenH}px`,
                `devicePixelRatio: ${dpr}`
            ].join('\n')
        );
    });
}
