package routes

import (
	"backend/handlers"
	"backend/middleware"

	fiberws "github.com/gofiber/contrib/v3/websocket"
	"github.com/gofiber/fiber/v3"
)

func Setup(app *fiber.App) {
	auth := app.Group("/auth")
	room := app.Group("/api", middleware.RequireAuth)
	board := app.Group("/board", middleware.RequireAuth)

	// Auth routes
	auth.Post("/signup", handlers.Register)
	auth.Post("/login", handlers.Login)
	auth.Post("/logout", handlers.Logout)
	auth.Get("/me", middleware.RequireAuth, handlers.Me)

	// Room routes
	room.Post("/rooms", handlers.CreateRoom)

	// Board routes
	board.Post("/create", handlers.CreateBoard)
	board.Get("/list", handlers.ListBoards)
	board.Patch("/:id", handlers.UpdateBoard)
	board.Delete("/:id", handlers.DeleteBoard)
	board.Get("/:id", handlers.GetBoard)
	board.Post("/:id/elements", handlers.SaveBoardElements)
	board.Get("/:id/elements", handlers.GetBoardElements)

	// WebSocket route
	app.Get("/board/:id/ws", middleware.RequireAuth, handlers.WSUpgrade, fiberws.New(handlers.WSHandler, fiberws.Config{
		Origins: []string{"http://localhost:3000"},
	}))
}
