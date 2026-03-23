/**
 * WPE Pro Web Edition - UI Module (Ultra-Early Injection Compatible)
 * Author: 333xmz333
 * Description: A robust, style-isolated GUI for packet manipulation.
 */

(function() {
    'use strict';

    // تعريف الكائن العالمي للواجهة (Global UI Object)
    window.WPE_UI = {
        shadowRoot: null, // لعزل الستايل عن اللعبة
        panel: null,
        isLogging: false,

        // 1. الدالة الرئيسية لإنشاء الواجهة
        createWindow() {
            // منع إنشاء الواجهة مرتين
            if (document.getElementById('wpe-pro-container')) return;

            console.log("%c[WPE UI]: Creating GUI...", "color: #3498db; font-weight: bold;");

            // إنشاء الحاوية الرئيسية
            const container = document.createElement('div');
            container.id = 'wpe-pro-container';
            container.style = 'position: fixed; top: 0; left: 0; width: 0; height: 0; z-index: 2147483647;';
            document.documentElement.appendChild(container);

            // إنشاء Shadow DOM لعزل الستايل (CSS Isolation)
            this.shadowRoot = container.attachShadow({ mode: 'open' });

            // إضافة الـ HTML و الـ CSS داخل الـ Shadow DOM
            this.shadowRoot.innerHTML = this.getHTMLTemplate();

            this.panel = this.shadowRoot.getElementById('wpe-panel');
            this.setupDragging();
            this.bindEvents();
        },

        // 2. دالة تسجيل الباكتات (Packet Logger)
        logPacket(type, data, direction) {
            const list = this.shadowRoot.getElementById('packet-list');
            if (!list) return;

            const entry = document.createElement('div');
            entry.className = `packet-entry ${direction.toLowerCase()}`;
            
            const time = new Date().toLocaleTimeString();
            let displayData = data;

            // محاولة تنسيق الـ JSON لجعل القراءة أسهل
            if (typeof data === 'string' && (data.startsWith('{') || data.startsWith('['))) {
                try { displayData = JSON.stringify(JSON.parse(data), null, 2); } catch(e){}
            }

            entry.innerHTML = `
                <span class="pkt-time">[${time}]</span>
                <span class="pkt-dir">[${direction}]</span>
                <span class="pkt-data">${this.escapeHtml(displayData)}</span>
            `;
            
            list.appendChild(entry);
            list.scrollTop = list.scrollHeight; // التمرير التلقائي لأسفل
        },

        // 3. مساعدة آمنة للنصوص (HTML Escape)
        escapeHtml(text) {
            if (typeof text !== 'string') return text;
            return text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        },

        // 4. ربط أحداث الأزرار
        bindEvents() {
            const root = this.shadowRoot;
            
            // أزرار التحكم
            root.getElementById('start-btn').onclick = () => { this.isLogging = true; alert("Logging Started."); };
            root.getElementById('stop-btn').onclick = () => { this.isLogging = false; alert("Logging Stopped."); };
            root.getElementById('clear-btn').onclick = () => { root.getElementById('packet-list').innerHTML = ''; };
            root.getElementById('close-wpe').onclick = () => { root.getElementById('wpe-container').style.display = 'none'; };

            // زر الحقن (Injection)
            root.getElementById('send-btn').onclick = () => {
                const input = root.getElementById('packet-input');
                const payload = input.value;
                if (!payload) return;
                
                // استدعاء دالة الحقن من الملف الرئيسي
                if (window.WPE_CORE && window.WPE_CORE.injectPacket) {
                    window.WPE_CORE.injectPacket(payload);
                } else {
                    alert("WPE Core not loaded yet. Cannot inject.");
                }
            };
        },

        // 5. ميزة تحريك النافذة (Draggable)
        setupDragging() {
            let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
            const header = this.shadowRoot.getElementById('wpe-header');
            const panel = this.panel;

            header.onmousedown = (e) => {
                e = e || window.event;
                e.preventDefault();
                pos3 = e.clientX;
                pos4 = e.clientY;
                document.onmouseup = closeDragElement;
                document.onmousemove = elementDrag;
            };

            function elementDrag(e) {
                e = e || window.event;
                e.preventDefault();
                pos1 = pos3 - e.clientX;
                pos2 = pos4 - e.clientY;
                pos3 = e.clientX;
                pos4 = e.clientY;
                panel.style.top = (panel.offsetTop - pos2) + "px";
                panel.style.left = (panel.offsetLeft - pos1) + "px";
            }

            function closeDragElement() {
                document.onmouseup = null;
                document.onmousemove = null;
            }
        },

        // 6. قالب الـ HTML والـ CSS (مهم جداً)
        getHTMLTemplate() {
            return `
            <style>
                #wpe-panel {
                    position: fixed; top: 50px; left: 50px; width: 480px; height: 580px;
                    background: #2c3e50; border: 2px solid #34495e; border-radius: 6px;
                    color: #ecf0f1; font-family: 'Consolas', monospace; display: flex; flex-direction: column;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.7); overflow: hidden; pointer-events: auto;
                }
                #wpe-header {
                    padding: 8px 12px; background: #34495e; cursor: move; border-bottom: 1px solid #7f8c8d;
                    display: flex; justify-content: space-between; align-items: center; font-weight: bold;
                    user-select: none;
                }
                #close-wpe {
                    background: #c0392b; color: white; border: none; padding: 2px 8px; cursor: pointer; border-radius: 3px;
                }
                #wpe-toolbar {
                    padding: 8px; display: flex; gap: 8px; background: #1a252f; border-bottom: 1px solid #7f8c8d;
                }
                #wpe-toolbar button {
                    background: #7f8c8d; color: white; border: none; padding: 6px 12px; cursor: pointer; border-radius: 3px; font-weight: bold; transition: background 0.2s;
                }
                #wpe-toolbar button:hover { background: #95a5a6; }
                #start-btn { background: #27ae60 !important; } #start-btn:hover { background: #2ecc71 !important; }
                #stop-btn { background: #c0392b !important; } #stop-btn:hover { background: #e74c3c !important; }
                
                #packet-list {
                    flex: 1; overflow-y: scroll; background: #101010; padding: 8px; font-size: 11px;
                }
                .packet-entry {
                    border-bottom: 1px solid #2c3e50; padding: 4px 0; white-space: pre-wrap; word-break: break-all;
                }
                .packet-entry.sent { color: #ff00ff; }    /* المرسلة وردي */
                .packet-entry.recv { color: #00ffff; }    /* المستقبلة سماوي */
                .packet-entry.injected { color: #f1c40f; font-weight: bold; } /* المحقونة ذهبي */
                .pkt-time { color: #95a5a6; }
                .pkt-dir { font-weight: bold; margin-right: 5px; }
                
                #wpe-injector {
                    height: 140px; background: #34495e; padding: 12px; border-top: 1px solid #7f8c8d; display: flex; flex-direction: column; gap: 8px;
                }
                #packet-input {
                    flex: 1; background: #000; color: #00ff00; border: 1px solid #7f8c8d; padding: 6px; font-family: monospace; font-size: 12px; border-radius: 3px;
                }
                #send-btn {
                    background: #2980b9; color: white; border: none; padding: 8px; cursor: pointer; border-radius: 3px; font-weight: bold;
                }
                #send-btn:hover { background: #3498db; }
            </style>
            
            <div id="wpe-container">
                <div id="wpe-panel">
                    <div id="wpe-header">
                        <span>WPE Pro Web Edition [333xmz333]</span>
                        <button id="close-wpe">X</button>
                    </div>
                    <div id="wpe-toolbar">
                        <button id="start-btn">Start Logging</button>
                        <button id="stop-btn">Stop</button>
                        <button id="clear-btn">Clear</button>
                    </div>
                    <div id="packet-list">
                        </div>
                    <div id="wpe-injector">
                        <label>Manual Packet Injector:</label>
                        <textarea id="packet-input" placeholder='{"type":"move", "x":10}'></textarea>
                        <button id="send-btn">Inject Packet</button>
                    </div>
                </div>
            </div>
            `;
        }
    };

    // --- آلية التشغيل الفوري والقوي (The Magic Part) ---
    
    // محاولة التشغيل فوراً في حال تم الحقن في وقت مناسب
    if (document.body) {
        window.WPE_UI.createWindow();
    } else {
        // إذا كان الـ body لم يتكون بعد (بسبب الحقن المبكر جداً)، نراقب الـ HTML
        const observer = new MutationObserver((mutations) => {
            if (document.body && !document.getElementById('wpe-pro-container')) {
                window.WPE_UI.createWindow();
                observer.disconnect(); // إيقاف المراقب بعد النجاح
            }
        });
        
        // مراقبة جذر الوثيقة بانتظار ظهور الـ body
        observer.observe(document.documentElement, { childList: true });
    }

})();
