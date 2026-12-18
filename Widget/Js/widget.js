/* ==========================================================================
   Chatbot Widget - Arquivo único (CDN)
   ========================================================================== */

(function () {
    'use strict';

    /* ----------------------------------------------------------------------
       context.js
       ---------------------------------------------------------------------- */
    function getContext() {
        return {
            title: document.title,
            description:
                document.querySelector('meta[name="description"]')?.content || '',
            url: window.location.href,
            hostname: window.location.hostname,
        };
    }

    /* ----------------------------------------------------------------------
       api.js
       ---------------------------------------------------------------------- */
    async function api(message, context) {
        const URL = 'https://ia-indicadores-telegram.onrender.com';

        const res = await fetch(`${URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userMessage: message, context: context }),
        });

        if (!res.ok) throw new Error(`Erro ${res.status}`);

        return await res.json();
    }

    /* ----------------------------------------------------------------------
       styles.css (injetado no shadow DOM)
       ---------------------------------------------------------------------- */
    const STYLES = `
    *, *::before, *::after { box-sizing: border-box; }

    .chat-card {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 999999;
        display: flex;
        flex-direction: column;
        width: 360px;
        height: 520px;
        max-width: calc(100vw - 32px);
        max-height: calc(100vh - 48px);
        background: #0d1117;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 18px;
        overflow: hidden;
        box-shadow:
            0 12px 32px rgba(0, 0, 0, 0.5),
            0 0 0 1px rgba(255, 255, 255, 0.05);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
        transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease, height 200ms ease;
    }

    .chat-card.is-collapsed { height: 64px; min-height: 0; }
    .chat-card.is-collapsed .message-display,
    .chat-card.is-collapsed .message-input-container { display: none; }

    .header {
        --chatbot-header-bg: #161b22;
        --chatbot-header-text: #f3f4f6;
        --chatbot-header-text-muted: #8b949e;
        --chatbot-header-border: rgba(255, 255, 255, 0.06);
        --chatbot-header-accent: #00ff88;
        position: relative;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 14px 16px;
        color: var(--chatbot-header-text);
        background: var(--chatbot-header-bg);
        border-bottom: 1px solid var(--chatbot-header-border);
    }

    .header-container { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .header-container--left { flex: 1 1 auto; overflow: hidden; }
    .header-container--right { flex: 0 0 auto; }

    .header-avatar {
        flex: 0 0 auto;
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        color: #0d1117;
        background: var(--chatbot-header-accent);
        border-radius: 10px;
        box-shadow: 0 0 12px rgba(0, 255, 136, 0.25);
    }

    .header-info { display: flex; flex-direction: column; gap: 1px; min-width: 0; }

    .header-title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 600;
        line-height: 1.2;
        letter-spacing: -0.01em;
        color: var(--chatbot-header-text);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .header-close {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        padding: 0;
        color: var(--chatbot-header-text-muted);
        background: transparent;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease;
    }
    .header-close:hover { color: #ffffff; background: rgba(255, 255, 255, 0.08); }
    .header-close:active { transform: scale(0.92); }

    .message-display {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 16px;
        overflow-y: auto;
        background: #0d1117;
        scrollbar-width: thin;
        scrollbar-color: rgba(255, 255, 255, 0.15) transparent;
    }

    .message-bubble {
        max-width: 82%;
        padding: 10px 14px;
        font-size: 0.875rem;
        line-height: 1.45;
        border-radius: 14px;
        overflow-wrap: anywhere;
    }
    .message-bubble p { margin: 0; white-space: pre-wrap; }

    .message-bubble.user {
        align-self: flex-end;
        color: #0d1117;
        font-weight: 500;
        background: #00ff88;
        border-bottom-right-radius: 3px;
        box-shadow: 0 2px 8px rgba(0, 255, 136, 0.15);
    }

    .message-bubble.bot {
        align-self: flex-start;
        color: #e6edf3;
        background: #161b22;
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-bottom-left-radius: 3px;
    }

    .message-input-container {
        position: relative;
        z-index: 10;
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 12px;
        background: #161b22;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
    }

    .message-input-field {
        flex: 1 1 auto;
        min-width: 0;
        padding: 10px 14px;
        font-family: inherit;
        font-size: 0.875rem;
        color: #f3f4f6;
        background: #0d1117;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        outline: none;
        transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .message-input-field::placeholder { color: #6e7681; }
    .message-input-field:focus {
        border-color: #00ff88;
        box-shadow: 0 0 0 2px rgba(0, 255, 136, 0.15);
    }

    .send-btn {
        flex: 0 0 auto;
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        padding: 0;
        color: #0d1117;
        background: #00ff88;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(0, 255, 136, 0.2);
        transition: background-color 150ms ease, transform 120ms ease, opacity 150ms ease;
    }
    .send-btn:hover { background: #00e67a; }
    .send-btn:active { transform: scale(0.94); }
    .send-btn:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
    `;

    /* ----------------------------------------------------------------------
       widget.js
       ---------------------------------------------------------------------- */
    const STORAGE_KEY = 'chat';

    const suggestedMessages = [
        'Quais são os seus serviços?',
        'Onde vocês ficam localizados?',
        'Como funciona o atendimento e o orçamento?',
        'Qual o prazo médio de entrega?',
        'Vocês têm suporte após a contratação?',
    ];

    function createWidget({ context }) {
        const host = document.createElement('div');
        const shadow = host.attachShadow({ mode: 'open' });

        const styleEl = document.createElement('style');
        styleEl.textContent = STYLES;
        shadow.appendChild(styleEl);

        const card = document.createElement('div');
        card.className = 'chat-card';
        card.id = 'chat-card';
        card.innerHTML = `
            <header class="header">
                <div class="header-container header-container--left">
                    <div class="header-avatar" aria-hidden="true">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 8V4H8" />
                            <rect width="16" height="12" x="4" y="8" rx="2" />
                            <path d="M2 14h2" />
                            <path d="M20 14h2" />
                            <path d="M15 13v2" />
                            <path d="M9 13v2" />
                        </svg>
                    </div>
                    <div class="header-info">
                        <h2 class="header-title">Chatbot - ${context.title}</h2>
                    </div>
                </div>
            </header>

            <div class="message-display" id="messages" role="log" aria-live="polite"></div>

            <form class="message-input-container" id="messageForm" autocomplete="off">
                <input class="message-input-field" type="text" name="messageInput" id="messageInput"
                    placeholder="${suggestedMessages[Math.floor(Math.random() * suggestedMessages.length)]}"
                    aria-label="Digite a sua mensagem" autocomplete="off">
                <button class="send-btn" type="submit" aria-label="Enviar mensagem" id="sendButton">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
                        <path d="m21.854 2.147-10.94 10.939" />
                    </svg>
                </button>
            </form>
        `;

        shadow.appendChild(card);

        // Referências
        const messagesEl = shadow.querySelector('#messages');
        const formEl = shadow.querySelector('#messageForm');
        const inputEl = shadow.querySelector('#messageInput');
        const sendButton = shadow.querySelector('#sendButton');
        const closeButton = shadow.querySelector('#closeButton');

        let nextId = 1;

        // Helpers ---------------------------------------------------------
        function addMessage(data, sender) {
            const bubble = document.createElement('div');
            bubble.className = 'message-bubble ' + sender;
            bubble.dataset.id = String(nextId++);

            const paragraph = document.createElement('p');
            paragraph.textContent = data;
            bubble.appendChild(paragraph);

            messagesEl.appendChild(bubble);
            messagesEl.scrollTop = messagesEl.scrollHeight;
        }

        function setSending(sending) {
            sendButton.disabled = sending;
            inputEl.disabled = sending;
        }

        // function saveOnLocalStorage(text, role) {
        //     try {
        //         const savedChat = localStorage.getItem(STORAGE_KEY);
        //         const history = savedChat ? JSON.parse(savedChat) : [];
        //         history.push({ text, role });
        //         localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        //     } catch (error) {
        //         console.error('Erro ao salvar no LocalStorage:', error);
        //     }
        // }

        function getOnLocalStorage() {
            try {
                const savedChat = localStorage.getItem(STORAGE_KEY);
                if (!savedChat) return;
                const history = JSON.parse(savedChat);
                if (Array.isArray(history) && history.length > 0) {
                    history.forEach((item) => addMessage(item.text, item.role));
                }
            } catch (error) {
                console.error('Erro ao ler do LocalStorage:', error);
            }
        }

        async function sendMessage(message) {
            if (!message || sendButton.disabled) return;

            inputEl.value = '';
            addMessage(message, 'user');
            // saveOnLocalStorage(message, 'user');
            setSending(true);

            try {
                const data = await api(message, context.description);
                const text = typeof data === 'string' ? data : (data?.response ?? data?.message ?? JSON.stringify(data));
                if (text) {
                    addMessage(text, 'bot');
                    // saveOnLocalStorage(text, 'bot');
                }
            } catch (error) {
                addMessage(`Erro ao falar com o assistente: ${error.message || error}`, 'bot');
            } finally {
                setSending(false);
                inputEl.focus();
            }
        }

        // Eventos ---------------------------------------------------------
        formEl.addEventListener('submit', (e) => {
            e.preventDefault();
            sendMessage(inputEl.value.trim());
        });

        inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                const actualPlaceholder = inputEl.getAttribute('placeholder');

                if (actualPlaceholder) {
                    inputEl.value = actualPlaceholder;
                };
            };

            if (e.key === 'ArrowDown' && !inputEl.value) {
                e.preventDefault();

                const actualPlaceholder = inputEl.getAttribute('placeholder');
                let newPlaceholder = suggestedMessages[Math.floor(Math.random() * suggestedMessages.length)];

                if (newPlaceholder == actualPlaceholder) newPlaceholder = suggestedMessages[Math.floor(Math.random() * suggestedMessages.length)];

                inputEl.setAttribute('placeholder', suggestedMessages[Math.floor(Math.random() * suggestedMessages.length)]);
            };
        });

        const header = shadow.querySelector('.header');

        header.addEventListener('click', () => {
            card.classList.toggle('is-collapsed');
            const collapsed = card.classList.contains('is-collapsed');
            closeButton.setAttribute('aria-label', collapsed ? 'Expandir chat' : 'Minimizar chat');
        });

        // Restaura histórico
        getOnLocalStorage();

        // Anexa ao DOM
        document.body.appendChild(host);

        return { host, shadow, addMessage, sendMessage };
    }

    /* ----------------------------------------------------------------------
       index.js - bootstrap
       ---------------------------------------------------------------------- */
    function bootstrap() {
        const ctx = getContext();
        createWidget({ context: ctx });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();