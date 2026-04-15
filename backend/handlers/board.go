package handlers

import (
	"backend/database"
	"backend/models"
	"context"
	"encoding/json"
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
			&board.ThumbnailURL,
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

func GetBoard(c fiber.Ctx) error {
	boardID, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid board ID",
		})
	}

	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{
			"error": "Unauthorized",
		})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var board models.Board
	err = database.Pool.QueryRow(ctx, `
        SELECT id, user_id, name, description, thumbnail_url, is_public, created_at, updated_at
        FROM boards
        WHERE id = $1
    `, boardID).Scan(
		&board.ID,
		&board.UserID,
		&board.Name,
		&board.Description,
		&board.ThumbnailURL,
		&board.IsPublic,
		&board.CreatedAt,
		&board.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return c.Status(404).JSON(fiber.Map{
				"error": "Board not found",
			})
		}
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch board",
		})
	}

	// Check access: owner OR public board
	if board.UserID != userID && !board.IsPublic {
		return c.Status(403).JSON(fiber.Map{
			"error": "Access denied",
		})
	}

	return c.Status(200).JSON(fiber.Map{
		"board": board,
	})
}

func SaveBoardElements(c fiber.Ctx) error {
	boardID, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid board ID",
		})
	}

	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{
			"error": "Unauthorized",
		})
	}

	var ownerID int
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	err = database.Pool.QueryRow(ctx, `
        SELECT user_id FROM boards WHERE id = $1
    `, boardID).Scan(&ownerID)

	if err != nil || ownerID != userID {
		return c.Status(403).JSON(fiber.Map{
			"error": "Access denied",
		})
	}

	var req models.SaveElementsRequest
	if err := c.Bind().Body(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	// Start transaction
	tx, err := database.Pool.Begin(ctx)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to start transaction",
		})
	}
	defer tx.Rollback(ctx)

	// Clear existing elements
	_, err = tx.Exec(ctx, "DELETE FROM board_elements WHERE board_id = $1", boardID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to clear old elements",
		})
	}

	// Insert new elements
	for _, elem := range req.Elements {
		elemJSON, _ := json.Marshal(elem.ElementData)
		_, err = tx.Exec(ctx, `
            INSERT INTO board_elements (board_id, element_type, element_data, layer_index)
            VALUES ($1, $2, $3, $4)
        `, boardID, elem.ElementType, elemJSON, elem.LayerIndex)

		if err != nil {
			return c.Status(500).JSON(fiber.Map{
				"error": "Failed to save element",
			})
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to commit changes",
		})
	}

	return c.Status(200).JSON(fiber.Map{
		"message": "Board saved successfully",
	})
}

func GetBoardElements(c fiber.Ctx) error {
	boardID, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{
			"error": "Invalid board ID",
		})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	rows, err := database.Pool.Query(ctx, `
        SELECT id, board_id, element_type, element_data::text, layer_index, created_at
        FROM board_elements
        WHERE board_id = $1
        ORDER BY layer_index ASC, created_at ASC
    `, boardID)

	if err != nil {
		return c.Status(500).JSON(fiber.Map{
			"error": "Failed to fetch elements",
		})
	}
	defer rows.Close()

	var elements []models.BoardElement
	for rows.Next() {
		var elem models.BoardElement
		var elemDataJSON []byte

		err := rows.Scan(
			&elem.ID,
			&elem.BoardID,
			&elem.ElementType,
			&elemDataJSON,
			&elem.LayerIndex,
			&elem.CreatedAt,
		)
		if err != nil {
			continue
		}

		json.Unmarshal(elemDataJSON, &elem.ElementData)
		elements = append(elements, elem)
	}

	return c.Status(200).JSON(fiber.Map{
		"elements": elements,
	})
}
