import { Client } from "@stomp/stompjs";
import { useEffect, useRef, useState } from "react";
import SockJS from "sockjs-client";

function App() {
  const clientRef = useRef(null);
  const canvasRef = useRef(null);
  const [color, setColor] = useState('#000000');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState([]);
  const [strokes, setStrokes] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [reactions, setReactions] = useState([]);
  const [showEmojiDialog, setShowEmojiDialog] = useState(false);

  useEffect(() => {
    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

    const client = new Client({
      connectHeaders: {},
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      webSocketFactory: () => new SockJS(wsUrl),
      onWebSocketError: (error) => console.error('WebSocket error:', error),
    });

    client.onConnect = (frame) => {
      console.log('Connected to server: ', frame);

      client.subscribe('/topic/drawings', (message) => {
        const receivedStroke = JSON.parse(message.body);
        setStrokes((prev) => [...prev, receivedStroke]);
      });

      client.subscribe('/topic/comments', (message) => {
        const receivedComment = JSON.parse(message.body);
        setComments((prev) => [...prev, receivedComment]);
      });

      client.subscribe('/topic/reactions', (message) => {
        const receivedReaction = JSON.parse(message.body);
        const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setReactions((prev) => [...prev, { ...receivedReaction, id: uniqueId }]);
      });

      client.subscribe('/topic/erase', (message) => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setStrokes([]);
      });
    };

    client.onStompError = (frame) => {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
    };

    // ✅ set ref and activate here
    clientRef.current = client;
    client.activate();

    return () => {
      client.deactivate();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokes.forEach((stroke) => drawStroke(ctx, stroke));
  }, [strokes]);

  useEffect(() => {
    if (reactions.length === 0) return;
    const timers = reactions.map((reaction) =>
      setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== reaction.id));
      }, 3000)
    );
    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, [reactions]);

  const drawStroke = (ctx, stroke) => {
    if (stroke.points && stroke.points.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.strokeStyle = stroke.color || '#000000';
      ctx.lineWidth = stroke.width || 2;
      ctx.stroke();
    }
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    const { offsetX, offsetY } = e.nativeEvent;
    setCurrentStroke([{ x: offsetX, y: offsetY }]);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = e.nativeEvent;
    setCurrentStroke((prev) => [...prev, { x: offsetX, y: offsetY }]);
  };

  const endDrawing = () => {
    setIsDrawing(false);
    if (currentStroke.length > 0) {
      const stroke = {
        points: currentStroke,
        color: color,
        width: 2,
      };
      clientRef.current.publish({
        destination: '/app/draw',
        body: JSON.stringify(stroke),
      });
      setStrokes((prev) => [...prev, stroke]);
      setCurrentStroke([]);
    }
  };

  const eraseCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokes([]);
    clientRef.current.publish({
      destination: '/app/erase',
      body: JSON.stringify({ action: "erase" }),
    });
  };

  const exportImage = () => {
    const canvas = canvasRef.current;
    const scale = 2;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width * scale;
    exportCanvas.height = canvas.height * scale;
    const ctx = exportCanvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.drawImage(canvas, 0, 0);
    const dataURL = exportCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = 'whiteboard_export.png';
    link.click();
  };

  const sendComment = () => {
    if (commentText.trim()) {
      const comment = { text: commentText, timestamp: new Date().toISOString() };
      clientRef.current.publish({
        destination: '/app/comment',
        body: JSON.stringify(comment),
      });
      setCommentText('');
    }
  };

  const addReaction = (emoji) => {
    const reaction = { emoji, x: 50, y: 100 };
    clientRef.current?.publish({
      destination: '/app/reaction',
      body: JSON.stringify(reaction),
    });
    setShowEmojiDialog(false);
  };

  const canvasWidth = Math.max(260, window.innerWidth - 410);
  const canvasHeight = Math.max(280, window.innerHeight - 175);

  return (
    <>
      <div
        style={{
          backgroundColor: '#f5f5f5',
          minHeight: '100vh',
          fontFamily: 'Arial, sans-serif',
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
        }}
      >
        <h1 style={{ textAlign: 'center', color: '#333', margin: '20px 0' }}>Collaborative Whiteboard</h1>
        <div style={{ display: 'flex', flex: 1, minWidth: 0, gap: '20px', padding: '0 20px' }}>
          {/* Whiteboard Section */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                style={{ width: '40px', height: '40px', padding: '0', border: 'none', cursor: 'pointer', borderRadius: '5px', marginRight: '10px' }}
              />
              <button
                onClick={eraseCanvas}
                style={{
                  padding: '8px 15px',
                  fontSize: '1em',
                  backgroundColor: '#f44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  marginRight: '10px',
                  transition: 'background-color 0.3s',
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = '#d32f2f')}
                onMouseOut={(e) => (e.target.style.backgroundColor = '#f44336')}
              >
                Erase
              </button>
              <button
                onClick={exportImage}
                style={{
                  padding: '8px 15px',
                  fontSize: '1em',
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s',
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = '#45a049')}
                onMouseOut={(e) => (e.target.style.backgroundColor = '#4CAF50')}
              >
                Export
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              style={{
                border: '2px solid #333',
                borderRadius: '10px',
                boxShadow: '0 6px 12px rgba(0, 0, 0, 0.2)',
                display: 'block',
                maxWidth: '100%',
              }}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={endDrawing}
              onMouseOut={endDrawing}
            />
          </div>

          {/* Comments Section */}
          <div
            style={{
              width: '320px',
              flexShrink: 0,
              border: '2px solid #333',
              backgroundColor: '#fff',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              zIndex: 2,
              padding: '15px',
              borderRadius: '10px 0 0 10px',
              boxShadow: '0 6px 12px rgba(0, 0, 0, 0.2)',
              height: `${canvasHeight}px`,
              marginTop: '50px',
              overflow: 'hidden',
            }}
          >
            {/* Caption */}
            <h2 style={{ color: '#333', margin: '10px', textAlign: 'center' }}>Comments</h2>
            {/* Scrollable Comments */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
              {comments.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    color: '#999',
                    fontStyle: 'italic',
                    marginTop: '20px',
                    fontSize: '14px',
                  }}
                >
                  😶 No comments yet...
                </div>
              ) : (
                comments.map((comment, index) => (
                  <div
                    key={index}
                    style={{
                      marginBottom: '10px',
                      padding: '12px',
                      border: '1px solid #ddd',
                      borderRadius: '5px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>{comment.text}</span>
                    <small style={{ color: '#666', flexShrink: 0 }}>
                      {new Date(comment.timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                    </small>
                  </div>
                ))
              )}
            </div>

            {/* Input Row Fixed at Bottom */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px',
                borderTop: '1px solid #ddd',
              }}
            >
              <span
                style={{ fontSize: '24px', cursor: 'pointer', marginRight: '10px' }}
                onClick={() => setShowEmojiDialog(!showEmojiDialog)}
              >
                😊
              </span>
              {showEmojiDialog && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '60px',
                    left: '10px',
                    backgroundColor: '#fff',
                    border: '1px solid #ddd',
                    borderRadius: '5px',
                    padding: '10px',
                    zIndex: 30,
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  {['👍', '❤️', '😂', '😮', '🎉'].map((emoji) => (
                    <span
                      key={emoji}
                      style={{ fontSize: '24px', cursor: 'pointer', margin: '0 5px' }}
                      onClick={() => addReaction(emoji)}
                    >
                      {emoji}
                    </span>
                  ))}
                </div>
              )}
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '5px', flex: 1, minWidth: 0, marginRight: '10px' }}
              />
              <button
                onClick={sendComment}
                style={{
                  padding: '8px 15px',
                  fontSize: '1em',
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Reactions Floating */}
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 50,
          }}
        >
          {reactions.map((reaction) => (
            <span
              key={reaction.id}
              style={{
                position: 'absolute',
                left: `${reaction.x ?? 50}%`,
                transform: 'translateX(-50%)',
                fontSize: '28px',
                animation: 'riseAndFade 3s linear forwards',
              }}
            >
              {reaction.emoji}
            </span>
          ))}
        </div>

        <style>
          {`
            @keyframes riseAndFade {
              0% { bottom: 10%; opacity: 1; }
              100% { bottom: 90%; opacity: 0; }
            }
            body {
              margin: 0;
              overflow: hidden;
            }
          `}
        </style>
      </div>
    </>
  );
}

export default App;