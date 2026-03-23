// ui.js - واجهة المستخدم الرسومية للأداة
const WPE_UI = {
    createWindow() {
        const container = document.createElement('div');
        container.id = 'wpe-pro-ui';
        container.style = `
            position: fixed; top: 20px; right: 20px; width: 450px; height: 550px;
            background: #2c3e50; border: 2px solid #95a5a6; border-radius: 8px;
            color: white; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            z-index: 999999; display: flex; flex-direction: column; box-shadow: 0 0 20px rgba(0,0,0,0.5);
        `;

        container.innerHTML = `
            <div id="wpe-header" style="padding: 10px; background: #34495e; cursor: move; border-bottom: 1px solid #7f8c8d; display: flex; justify-content: space-between;">
                <span>WPE Pro Web - 333xmz333 Edition</span>
                <button id="close-wpe" style="background:red; color:white; border:none; cursor:pointer;">X</button>
            </div>
            <div style="padding: 10px; display: flex; gap: 5px; background: #1a252f;">
                <button id="start-btn" style="background:#27ae60; color:white; border:none; padding:5px 15px; cursor:pointer;">Start Logging</button>
                <button id="stop-btn" style="background:#c0392b; color:white; border:none; padding:5px 15px; cursor:pointer;">Stop</button>
                <button id="clear-btn" style="background:#7f8c8d; color:white; border:none; padding:5px 15px; cursor:pointer;">Clear</button>
            </div>
            <div id="packet-list" style="flex: 1; overflow-y: auto; background: #000; font-family: monospace; font-size: 12px; padding: 5px;">
                </div>
            <div style="height: 120px; background: #34495e; padding: 10px; border-top: 1px solid #7f8c8d;">
                <label>Manual Packet Sender:</label>
                <input id="packet-input" type="text" placeholder='{"type":"move", "x":10}' style="width: 100%; margin-top:5px; background:#000; color:#00ff00; border:1px solid #7f8c8d; padding:5px;">
                <button id="send-btn" style="width: 100%; margin-top:5px; background:#2980b9; color:white; border:none; padding:5px; cursor:pointer;">Send Packet (Inject)</button>
            </div>
        `;

        document.body.appendChild(container);
        this.setupDragging(container);
    },

    logPacket(type, data, direction) {
        const list = document.getElementById('packet-list');
        const entry = document.createElement('div');
        const color = direction === 'SENT' ? '#ff00ff' : '#00ffff';
        entry.style = `border-bottom: 1px solid #222; padding: 2px; color: ${color};`;
        entry.innerHTML = `[${new Date().toLocaleTimeString()}] [${direction}] ${JSON.stringify(data)}`;
        list.appendChild(entry);
        list.scrollTop = list.scrollHeight;
    },

    setupDragging(el) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        document.getElementById('wpe-header').onmousedown = (e) => {
            e.preventDefault();
            pos3 = e.clientX; pos4 = e.clientY;
            document.onmouseup = () => { document.onmouseup = null; document.onmousemove = null; };
            document.onmousemove = (e) => {
                pos1 = pos3 - e.clientX; pos2 = pos4 - e.clientY;
                pos3 = e.clientX; pos4 = e.clientY;
                el.style.top = (el.offsetTop - pos2) + "px";
                el.style.left = (el.offsetLeft - pos1) + "px";
            };
        };
    }
};