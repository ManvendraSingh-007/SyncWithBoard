package websocket

import (
	"encoding/json"
	"log"
	"github.com/gofiber/contrib/v3/websocket"
)

// Client represents a connected user
type Client struct {
	room   *Room
	conn   *websocket.Conn
	send   chan []byte
	userID int
}

// HandleWS is the handler for the Fiber WebSocket route
func HandleWS(c *websocket.Conn) {
	roomID := c.Params("id")
	if roomID == "" {
		return
	}

	room := GlobalHub.GetOrCreateRoom(roomID)
	
	userID, _ := c.Locals("userID").(int)

	client := &Client{
		room:   room,
		conn:   c,
		send:   make(chan []byte, 256),
		userID: userID,
	}
	
	client.room.register <- client

	// Start read and write pumps
	go client.writePump()
	client.readPump()
}

func (c *Client) readPump() {
	defer func() {
		c.room.unregister <- c
		c.conn.Close()
	}()

	for {
		mt, message, err := c.conn.ReadMessage()
		if err != nil {
			log.Printf("error: %v", err)
			break
		}

		if mt != websocket.TextMessage {
			continue
		}

		var msg Message
		if err := json.Unmarshal(message, &msg); err != nil {
			log.Printf("unmarshal error: %v", err)
			continue
		}

		switch msg.Type {
		case "connect":
			// Handshake: return current state
			response, _ := json.Marshal(Message{
				Type: "connect",
				Data: c.room.GetState(),
			})
			c.send <- response

		case "push":
			// Update state and broadcast
			if err := c.room.HandlePush(c, msg.Data); err != nil {
				log.Printf("handle push error: %v", err)
			}
		
		case "ping":
			pong, _ := json.Marshal(Message{Type: "pong"})
			c.send <- pong
		}
	}
}

func (c *Client) writePump() {
	for {
		message, ok := <-c.send
		if !ok {
			// Hub closed the channel
			c.conn.WriteMessage(websocket.CloseMessage, []byte{})
			return
		}

		if err := c.conn.WriteMessage(websocket.TextMessage, message); err != nil {
			log.Printf("write error: %v", err)
			return
		}
	}
}
