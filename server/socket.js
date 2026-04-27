const User = require('./models/User');
const Message = require('./models/Message');

const socketLogic = (io) => {
    const onlineUsers = new Map(); // userId -> { socketId, username }

    io.on('connection', (socket) => {
        console.log('New client connected:', socket.id);

        // User joins
        socket.on('join', async ({ userId, username }) => {
            if (!userId) return;
            
            socket.userId = userId;
            socket.username = username;
            
            // Join a private room named by userId for private messages
            socket.join(userId);
            
            // Mark user as online in DB
            await User.findByIdAndUpdate(userId, { isOnline: true });
            
            // Add to online users map
            onlineUsers.set(userId, { socketId: socket.id, username });
            
            // Join general room by default
            socket.currentRoom = 'general';
            socket.join('general');
            
            // Broadcast full online users list to everyone
            io.emit('updateUserList', Array.from(onlineUsers.entries()).map(([id, info]) => ({
                id,
                username: info.username
            })));
            
            // Send back last messages for general
            const messages = await Message.find({ room: 'general' })
                .sort({ timestamp: -1 })
                .limit(50)
                .populate('sender', 'username');
            
            socket.emit('loadMessages', { room: 'general', messages: messages.reverse() });
        });

        // Switch Room
        socket.on('switchRoom', async (room) => {
            if (socket.currentRoom) {
                socket.leave(socket.currentRoom);
            }
            socket.join(room);
            socket.currentRoom = room;
            
            // Load messages for the new room
            const messages = await Message.find({ room })
                .sort({ timestamp: -1 })
                .limit(50)
                .populate('sender', 'username');
            
            socket.emit('loadMessages', { room, messages: messages.reverse() });
        });

        // Send Message
        socket.on('sendMessage', async (data) => {
            const { senderId, content, room, recipientId } = data;
            
            const newMessage = new Message({
                sender: senderId,
                content,
                room: recipientId ? null : (room || 'general'),
                recipient: recipientId || null
            });
            
            await newMessage.save();
            const populatedMsg = await Message.findById(newMessage._id).populate('sender', 'username');

            if (recipientId) {
                // Private message: emit to both sender and recipient rooms
                io.to(recipientId).to(senderId).emit('privateMessage', populatedMsg);
            } else {
                // Room message: emit to room
                io.to(room || 'general').emit('message', populatedMsg);
            }
        });

        // Typing indicator
        socket.on('typing', (data) => {
            const { room, recipientId, typing } = data;
            const typingData = { username: socket.username, typing };
            
            if (recipientId) {
                socket.to(recipientId).emit('typing', typingData);
            } else {
                socket.to(room || 'general').emit('typing', typingData);
            }
        });

        // Disconnect
        socket.on('disconnect', async () => {
            if (socket.userId) {
                onlineUsers.delete(socket.userId);
                await User.findByIdAndUpdate(socket.userId, { isOnline: false });
                
                // Broadcast updated user list
                io.emit('updateUserList', Array.from(onlineUsers.entries()).map(([id, info]) => ({
                    id,
                    username: info.username
                })));
            }
            console.log('Client disconnected');
        });
    });
};

module.exports = socketLogic;
