package websocket

import (
	"encoding/json"
	"fmt"
	"log"
	"sync"
)

// Room represents a collaborative session
type Room struct {
	ID         string
	clients    map[*Client]bool
	broadcast  chan []byte
	register   chan *Client
	unregister chan *Client
	close      chan bool

	// Authoritative state: recordID -> record
	State map[string]json.RawMessage
	Mu    sync.RWMutex
}

// NewRoom creates a new room
func NewRoom(id string) *Room {
	return &Room{
		ID:         id,
		clients:    make(map[*Client]bool),
		broadcast:  make(chan []byte),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		close:      make(chan bool),
		State:      make(map[string]json.RawMessage),
	}
}

// Run starts the room's event loop
func (r *Room) Run() {
	for {
		select {
		case <-r.close:
			// Notify and disconnect all clients
			msg, _ := json.Marshal(Message{
				Type: "room_closed",
				Data: json.RawMessage(`{"message":"Room has been closed by the host"}`),
			})
			for client := range r.clients {
				client.send <- msg
				// The client will be unregistred when they close their connection
			}
			return

		case client := <-r.register:
			r.clients[client] = true
			log.Printf("Client joined room %s", r.ID)
			r.broadcastPresence()

		case client := <-r.unregister:
			if _, ok := r.clients[client]; ok {
				delete(r.clients, client)
				close(client.send)
				log.Printf("Client left room %s", r.ID)
				r.broadcastPresence()
			}
			// Optional: Remove room from hub if empty
			if len(r.clients) == 0 {
				GlobalHub.RemoveRoom(r.ID)
				return
			}
// ... rest of the logic

		case message := <-r.broadcast:
			// Extract client from context or pass it along to ignore sender
			// For simplicity here we broadcast to all.
			// In production, we'd wrap this to avoid echo back.
			for client := range r.clients {
				select {
				case client.send <- message:
				default:
					close(client.send)
					delete(r.clients, client)
				}
			}
		}
	}
}

// HandlePush processes incoming changes and updates the room state
func (r *Room) HandlePush(client *Client, data []byte) error {
	var pushData PushData
	if err := json.Unmarshal(data, &pushData); err != nil {
		return err
	}

	// Update authoritative state
	// The changes usually contain "added", "updated", "removed" records
	// For this prototype, we'll just broadcast the patch to others

	patch, _ := json.Marshal(Message{
		Type: "patch",
		Data: data, // Broadcast the same data as patch
	})

	r.broadcastToOthers(client, patch)

	// Ack the push
	ack, _ := json.Marshal(Message{
		Type: "push_result",
		Data: json.RawMessage(`{"result":"commit"}`),
	})
	client.send <- ack

	return nil
}

func (r *Room) broadcastToOthers(sender *Client, message []byte) {
	for client := range r.clients {
		if client != sender {
			select {
			case client.send <- message:
			default:
				close(client.send)
				delete(r.clients, client)
			}
		}
	}
}

func (r *Room) broadcastPresence() {
	uniqueUsers := make(map[int]bool)
	for client := range r.clients {
		if client.userID != 0 {
			uniqueUsers[client.userID] = true
		}
	}
	
	count := len(uniqueUsers)
	// Fallback to connection count if no user IDs (guest mode)
	if count == 0 {
		count = len(r.clients)
	}

	msg, _ := json.Marshal(Message{
		Type: "presence",
		Data: json.RawMessage([]byte(fmt.Sprintf(`{"count":%d}`, count))),
	})
	
	for client := range r.clients {
		select {
		case client.send <- msg:
		default:
			close(client.send)
			delete(r.clients, client)
		}
	}
}

func (r *Room) GetState() json.RawMessage {
	r.Mu.RLock()
	defer r.Mu.RUnlock()

	// If empty, return an empty object
	if len(r.State) == 0 {
		return json.RawMessage("{}")
	}

	data, _ := json.Marshal(r.State)
	return data
}
