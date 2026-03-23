/**
 * WPE Pro Web - Miniblox Edition
 * Special Handling for Fast Connections
 */
(function() {
    'use strict';

    window.WPE_CORE = {
        activeSocket: null,
        packetBuffer: [], // مخزن للباكتات التي تصل قبل ضغطة الزر
        
        init() {
            this.hookWebSockets();
            console.log("%c[WPE Pro]: Engine Ready & Hooked.", "color: #00ff00");
        },

        hookWebSockets() {
            const self = this;
            const NativeWebSocket = window.WebSocket;

            window.WebSocket = function(...args) {
                const socket = new NativeWebSocket(...args);
                self.activeSocket = socket;

                // اعتراض الاستقبال
                socket.addEventListener('message', function(event) {
                    self.processPacket(event.data, 'RECV');
                });

                // اعتراض الإرسال
                const originalSend = socket.send;
                socket.send = function(data) {
                    self.processPacket(data, 'SENT');
                    return originalSend.apply(this, arguments);
                };

                return socket;
            };
            window.WebSocket.prototype = NativeWebSocket.prototype;
        },

        processPacket(data, dir) {
            // إذا كان المستخدم ضغط Start، نعرض فوراً
            if (window.WPE_UI && window.WPE_UI.isLogging) {
                window.WPE_UI.logPacket('WS', data, dir);
            } else {
                // إذا لم يضغط بعد، نحتفظ بآخر 50 باكت في الذاكرة
                this.packetBuffer.push({data, dir, time: new Date()});
                if(this.packetBuffer.length > 50) this.packetBuffer.shift();
            }
        },

        injectPacket(payload) {
            if (this.activeSocket && this.activeSocket.readyState === 1) {
                this.activeSocket.send(payload);
                window.WPE_UI.logPacket('INJECT', payload, 'INJECTED');
            } else {
                alert("No active socket! Try moving in-game first.");
            }
        }
    };

    window.WPE_CORE.init();
})();
