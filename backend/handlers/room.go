package handlers

import (
	"backend/database"
	"backend/models"
	"backend/utility"
	"backend/websocket"
	"context"
	"fmt"
	"math/rand"
	"net/http"
	"time"

	"github.com/gofiber/fiber/v3"
)

func generateRoomCode() string {
	rand.Seed(time.Now().UnixNano())
	return fmt.Sprintf("%06d", rand.Intn(1000000))
}

func CreateRoom(c fiber.Ctx) error {

	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{"error": "Unauthorized"})
	}

	req := new(models.CreateRoomRequest)
	if err := c.Bind().Body(req); err != nil {
		fmt.Printf("Bind error: %v\n", err)
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}
	fmt.Printf("CreateRoom request: %+v\n", req)

	if req.MaxPlayers < 2 || req.MaxPlayers > 8 {
		return c.Status(400).JSON(fiber.Map{"error": "Max players must be 2-8"})
	}

	roomCode := generateRoomCode()

	var passwordHash *string
	if req.Password != "" {
		hash, err := utility.HashPassword(req.Password)
		if err != nil {
			return c.Status(500).JSON(fiber.Map{"error": "Failed to process password"})
		}
		passwordHash = &hash
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	room := new(models.Room)
	err := database.Pool.QueryRow(ctx, `
        INSERT INTO rooms (name, password_hash, max_players, created_by, room_code)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, max_players, created_by, is_active, room_code, created_at, updated_at
    `, req.Name, passwordHash, req.MaxPlayers, userID, roomCode).Scan(
		&room.ID, &room.Name, &room.MaxPlayers, &room.CreatedBy,
		&room.IsActive, &room.RoomCode, &room.CreatedAt, &room.UpdatedAt,
	)

	if err != nil {
		fmt.Printf("Second attempt failed: %v\n", err)
		return c.Status(500).JSON(fiber.Map{"error": "Database error: " + err.Error()})
	}

	return c.Status(200).JSON(room)
}

func ListRooms(c fiber.Ctx) error {
	userID, _ := c.Locals("userID").(int)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	search := c.Query("search")
	var rows interface {
		Next() bool
		Scan(dest ...any) error
		Close()
	}
	var err error

	if search != "" {
		rows, err = database.Pool.Query(ctx, `
			SELECT id, name, max_players, created_by, is_active, thumbnail_url, room_code, created_at, updated_at
			FROM rooms
			WHERE is_active = true AND (room_code = $1 OR created_by = $2)
			ORDER BY created_at DESC
		`, search, userID)
	} else {
		rows, err = database.Pool.Query(ctx, `
			SELECT id, name, max_players, created_by, is_active, thumbnail_url, room_code, created_at, updated_at
			FROM rooms
			WHERE is_active = true AND created_by = $1
			ORDER BY created_at DESC
		`, userID)
	}

	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch rooms"})
	}
	defer rows.Close()

	var rooms []models.Room
	for rows.Next() {
		var room models.Room
		err := rows.Scan(
			&room.ID, &room.Name, &room.MaxPlayers, &room.CreatedBy,
			&room.IsActive, &room.ThumbnailURL, &room.RoomCode, &room.CreatedAt, &room.UpdatedAt,
		)
		if err != nil {
			return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to scan rooms"})
		}
		rooms = append(rooms, room)
	}

	return c.Status(http.StatusOK).JSON(fiber.Map{"rooms": rooms})
}

func GetRoom(c fiber.Ctx) error {
	roomID := c.Params("id")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var room models.Room
	var passwordHash *string
	err := database.Pool.QueryRow(ctx, `
		SELECT id, name, max_players, created_by, is_active, room_code, password_hash, created_at, updated_at
		FROM rooms
		WHERE id = $1
	`, roomID).Scan(
		&room.ID, &room.Name, &room.MaxPlayers, &room.CreatedBy,
		&room.IsActive, &room.RoomCode, &passwordHash, &room.CreatedAt, &room.UpdatedAt,
	)

	if err != nil {
		return c.Status(http.StatusNotFound).JSON(fiber.Map{"error": "Room not found"})
	}

	// We return whether it's private but NOT the hash
	isPrivate := passwordHash != nil && *passwordHash != ""

	return c.JSON(fiber.Map{
		"room":      room,
		"isPrivate": isPrivate,
	})
}

func VerifyRoomPassword(c fiber.Ctx) error {
	roomID := c.Params("id")
	req := new(struct {
		Password string `json:"password"`
	})
	if err := c.Bind().Body(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var passwordHash *string
	err := database.Pool.QueryRow(ctx, `SELECT password_hash FROM rooms WHERE id = $1`, roomID).Scan(&passwordHash)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Room not found"})
	}

	if passwordHash == nil || *passwordHash == "" {
		return c.JSON(fiber.Map{"success": true})
	}

	if err := utility.CheckPasswordHash(req.Password, *passwordHash); err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Incorrect password"})
	}

	return c.JSON(fiber.Map{"success": true})
}

func DeleteRoom(c fiber.Ctx) error {
	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{"error": "Unauthorized"})
	}

	roomID := c.Params("id")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// Verify ownership before deleting
	var creatorID int
	err := database.Pool.QueryRow(ctx, `SELECT created_by FROM rooms WHERE id = $1`, roomID).Scan(&creatorID)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Room not found"})
	}

	if creatorID != userID {
		return c.Status(403).JSON(fiber.Map{"error": "Only the creator can delete the room"})
	}

	_, err = database.Pool.Exec(ctx, `DELETE FROM rooms WHERE id = $1`, roomID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to delete room"})
	}

	// Notify WebSocket Hub to close the room
	websocket.GlobalHub.CloseRoom(roomID)

	return c.Status(200).JSON(fiber.Map{"message": "Room deleted successfully"})
}

func JoinRoom() {

}
