# Real-Time Chat Application

This is a full-stack real-time chat application built with Node.js, Express, Socket.io, and MongoDB. It features secure JWT authentication, private messaging, and room-based communication with a premium Glassmorphism UI.

## Features
- Secure Login & Registration (bcrypt & JWT)
- Real-time messaging with Socket.io
- Private Chat (One-on-One)
- Public Rooms (#general, #random)
- Premium Glassmorphism UI
- Persistent Chat History in MongoDB
- Online Status Tracking
- Typing Indicators

## Prerequisites
- Node.js installed
- MongoDB installed and running locally (or a MongoDB Atlas URI)

## Setup Instructions

1. **Install Dependencies**:
   Run the following command in the project root folder:
   ```bash
   npm install express socket.io mongoose bcryptjs jsonwebtoken cors dotenv
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory (one has been created for you) with the following content:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/chat-app
   JWT_SECRET=your_secret_key_here
   ```

3. **Start the Server**:
   ```bash
   npm start
   ```

4. **Access the App**:
   Open [http://localhost:5000](http://localhost:5000) in your browser.

## Project Structure
- `server/`: Backend logic (Express, Socket.io, MongoDB models)
- `client/`: Frontend assets (HTML, CSS, JS)
- `client/js/app.js`: Main frontend logic & Auth
- `client/js/socket.js`: Real-time chat logic

## NPM Packages Required
- `express`: Web framework
- `socket.io`: Real-time engine
- `mongoose`: MongoDB ODM
- `bcryptjs`: Password hashing
- `jsonwebtoken`: Authentication tokens
- `cors`: Cross-Origin Resource Sharing
- `dotenv`: Environment variable management
