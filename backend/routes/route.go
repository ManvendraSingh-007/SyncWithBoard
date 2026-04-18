package routes

import (
	"backend/handlers"
	"backend/middleware"
	"backend/websocket"

	"github.com/gofiber/fiber/v3"
	ws "github.com/gofiber/contrib/v3/websocket"
)

func Setup(app *fiber.App) {
	auth := app.Group("/auth")
	room := app.Group("/api", middleware.RequireAuth)
	board := app.Group("/board", middleware.RequireAuth)

	// WebSocket route with upgrade check
	app.Use("/ws", func(c fiber.Ctx) error {
		if ws.IsWebSocketUpgrade(c) {
			return c.Next()
		}
		return fiber.ErrUpgradeRequired
	})
	app.Get("/ws/:id", ws.New(websocket.HandleWS))

	// Auth routes
    // ...
	auth.Post("/signup", handlers.Register)
	auth.Post("/login", handlers.Login)
	auth.Post("/logout", handlers.Logout)
	auth.Get("/me", middleware.RequireAuth, handlers.Me)

	// Room routes
	room.Post("/rooms", handlers.CreateRoom)
	room.Get("/rooms", handlers.ListRooms)
	room.Get("/rooms/:id", handlers.GetRoom)
	room.Delete("/rooms/:id", handlers.DeleteRoom)
	room.Post("/rooms/:id/verify", handlers.VerifyRoomPassword)

	// Board routes
	board.Post("/create", handlers.CreateBoard)
	board.Get("/list", handlers.ListBoards)
	board.Patch("/:id", handlers.UpdateBoard)
	board.Delete("/:id", handlers.DeleteBoard)
	board.Get("/:id", handlers.GetBoard)
	board.Post("/:id/elements", handlers.SaveBoardElements)
	board.Get("/:id/elements", handlers.GetBoardElements)
}
