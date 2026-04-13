package handlers

import (
	"backend/database"
	"backend/models"
	"backend/utility"
	"context"
	"net/http"
	"time"

	"github.com/gofiber/fiber/v3"
)

func CreateRoom(c fiber.Ctx) error {

	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(http.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}

	req := new(models.CreateRoomRequest)
	if err := c.Bind().Body(req); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	if req.MaxPlayers < 2 || req.MaxPlayers > 8 {
		return c.Status(400).JSON(fiber.Map{"error": "Max players must be 2-8"})
	}

	var passwordHash *string
	if req.Password != "" {
		hash, err := utility.HashPassword(req.Password)
		if err != nil {
			return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to process password"})
		}
		passwordHash = &hash
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	room := new(models.Room)
	err := database.Pool.QueryRow(ctx, `
        INSERT INTO rooms (name, password_hash, max_players, created_by)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, max_players, created_by, is_active, created_at, updated_at
    `, req.Name, passwordHash, req.MaxPlayers, userID).Scan(
		&room.ID, &room.Name, &room.MaxPlayers, &room.CreatedBy,
		&room.IsActive, &room.CreatedAt, &room.UpdatedAt,
	)

	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create room"})
	}

	return c.Status(http.StatusOK).JSON(room)
}

func ListRooms() {

}

func JoinRoom() {

}
