package websocket

import (
	"encoding/json"
	"log"
	"sync"

	"github.com/gofiber/contrib/v3/websocket"
)

type Message struct {
	Type    string          `json:"type"`    // e.g. "cursor", "shape_update", "shape_delete"
	Payload json.RawMessage `json:"payload"`
	BoardID string          `json:"boardId"`
	UserID  int             `json:"userId"`
}

type Client struct {
	Conn    *websocket.Conn
	BoardID string
	UserID  int
}

type Hub struct {
	// Map of BoardID -> Set of Clients
	Rooms      map[string]map[*Client]bool
	Register   chan *Client
	Unregister chan *Client
	Broadcast  chan Message
	mu         sync.Mutex
}

func NewHub() *Hub {
	return &Hub{
		Rooms:      make(map[string]map[*Client]bool),
		Register:   make(chan *Client),
		Unregister: make(chan *Client),
		Broadcast:  make(chan Message),
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.Register:
			h.mu.Lock()
			if h.Rooms[client.BoardID] == nil {
				h.Rooms[client.BoardID] = make(map[*Client]bool)
			}
			h.Rooms[client.BoardID][client] = true
			h.mu.Unlock()
			log.Printf("Client registered to board %s", client.BoardID)

		case client := <-h.Unregister:
			h.mu.Lock()
			if _, ok := h.Rooms[client.BoardID][client]; ok {
				delete(h.Rooms[client.BoardID], client)
				if len(h.Rooms[client.BoardID]) == 0 {
					delete(h.Rooms, client.BoardID)
				}
				// The connection is closed by the caller
			}
			h.mu.Unlock()
			log.Printf("Client unregistered from board %s", client.BoardID)

		case msg := <-h.Broadcast:
			h.mu.Lock()
			clients := h.Rooms[msg.BoardID]
			for client := range clients {
				// Don't send back to the sender if needed, but for shapes we might want acknowledgement
				// For now, send to everyone except the sender to avoid double rendering if not managed
				if client.UserID == msg.UserID {
					continue
				}

				err := client.Conn.WriteJSON(msg)
				if err != nil {
					log.Printf("error broadcasting to client: %v", err)
					client.Conn.Close()
					delete(h.Rooms[msg.BoardID], client)
				}
			}
			h.mu.Unlock()
		}
	}
}
