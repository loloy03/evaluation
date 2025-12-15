# Kabaw Chat Client

A real-time WebSocket chat client built with React.

## Prerequisites

- Docker and Docker Compose
- OR Node.js 18+ and Go 1.21+ for local development

## Quick Start (Docker)

1. Clone the repositories:
```bash
git clone https://github.com/kabaw-ai/kabaw-sockets.git
git clone <your-chat-client-repo>
```

2. Ensure directory structure:
```
evaluation/
├── kabaw-sockets/
└── my-react-app/
```

3. Start both services:
```bash
cd my-react-app
docker compose -f docker-compose.yml up --build
```

4. Open http://localhost:3000 in your browser

5. Stop services:
```bash
docker compose -f docker-compose.yml down
```

## Local Development (Without Docker)

1. Start the WebSocket server:
```bash
cd kabaw-sockets
go mod tidy
go run main.go
```

2. In a new terminal, start the chat client:
```bash
cd my-react-app
npm install
npm run dev
```

3. Open http://localhost:5173 in your browser

## Endpoints

- Chat Client: http://localhost:3000 (Docker) or http://localhost:5173 (local)
- WebSocket Server: ws://localhost:8080/ws
- Server Health: http://localhost:8080/health

## Usage

1. Enter your display name and channel name
2. Click "Connect to Chat"
3. Start sending and receiving messages in real-time

## Tech Stack

- React 19
- Vite
- Tailwind CSS
- WebSocket API
- Docker
- Nginx
