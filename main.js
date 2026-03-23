/**
 * WPE Pro Web Edition - Core Engine
 * Author: 333xmz333
 * Description: Advanced WebSocket/XHR Packet Interceptor & Injector
 */

(function() {
    'use strict';

    // حالة الأداة
    const WPE_CORE = {
        isLogging: false,
        activeSocket: null,
        interceptedPackets: [],
        filters: [], // ميزة الفلاتر المتقدمة
        
        init() {
            console.log("%c[WPE Pro]: Engine Initialized. Waiting for connections...", "color: #f1c40f; font-weight: bold;");
            this.setupHooks();
            this.bindUIEvents();
        },

        // 1. اعتراض القنوات (Hooks)
        setupHooks() {
            const self = this;

            // اعتراض WebSockets
            const NativeWebSocket = window.WebSocket;
            window.WebSocket = function(...args) {
                const socket = new NativeWebSocket(...args);
                self.activeSocket = socket;

                // عند استقبال باكت من السيرفر
                socket.addEventListener('message', (event) => {
                    if (self.isLogging) {
                        let data = event.data;
                        // تطبيق الفلاتر قبل العرض (إذا وجدت)
                        data = self.applyFilters(data, 'RECV');
                        WPE_UI.logPacket('WS', data, 'RECV');
                    }
                });

                // عند إرسال باكت من العميل
                const originalSend = socket.send;
                socket.send = function(data) {
                    if (self.isLogging) {
                        // تطبيق الفلاتر قبل الإرسال للسيرفر
                        let modifiedData = self.applyFilters(data, 'SENT');
                        WPE_UI.logPacket('WS', modifiedData, 'SENT');
                        return originalSend.apply(this, [modifiedData]);
                    }
                    return originalSend.apply(this, arguments);
                };

                return socket;
            };
        },

        // 2. تطبيق الفلاتر (مثل WPE Pro الأصلي)
        applyFilters(data, direction) {
            let processedData = data;
            this.filters.forEach(filter => {
                if (filter.active && direction === filter.direction) {
                    if (typeof processedData === 'string' && processedData.includes(filter.search)) {
                        processedData = processedData.replace(new RegExp(filter.search, 'g'), filter.replace);
                        console.log(`%c[Filter Applied]: ${filter.search} -> ${filter.replace}`, "color: #e67e22");
                    }
                }
            });
            return processedData;
        },

        // 3. ربط أزرار الواجهة بالمحرك
        bindUIEvents() {
            window.addEventListener('load', () => {
                const startBtn = document.getElementById('start-btn');
                const stopBtn = document.getElementById('stop-btn');
                const sendBtn = document.getElementById('send-btn');
                const input = document.getElementById('packet-input');

                if(startBtn) startBtn.onclick = () => { this.isLogging = true; };
                if(stopBtn) stopBtn.onclick = () => { this.isLogging = false; };
                
                if(sendBtn) {
                    sendBtn.onclick = () => {
                        if (this.activeSocket && this.activeSocket.readyState === 1) {
                            try {
                                const payload = input.value;
                                this.activeSocket.send(payload);
                                WPE_UI.logPacket('WS', payload, 'INJECTED');
                            } catch (e) {
                                alert("Error sending packet: " + e.message);
                            }
                        } else {
                            alert("No active connection found! Please refresh or perform an action in-game.");
                        }
                    };
                }
            });
        }
    };

    WPE_CORE.init();
})();
