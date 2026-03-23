// main.js - محرك اعتراض الباكتات وإعادة إرسالها
(function() {
    'use strict';

    let isLogging = false;
    let activeSocket = null;

    // تشغيل الواجهة
    WPE_UI.createWindow();

    // ربط الأزرار
    document.getElementById('start-btn').onclick = () => { isLogging = true; alert("Logging Started"); };
    document.getElementById('stop-btn').onclick = () => { isLogging = false; };
    document.getElementById('clear-btn').onclick = () => { document.getElementById('packet-list').innerHTML = ''; };

    // ميزة إرسال باكت يدوي (Packet Injector)
    document.getElementById('send-btn').onclick = () => {
        const rawData = document.getElementById('packet-input').value;
        if (activeSocket && activeSocket.readyState === WebSocket.OPEN) {
            try {
                // محاولة إرسال البيانات سواء كانت نص أو JSON
                activeSocket.send(rawData); 
                WPE_UI.logPacket('WS', rawData, 'INJECTED');
            } catch (e) {
                console.error("Failed to send packet:", e);
            }
        } else {
            alert("No active WebSocket connection found!");
        }
    };

    // --- اعتراض الـ WebSocket ---
    const NativeWebSocket = window.WebSocket;
    window.WebSocket = function(...args) {
        const socket = new NativeWebSocket(...args);
        activeSocket = socket; // حفظ السوكيت النشط لإعادة الإرسال لاحقاً

        // اعتراض الرسائل المستلمة من السيرفر
        socket.addEventListener('message', (event) => {
            if (isLogging) {
                WPE_UI.logPacket('WS', event.data, 'RECV');
            }
        });

        // اعتراض الرسائل المرسلة من العميل (المتصفح)
        const originalSend = socket.send;
        socket.send = function(data) {
            if (isLogging) {
                WPE_UI.logPacket('WS', data, 'SENT');
            }
            return originalSend.apply(this, arguments);
        };

        return socket;
    };

})();