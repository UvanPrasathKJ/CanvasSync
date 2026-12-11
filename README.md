# CoCanvas — Real-Time Collaborative Whiteboard

A multi-user whiteboard workspace built with **React** and **Spring Boot**, powered by **WebSockets (STOMP over SockJS)** so connected sessions stay synchronized across strokes, clears, comments, and live reactions.

## What You Can Do

* **Live Sketching & Color Selection:** Draw freehand strokes on an HTML5 `<canvas>` with color switching and instant broadcast to connected peers via `/app/draw` → `/topic/drawings`.
* **Synchronized Canvas Reset:** Clear the board for everyone in the session using `/app/erase` → `/topic/erase`.
* **High-DPI PNG Snapshot:** Export the current canvas at 2x resolution as `whiteboard_export.png` straight from the browser.
* **Persistent-Style Discussion Sidebar:** Post timestamped comments through `/app/comment` → `/topic/comments` inside a dedicated side panel with an empty-state prompt and bottom input bar.
* **Ephemeral Floating Reactions:** Pick an emoji (`👍`, `❤️`, `😂`, `😮`, `🎉`) to emit `/app/reaction` → `/topic/reactions`, animating rising emojis that automatically expire after 3 seconds.

## Architecture Overview

```text
[React + Vite Client]
   ├── Canvas & Toolbar ──▶ /app/draw & /app/erase ──┐
   ├── Comments Drawer  ──▶ /app/comment            ──┼──▶ [Spring Boot STOMP Broker]
   └── Reaction Picker  ──▶ /app/reaction           ──┘          │
                                                                ▼
                                           Broadcasts to /topic/drawings, /topic/erase,
                                           /topic/comments, and /topic/reactions
