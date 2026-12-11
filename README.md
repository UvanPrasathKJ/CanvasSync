# 🖌️ CanvasSync – Real-Time Collaborative Whiteboard

**Draw together. Share ideas. Collaborate instantly.**

CanvasSync is a real-time collaborative whiteboard platform that brings multiple users into a shared digital drawing space. It allows participants to create and communicate ideas visually while keeping their canvas synchronized through live WebSocket messaging.

## 🌟 About the Project

Collaboration becomes easier when everyone can contribute to the same workspace.

CanvasSync provides a shared drawing environment where users can sketch, illustrate ideas, and make changes while other connected participants see those changes in real time.

The application combines a React-based interface with a Java Spring Boot backend. STOMP messaging over WebSockets handles communication between connected clients, making drawing synchronization possible without repeatedly refreshing the application.

## 🚀 What Makes It Useful?

- **Shared Drawing Space:** Work on a common canvas instead of exchanging separate screenshots or drawings.
- **Live Stroke Synchronization:** Drawing actions are communicated to other connected participants.
- **Personalized Drawing:** Select colours and customize the appearance of your strokes.
- **One-Click Canvas Reset:** Start a fresh workspace by clearing the existing canvas.
- **Save Your Work:** Export the current canvas as a PNG image.
- **Multi-Window Collaboration:** Open the application in multiple browser windows to experience synchronized drawing.

## 🧩 Technology Behind CanvasSync

| Component | Technology | Responsibility |
|---|---|---|
| User Interface | React | Interactive whiteboard experience |
| Programming Language | Java | Backend application logic |
| Backend Framework | Spring Boot | Handles incoming drawing messages |
| Communication | WebSocket | Persistent real-time connection |
| Messaging Protocol | STOMP | Structured message exchange |
| Connection Support | SockJS | WebSocket fallback support |
| Drawing Engine | HTML5 Canvas | Renders strokes and drawings |
| Development Server | Vite | Frontend development and bundling |
| Build Management | Maven, npm | Dependency and build management |
| Source Management | Git, GitHub | Version control |

## ⚡ How CanvasSync Works

The application uses an event-driven communication approach.

**Drawing to synchronization workflow:**

1. A participant starts drawing on the canvas.
2. React captures the pointer movement and converts it into drawing information.
3. The drawing information is packaged into a message.
4. The STOMP client forwards the message to the Spring Boot application.
5. The backend distributes the event to clients subscribed to the shared drawing channel.
6. Other participants receive the event and render the corresponding stroke on their canvases.

This process allows multiple participants to contribute to the same visual workspace.

## 🔄 System Communication

```text
       PARTICIPANT A              PARTICIPANT B
             |                          |
             v                          v
       React Canvas                React Canvas
             |                          ^
             v                          |
        STOMP Client                STOMP Client
             |                          ^
             +-----------+--------------+
                         |
                    WebSocket
                         |
                         v
                 SPRING BOOT
                    BACKEND
                         |
                         v
                  STOMP BROKER
                         |
                         v
                  SHARED CHANNEL
                         |
                  Drawing Events
                         |
                         v
                 CONNECTED USERS
```

## 📡 Messaging Channels

The application uses dedicated messaging destinations to handle drawing and canvas operations.

| Endpoint | Communication |
|---|---|
| `/ws` | Establishes the WebSocket connection |
| `/app/draw` | Publishes drawing information |
| `/topic/drawings` | Distributes drawing updates |
| `/app/erase` | Sends canvas clearing requests |
| `/topic/erase` | Notifies connected clients about canvas clearing |

## 🛠️ Running the Project Locally

### Requirements

- Java JDK
- Node.js and npm
- Git

### Step 1 – Get the Source Code

```bash
git clone https://github.com/YOUR-USERNAME/collaborative-whiteboard.git
cd collaborative-whiteboard
```

### Step 2 – Launch the Backend

```bash
cd collabrative-without-backend
mvnw.cmd spring-boot:run
```

Backend address:

`http://localhost:8080`

### Step 3 – Launch the Frontend

Open a second terminal:

```bash
cd whiteboard-frontend
npm install
npm run dev
```

Frontend address:

`http://localhost:5173`

### Step 4 – Try Collaborative Drawing

1. Open the frontend in your browser.
2. Open the same URL in another browser window.
3. Draw on either canvas.
4. Observe the drawing updates received by the other connected client.

## 📚 What I Learned

Building CanvasSync helped me understand how frontend interactions can be connected to backend messaging systems.

Key concepts explored:

- Connecting React applications with Spring Boot services.
- Establishing persistent WebSocket connections.
- Understanding STOMP destinations and message brokers.
- Capturing and rendering pointer movements using HTML Canvas.
- Synchronizing application events across multiple clients.
- Structuring a full-stack application with separate frontend and backend modules.

## 🔮 Future Improvements

- Unique user identities and participant indicators.
- Multiple drawing tools and adjustable brush sizes.
- Undo and redo functionality.
- Shared drawing session management.
- Persistent canvas storage.
- Live participant presence indicators.
---

*An exploration of real-time web communication, interactive graphics, and collaborative application development.*
