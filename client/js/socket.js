let socket;
const user = JSON.parse(localStorage.getItem('user'));
const token = localStorage.getItem('token');

if (window.location.pathname.includes('chat.html') && user) {
    socket = io();

    const messagesEnd = document.getElementById('messages');
    const messageForm = document.getElementById('message-form');
    const messageInput = document.getElementById('message-input');
    const onlineUsersList = document.getElementById('online-users');
    const typingIndicator = document.getElementById('typing-indicator');
    const currentChatTitle = document.getElementById('current-chat-title');
    const roomItems = document.querySelectorAll('.list-item[data-room]');

    let currentRoom = 'general';
    let currentRecipientId = null;

    // Join initial state
    socket.emit('join', { userId: user.id, username: user.username });

    // Update user list
    socket.on('updateUserList', (users) => {
        onlineUsersList.innerHTML = '';
        users.forEach(u => {
            if (u.id === user.id) return;
            const div = document.createElement('div');
            div.classList.add('list-item');
            div.innerHTML = `<span>● ${u.username}</span>`;
            div.onclick = () => startPrivateChat(u.id, u.username);
            onlineUsersList.appendChild(div);
        });
    });

    // Handle room switching
    roomItems.forEach(item => {
        item.addEventListener('click', () => {
            const room = item.getAttribute('data-room');
            switchRoom(room);
            
            // UI Update
            roomItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            // Remove active from any user list items if they exist
            document.querySelectorAll('.user-list .list-item').forEach(i => i.classList.remove('active'));
        });
    });

    function switchRoom(room) {
        currentRoom = room;
        currentRecipientId = null;
        currentChatTitle.innerText = `# ${room}`;
        messagesEnd.innerHTML = '';
        socket.emit('switchRoom', room);
    }

    function startPrivateChat(userId, username) {
        currentRoom = null;
        currentRecipientId = userId;
        currentChatTitle.innerText = `@ ${username}`;
        messagesEnd.innerHTML = '';
        
        // UI Update
        roomItems.forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.user-list .list-item').forEach(i => {
            if (i.innerText.includes(username)) i.classList.add('active');
            else i.classList.remove('active');
        });

        // Request messages for this private chat (we'll reuse switchRoom event or create a new one)
        // For now, let's just clear and wait for new messages
    }

    // Load messages
    socket.on('loadMessages', (data) => {
        messagesEnd.innerHTML = '';
        data.messages.forEach(msg => appendMessage(msg));
    });

    // Receive room message
    socket.on('message', (msg) => {
        if (!currentRecipientId && msg.room === currentRoom) {
            appendMessage(msg);
        }
    });

    // Receive private message
    socket.on('privateMessage', (msg) => {
        const isFromRecipient = msg.sender._id === currentRecipientId || msg.sender === currentRecipientId;
        const isFromMe = msg.sender._id === user.id || msg.sender === user.id;
        
        if (currentRecipientId && (isFromRecipient || isFromMe)) {
            appendMessage(msg);
        } else if (!isFromMe) {
            // Logic for notification if not in that chat
            console.log('New private message from:', msg.sender.username);
        }
    });

    // Typing indicator logic
    let typingTimeout;
    messageInput.addEventListener('input', () => {
        socket.emit('typing', { 
            room: currentRoom, 
            recipientId: currentRecipientId, 
            typing: true 
        });
        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            socket.emit('typing', { 
                room: currentRoom, 
                recipientId: currentRecipientId, 
                typing: false 
            });
        }, 2000);
    });

    socket.on('typing', (data) => {
        if (data.typing) {
            typingIndicator.innerText = `${data.username} is typing...`;
        } else {
            typingIndicator.innerText = '';
        }
    });

    // Send message
    messageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const content = messageInput.value.trim();
        if (content) {
            socket.emit('sendMessage', {
                senderId: user.id,
                content,
                room: currentRoom,
                recipientId: currentRecipientId
            });
            messageInput.value = '';
            socket.emit('typing', { 
                room: currentRoom, 
                recipientId: currentRecipientId, 
                typing: false 
            });
        }
    });

    function appendMessage(msg) {
        const div = document.createElement('div');
        const senderId = msg.sender._id || msg.sender;
        const isSent = senderId === user.id;
        div.classList.add('message', isSent ? 'sent' : 'received');

        const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        div.innerHTML = `
            <div class="msg-info">
                <span class="msg-sender">${msg.sender.username || 'User'}</span>
            </div>
            <div class="msg-content">${msg.content}</div>
            <span class="msg-time">${time}</span>
        `;
        
        messagesEnd.appendChild(div);
        messagesEnd.scrollTop = messagesEnd.scrollHeight;
    }
}
