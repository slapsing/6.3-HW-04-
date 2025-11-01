export class WSClient {
    constructor() {
        this.ws = null;
        this.handlers = {
            open: () => {
            }, close: () => {
            }, error: () => {
            }, message: () => {
            }
        };
    }

    setHandlers(handlers) {
        this.handlers = {...this.handlers, ...handlers};
    }

    connect(url) {
        if (this.isOpen()) return;
        this.ws = new WebSocket(url);

        this.ws.addEventListener('open', () => this.handlers.open());
        this.ws.addEventListener('close', () => {
            this.handlers.close();
            this.ws = null;
        });
        this.ws.addEventListener('error', (e) => this.handlers.error(e));
        this.ws.addEventListener('message', (evt) => this.handlers.message(evt.data));
    }

    send(data) {
        if (this.isOpen()) this.ws.send(data);
        else throw new Error('WebSocket is not open');
    }

    disconnect() {
        if (this.ws) try {
            this.ws.close();
        } catch {
        }
    }

    isOpen() {
        return this.ws && this.ws.readyState === WebSocket.OPEN;
    }
}
