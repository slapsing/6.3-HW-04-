export function setStatus(el, text) {
    if (el) el.textContent = text;
}

export function appendMessage(container, {text, side = 'in', isHTML = false, classes = []}) {
    if (!container) return;
    const row = document.createElement('div');
    row.className = `msg msg--${side}`;

    const bubble = document.createElement('div');
    bubble.className = `bubble bubble--${side} ${classes.join(' ')}`.trim();

    if (isHTML) {
        if (typeof text === 'string') bubble.innerHTML = text;
        else bubble.appendChild(text);
    } else {
        bubble.textContent = String(text);
    }

    row.appendChild(bubble);
    container.appendChild(row);
    container.scrollTop = container.scrollHeight;
}
