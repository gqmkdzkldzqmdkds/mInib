/**
 * WPE Pro Web - Advanced UI (Click-to-Edit Edition)
 * Author: 333xmz333
 */

(function() {
    'use strict';

    window.WPE_UI = {
        shadowRoot: null,
        isLogging: false,

        createWindow() {
            if (document.getElementById('wpe-pro-container')) return;

            const container = document.createElement('div');
            container.id = 'wpe-pro-container';
            container.style = 'position: fixed; top: 0; left: 0; width: 0; height: 0; z-index: 2147483647;';
            document.documentElement.appendChild(container);

            this.shadowRoot = container.attachShadow({ mode: 'open' });
            this.shadowRoot.innerHTML = this.getHTMLTemplate();

            this.setupDragging();
            this.bindEvents();
        },

        logPacket(type, data, direction) {
            const list = this.shadowRoot.getElementById('packet-list');
            if (!list) return;

            const entry = document.createElement('div');
            entry.className = `packet-entry ${direction.toLowerCase()}`;
            // إضافة سمة البيانات لتسهيل التعديل عند النقر
            entry.dataset.raw = typeof data === 'string' ? data : JSON.stringify(data);
            
            const time = new Date().toLocaleTimeString();
            entry.innerHTML = `
                <span class="pkt-time">[${time}]</span>
                <span class="pkt-dir">[${direction}]</span>
                <span class="pkt-data">${this.escapeHtml(entry.dataset.raw)}</span>
            `;

            // عند النقر على الباكت: فتحه في منطقة التعديل
            entry.onclick = () => {
                this.shadowRoot.getElementById('packet-input').value = entry.dataset.raw;
                this.shadowRoot.getElementById('packet-input').style.borderColor = '#3498db';
                // تلميح بصري
                console.log("%c[WPE]: Packet selected for editing.", "color: #3498db");
            };
            
            list.appendChild(entry);
            list.scrollTop = list.scrollHeight;
        },

        escapeHtml(text) {
            return String(text).replace(/</g, "&lt;").replace(/>/g, "&gt;");
        },

        bindEvents() {
            const root = this.shadowRoot;
            
            root.getElementById('start-btn').onclick = () => { 
                this.isLogging = true; 
                root.getElementById('status-indicator').style.background = '#27ae60';
            };

            root.getElementById('stop-btn').onclick = () => { 
                this.isLogging = false; 
                root.getElementById('status-indicator').style.background = '#c0392b';
            };

            root.getElementById('clear-btn').onclick = () => { 
                root.getElementById('packet-list').innerHTML = ''; 
            };

            // ميزة إعادة الإرسال بعد التعديل
            root.getElementById('send-btn').onclick = () => {
                const payload = root.getElementById('packet-input').value;
                if (window.WPE_CORE && window.WPE_CORE.injectPacket) {
                    window.WPE_CORE.injectPacket(payload);
                    root.getElementById('packet-input').style.borderColor = '#2ecc71';
                }
            };
        },

        setupDragging() {
            let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
            const header = this.shadowRoot.getElementById('wpe-header');
            const panel = this.shadowRoot.getElementById('wpe-panel');

            header.onmousedown = (e) => {
                e.preventDefault();
                pos3 = e.clientX; pos4 = e.clientY;
                document.onmouseup = () => { document.onmouseup = null; document.onmousemove = null; };
                document.onmousemove = (e) => {
                    pos1 = pos3 - e.clientX; pos2 = pos4 - e.clientY;
                    pos3 = e.clientX; pos4 = e.clientY;
                    panel.style.top = (panel.offsetTop - pos2) + "px";
                    panel.style.left = (panel.offsetLeft - pos1) + "px";
                };
            };
        },

        getHTMLTemplate() {
            return `
            <style>
                #wpe-panel {
                    position: fixed; top: 100px; left: 100px; width: 500px; height: 600px;
                    background: #1c1c1c; border: 1px solid #333; border-radius: 4px;
                    color: #eee; font-family: 'Segoe UI', monospace; display: flex; flex-direction: column;
                    box-shadow: 0 15px 35px rgba(0,0,0,0.8);
                }
                #wpe-header {
                    padding: 10px; background: #2d2d2d; cursor: move; border-bottom: 1px solid #444;
                    display: flex; justify-content: space-between; font-size: 13px; font-weight: bold;
                }
                #status-indicator { width: 10px; height: 10px; border-radius: 50%; background: #c0392b; display: inline-block; margin-right: 5px; }
                
                #wpe-toolbar { padding: 8px; display: flex; gap: 5px; background: #252525; }
                #wpe-toolbar button { background: #3d3d3d; color: white; border: 1px solid #555; padding: 5px 12px; cursor: pointer; font-size: 12px; }
                #wpe-toolbar button:hover { background: #505050; }
                
                #packet-list { flex: 1; overflow-y: auto; background: #0a0a0a; padding: 5px; border: 5px solid #1c1c1c; }
                .packet-entry { 
                    padding: 4px; border-bottom: 1px solid #1a1a1a; font-size: 11px; cursor: pointer; 
                    word-break: break-all; transition: background 0.2s;
                }
                .packet-entry:hover { background: #2c3e50; }
                .sent { color: #e06c75; } .recv { color: #98c379; } .injected { color: #d19a66; font-weight: bold; }
                
                #wpe-editor {
                    padding: 10px; background: #252525; border-top: 1px solid #444; height: 160px;
                    display: flex; flex-direction: column; gap: 8px;
                }
                #packet-input {
                    flex: 1; background: #000; color: #61afef; border: 1px solid #444; padding: 8px;
                    font-family: 'Consolas', monospace; font-size: 12px; resize: none;
                }
                #send-btn { background: #2980b9 !important; border: none !important; padding: 8px; font-weight: bold; color: white; cursor: pointer; }
            </style>
            
            <div id="wpe-panel">
                <div id="wpe-header">
                    <div><span id="status-indicator"></span> WPE Pro Web Client</div>
                    <div style="color: #555;">333xmz333</div>
                </div>
                <div id="wpe-toolbar">
                    <button id="start-btn" style="color: #2ecc71;">START</button>
                    <button id="stop-btn" style="color: #e74c3c;">STOP</button>
                    <button id="clear-btn">CLEAR</button>
                </div>
                <div id="packet-list"></div>
                <div id="wpe-editor">
                    <div style="font-size: 11px; color: #888;">Selected Packet Editor:</div>
                    <textarea id="packet-input" placeholder="Click a packet above to edit..."></textarea>
                    <button id="send-btn">SEND MODIFIED PACKET</button>
                </div>
            </div>
            `;
        }
    };

    // بدء المراقبة للحقن
    const run = () => { if (document.body) window.WPE_UI.createWindow(); else setTimeout(run, 100); };
    run();
})();
