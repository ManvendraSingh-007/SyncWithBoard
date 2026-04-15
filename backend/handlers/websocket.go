package handlers

import (
	"backend/websocket"
	"log"

	fiberws "github.com/gofiber/contrib/v3/websocket"
	"github.com/gofiber/fiber/v3"
)

var GlobalHub *websocket.Hub

func init() {
	GlobalHub = websocket.NewHub()
	go GlobalHub.Run()
}

func WSHandler(c *fiberws.Conn) {
	boardID := c.Params("id")
	// In Fiber v3 contrib, Locals might be accessed differently or we use the Conn's helper
	userID, ok := c.Locals("userID").(int)
	if !ok {
		log.Println("WS Error: No userID in locals")
		return
	}

	client := &websocket.Client{
		Conn:    c,
		BoardID: boardID,
		UserID:  userID,
	}

	GlobalHub.Register <- client

	defer func() {
		GlobalHub.Unregister <- client
	}()

	for {
		var msg websocket.Message
		err := c.ReadJSON(&msg)
		if err != nil {
			break
		}

		// Attach sender info
		msg.BoardID = boardID
		msg.UserID = userID

		// Broadcast to others in the same room
		GlobalHub.Broadcast <- msg
	}
}

// WSUpgrade handles the initial upgrade request
func WSUpgrade(c fiber.Ctx) error {
	if fiberws.IsWebSocketUpgrade(c) {
		return c.Next()
	}
	return fiber.ErrUpgradeRequired
}
