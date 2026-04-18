package websocket

import (
	"sync"
)

// Hub maintains the set of active rooms
type Hub struct {
	rooms map[string]*Room
	mu    sync.RWMutex
}

var GlobalHub = &Hub{
	rooms: make(map[string]*Room),
}

// GetOrCreateRoom returns an existing room or creates a new one
func (h *Hub) GetOrCreateRoom(id string) *Room {
	h.mu.Lock()
	defer h.mu.Unlock()

	if room, ok := h.rooms[id]; ok {
		return room
	}

	room := NewRoom(id)
	h.rooms[id] = room
	go room.Run()
	return room
}

// RemoveRoom removes a room from the hub
func (h *Hub) RemoveRoom(id string) {
	h.mu.Lock()
	defer h.mu.Unlock()
	delete(h.rooms, id)
}

// CloseRoom explicitly shuts down a room
func (h *Hub) CloseRoom(id string) {
	h.mu.Lock()
	room, ok := h.rooms[id]
	h.mu.Unlock()

	if ok {
		room.close <- true
		h.RemoveRoom(id)
	}
}
