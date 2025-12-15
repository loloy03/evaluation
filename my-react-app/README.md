# Kabaw Chat Client

A modern, real-time WebSocket chat client built with React, Vite, and Tailwind CSS.

![Chat Interface](https://img.shields.io/badge/React-19.2.0-61dafb?logo=react)
![WebSocket](https://img.shields.io/badge/WebSocket-Real--time-green)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)

## Features

✨ **Real-time Messaging** - Instant WebSocket communication  
🎨 **Modern UI** - Beautiful gradient design with glassmorphism effects  
📱 **Fully Responsive** - Works perfectly on mobile, tablet, and desktop  
🔄 **Live Updates** - Messages appear instantly without page refresh  
🆔 **User Identification** - Unique user IDs for each connection  
🎯 **Channel Support** - Join different chat channels  
⚡ **Fast & Lightweight** - Built with Vite for optimal performance  

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **WebSocket API** - Real-time communication
- **Docker** - Containerization
- **Nginx** - Production web server

## Prerequisites

### Option 1: Docker (Recommended)
- Docker
- Docker Compose

### Option 2: Local Development
- Node.js 18+ 
- npm or yarn
- Go 1.21+ (for WebSocket server)

## Quick Start with Docker

The easiest way to run both the WebSocket server and chat client:

```bash
# Clone the repositories
git clone https://github.com/kabaw-ai/kabaw-sockets.git
git clone <your-chat-client-repo>

# Ensure directory structure:
# evaluation/
#   ├── kabaw-sockets/
#   └── my-react-app/

# Navigate to chat client directory
cd my-react-app

# Start both services with Docker Compose
docker-compose up --build
```

The application will be available at:
- **Chat Client:** http://localhost:3000
- **WebSocket Server:** ws://localhost:8080/ws
- **Server Health:** http://localhost:8080/health

To stop the services:
```bash
docker-compose down
```

## Local Development Setup

### Step 1: Start the WebSocket Server

```bash
cd ../kabaw-sockets
go mod tidy
go run main.go
```

The server will start on port 8080.

### Step 2: Start the Chat Client

```bash
cd my-react-app
npm install
npm run dev
```

The client will start on http://localhost:5173

## Usage

1. **Enter Your Details**
   - Input your display name
   - Enter a channel name (default: "general")
   - Click "Connect to Chat"

2. **Start Chatting**
   - Type your message in the input field
   - Press Enter or click Send
   - See messages appear in real-time

3. **Features to Try**
   - Open multiple browser tabs to simulate multiple users
   - Try different channels
   - Watch for simulated bot messages in the "general" channel

## WebSocket Connection

The client connects to: `ws://localhost:8080/ws?username={name}&channel={channel}`

### Message Format

**Outgoing (Client → Server):**
```json
{
  "type": "message",
  "content": "Hello, world!"
}
```

**Incoming (Server → Client):**
```json
{
  "type": "message",
  "username": "JohnDoe",
  "user_id": "a1b2c3d4e5f6789012345678",
  "content": "Hello, world!",
  "timestamp": "2025-12-15T15:30:00Z",
  "channel": "general"
}
```

## Building for Production

### Docker Build
```bash
docker build -t kabaw-chat-client .
docker run -p 3000:80 kabaw-chat-client
```

### Manual Build
```bash
npm run build
npm run preview
```

## Project Structure

```
my-react-app/
├── src/
│   ├── App.jsx           # Main chat component with WebSocket logic
│   ├── main.jsx          # React entry point
│   ├── index.css         # Global styles
│   └── assets/           # Static assets
├── public/               # Public files
├── Dockerfile            # Docker configuration
├── docker-compose.yml    # Multi-container setup
├── nginx.conf            # Nginx configuration
├── package.json          # Dependencies
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
└── README.md             # This file
```

## Browser Console Logging

The app logs all WebSocket activity to the browser console:

- `[FRONTEND-CONNECT]` - Connection attempts and success
- `[FRONTEND-MESSAGE]` - Incoming messages
- `[FRONTEND-SEND]` - Outgoing messages
- `[FRONTEND-ERROR]` - Connection errors
- `[FRONTEND-DISCONNECT]` - Disconnections
- `[FRONTEND-USER-ID]` - User ID assignment

Open DevTools (F12) → Console to view detailed logs.

## Environment Variables

No environment variables required! The app connects to `localhost:8080` by default.

To change the WebSocket URL, modify the `connectWebSocket` function in `src/App.jsx`:

```javascript
const wsUrl = `ws://your-server:8080/ws?username=${username}&channel=${channel}`
```

## Troubleshooting

**WebSocket Connection Refused**
- Ensure the WebSocket server is running on port 8080
- Check server logs: `curl http://localhost:8080/health`

**CORS Issues**
- The kabaw-sockets server is configured to allow all origins
- No CORS configuration needed

**Docker Issues**
- Ensure Docker and Docker Compose are installed
- Check that ports 3000 and 8080 are not in use
- Run `docker-compose logs` to view container logs

**Build Errors**
- Clear node_modules: `rm -rf node_modules package-lock.json`
- Reinstall: `npm install`
- Clear Docker cache: `docker-compose down -v`

## Demo Video

[Link to screencast demonstration]

## Submission Details

**Completed for:** Kabaw AI Technical Evaluation  
**Deadline:** December 31, 2025  
**Features Implemented:**
- ✅ WebSocket connection to kabaw-sockets server
- ✅ Real-time message receiving and display
- ✅ Message sending functionality
- ✅ User and channel identification
- ✅ Modern, responsive UI
- ✅ Docker containerization
- ✅ Production-ready build

## License

MIT

## Author

[Your Name]  
[Your Email]  
[Your GitHub]

---

Built with ❤️ using React, Vite, and WebSockets
