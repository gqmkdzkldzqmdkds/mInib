/**
 * WPE Pro Web Edition - Main Engine (Professional Version)
 * Author: 333xmz333
 * Link: https://raw.githubusercontent.com/gqmkdzkldzqmdkds/mInib/refs/heads/main/main.js
 */

(function() {
    'use strict';

    window.WPE_CORE = {
        activeSocket: null,
        isLogging: false,
        filters: [], // { search: "", replace: "", active: true }

        init() {
            console.log("%c[WPE Core]: Engine Starting...", "color: #f1c40f; font-weight: bold;");
            this.hookWebSockets();
            this.hookXHR();
            this.setupUIBridge();
        },

        // 1. اعتراض الـ WebSockets (الأهم للألعاب)
        hookWebSockets() {
            const self = this;
            const NativeWebSocket = window.WebSocket;

            window.WebSocket = function(...args) {
                const socket = new NativeWebSocket(...args);
                self.activeSocket = socket;

                // اعتراض الاستقبال (RECV)
                socket.addEventListener('message', function(event) {
                    if (window.WPE_UI && window.WPE_UI.isLogging) {
                        let data = event.data;
                        // تطبيق الفلاتر قبل العرض
                        data = self.applyFilters(data);
                        window.WPE_UI.logPacket('WS', data, 'RECV');
                    }
                });

                // اعتراض الإرسال (SENT)
                const originalSend = socket.send;
                socket.send = function(data) {
                    let finalData = data;
                    if (window.WPE_UI && window.WPE_UI.isLogging) {
                        finalData = self.applyFilters(data);
                        window.WPE_UI.logPacket('WS', finalData, 'SENT');
                    }
                    return originalSend.apply(this, [finalData]);
                };

                return socket;
            };
            
            // استرجاع الـ Prototype لضمان التوافق
            window.WebSocket.prototype = NativeWebSocket.prototype;
        },

        // 2. اعتراض طلبات HTTP (XHR)
        hookXHR() {
            const self = this;
            const open = XMLHttpRequest.prototype.open;
            XMLHttpRequest.prototype.open = function(method, url) {
                this.addEventListener('load', function() {
                    if (window.WPE_UI && window.WPE_UI.isLogging) {
                        window.WPE_UI.logPacket('XHR', this.responseText, 'RECV');
                    }
                });
                return open.apply(this, arguments);
            };
        },

        // 3. نظام الفلاتر (Search & Replace)
        applyFilters(data) {
            let processed = data;
            if (typeof processed !== 'string') return processed;

            this.filters.forEach(f => {
                if (f.active && processed.includes(f.search)) {
                    processed = processed.split(f.search).join(f.replace);
                    console.log(`%c[WPE Filter]: Swapped ${f.search} -> ${f.replace}`, "color: #e67e22");
                }
            });
            return processed;
        },

        // 4. دالة الحقن (تستدعيها الواجهة)
        injectPacket(payload) {
            if (this.activeSocket && this.activeSocket.readyState === 1) {
                try {
                    // محاولة تحويل النص إلى JSON إذا كان يبدو كـ JSON
                    let dataToSend = payload;
                    if (payload.startsWith('{') || payload.startsWith('[')) {
                        dataToSend = payload; // نرسله كنص JSON
                    }
                    
                    this.activeSocket.send(dataToSend);
                    window.WPE_UI.logPacket('INJECT', dataToSend, 'INJECTED');
                } catch (e) {
                    console.error("Injection Failed:", e);
                }
            } else {
                alert("Error: No active WebSocket connection found! Perform an action in-game first.");
            }
        },

        // 5. جسر التواصل مع الواجهة
        setupUIBridge() {
            // ربط دالة الحقن لتتمكن UI.js من رؤيتها
            window.WPE_CORE.injectPacket = this.injectPacket.bind(this);
        }
    };

    // تشغيل المحرك
    window.WPE_CORE.init();
})();
