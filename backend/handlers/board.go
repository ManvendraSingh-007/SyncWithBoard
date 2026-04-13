package handlers

import (
	"backend/database"
	"backend/models"
	"context"
	"errors"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func CreateBoard(c fiber.Ctx) error {
	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{"error": "Unauthorized"})
	}

	req := new(models.CreateBoardRequest) // Fix 2: Use correct type name
	if err := c.Bind().Body(req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var board models.Board // Fix 3: var not new()
	err := database.Pool.QueryRow(ctx, `
    INSERT INTO boards (user_id, name, description, is_public)
    VALUES ($1, $2, $3, $4)
    RETURNING id, user_id, name, description, is_public, created_at, updated_at
`, userID, req.Name, req.Description, req.IsPublic).Scan(
		&board.ID,
		&board.UserID,
		&board.Name,
		&board.Description,
		&board.IsPublic,
		&board.CreatedAt,
		&board.UpdatedAt,
	)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to create board",
		})
	}

	return c.Status(201).JSON(board) // Fix 5: Return board not room
}

// handlers/board.go

func ListBoards(c fiber.Ctx) error {
	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{"error": "Unauthorized"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	rows, err := database.Pool.Query(ctx, `
        SELECT id, name, description, thumbnail_url, is_public, created_at, updated_at
        FROM boards
        WHERE user_id = $1
        ORDER BY updated_at DESC
    `, userID)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch boards",
		})
	}
	defer rows.Close()

	boards := make([]models.Board, 0)
	for rows.Next() {
		var board models.Board
		err := rows.Scan(
			&board.ID,
			&board.Name,
			&board.Description,
			&board.IsPublic,
			&board.CreatedAt,
			&board.UpdatedAt,
		)
		if err != nil {
			return c.Status(500).JSON(fiber.Map{"error": "Failed to scan board"})
		}
		boards = append(boards, board)
	}

	return c.Status(200).JSON(fiber.Map{
		"boards": boards,
	})
}

func UpdateBoard(c fiber.Ctx) error {
	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{"error": "Unauthorized"})
	}

	boardID, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid board id"})
	}

	req := new(models.UpdateBoardRequest)
	if err := c.Bind().Body(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var board models.Board
	queryErr := database.Pool.QueryRow(ctx, `
        UPDATE boards
        SET name = $1,
            description = $2,
            is_public = $3,
            updated_at = NOW()
        WHERE id = $4 AND user_id = $5
        RETURNING id, user_id, name, description, is_public, created_at, updated_at
    `, req.Name, req.Description, req.IsPublic, boardID, userID).Scan(
		&board.ID,
		&board.UserID,
		&board.Name,
		&board.Description,
		&board.IsPublic,
		&board.CreatedAt,
		&board.UpdatedAt,
	)

	if errors.Is(queryErr, pgx.ErrNoRows) {
		return c.Status(404).JSON(fiber.Map{"error": "Board not found"})
	}
	if queryErr != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to update board"})
	}
	return c.Status(200).JSON(board)
}

func DeleteBoard(c fiber.Ctx) error {
	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{"error": "Unauthorized"})
	}

	boardID, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid board id"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	result, execErr := database.Pool.Exec(ctx, `
        DELETE FROM boards
        WHERE id = $1 AND user_id = $2
    `, boardID, userID)
	if execErr != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to delete board"})
	}

	if result.RowsAffected() == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Board not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Board deleted"})
}
