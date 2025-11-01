import {GEO_MARK, ECHO_PRESETS} from './constants.js';
import {WSClient} from './wsClient.js';
import {appendMessage, setStatus} from './chatUI.js';
import {requestPosition, buildOsmLink, buildGeoPayload} from './geo.js';
import {setupIconToggle, setupInfoButton} from './toggles.js';

const els = {
    toggleBtn: document.getElementById('toggleBtn'),
    infoBtn: document.getElementById('infoBtn'),
    chatWindow: document.getElementById('chatWindow'),
    chatForm: document.getElementById('chatForm'),
    chatInput: document.getElementById('chatInput'),
    geoBtn: document.getElementById('geoBtn'),
    chatStatus: document.getElementById('chatStatus'),
    wsPreset: document.getElementById('wsPreset'),
    wsUrlInput: document.getElementById('wsUrl'),
    connectBtn: document.getElementById('connectBtn'),
};

setupIconToggle(els.toggleBtn);
setupInfoButton(els.infoBtn);

const ws = new WSClient();

function isOpen() {
    return ws.isOpen();
}

function updateConnectButton() {
    els.connectBtn.textContent = isOpen() ? 'Отключить' : 'Подключить';
}

ws.setHandlers({
    open: () => {
        setStatus(els.chatStatus, `Подключено`);
        updateConnectButton();
    },
    close: () => {
        setStatus(els.chatStatus, 'Соединение закрыто');
        updateConnectButton();
    },
    error: () => {
        setStatus(els.chatStatus, 'Ошибка соединения');
    },
    message: (data) => {
        try {
            const parsed = JSON.parse(data);
            if (parsed && parsed.type === GEO_MARK) return;
        } catch { /* не JSON — обычный текст */
        }

        appendMessage(els.chatWindow, {text: data, side: 'in'});
    }
});

function connect(url) {
    try {
        setStatus(els.chatStatus, 'Подключение…');
        ws.connect(url);
        updateConnectButton();
    } catch (e) {
        setStatus(els.chatStatus, 'Не удалось создать соединение');
        console.error(e);
    }
}

function disconnect() {
    ws.disconnect();
}

if (els.connectBtn) {
    els.connectBtn.addEventListener('click', () => {
        if (isOpen()) {
            disconnect();
            return;
        }
        const manual = (els.wsUrlInput?.value || '').trim();
        const chosen = manual || els.wsPreset.value;
        if (!/^wss?:\/\//i.test(chosen)) {
            appendMessage(els.chatWindow, {
                text: 'Укажите корректный ws:// или wss:// URL.', side: 'in'
            });
            return;
        }
        connect(chosen);
    });
}

// Отправка текста
if (els.chatForm) {
    els.chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const value = els.chatInput.value.trim();
        if (!value) return;

        appendMessage(els.chatWindow, {text: value, side: 'out'});

        if (isOpen()) ws.send(value);
        else appendMessage(els.chatWindow, {
            text: 'Нет активного соединения с сервером', side: 'in'
        });

        els.chatInput.value = '';
        els.chatInput.focus();
    });
}

if (els.geoBtn) {
    els.geoBtn.addEventListener('click', async () => {
        try {
            const pos = await requestPosition();
            const {latitude, longitude} = pos.coords;
            const {element} = buildOsmLink(latitude, longitude);
            appendMessage(els.chatWindow, {
                text: element, side: 'out', isHTML: true, classes: ['bubble--geo']
            });

            if (isOpen()) {
                ws.send(buildGeoPayload(GEO_MARK, latitude, longitude));
            } else {
                appendMessage(els.chatWindow, {
                    text: 'Не удалось отправить геолокацию: нет соединения.', side: 'in'
                });
            }
        } catch (err) {
            appendMessage(els.chatWindow, {
                text: `Не удалось получить геолокацию: ${err.message}`, side: 'in'
            });
        }
    });
}

if (els.wsUrlInput && !els.wsUrlInput.value) {
    els.wsUrlInput.placeholder = 'или свой wss://endpoint';
}

console.debug('Echo presets:', ECHO_PRESETS);
