package models

import (
	"github.com/google/uuid"
	"time"
)

type User struct {
	UserID    int       `json:"userId"`
	Username  string    `json:"username"`
	Email     *string   `json:"email"`
	Password  *string   `json:"-"`
	AvatarURL *string   `json:"avatarUrl"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type SignupRequest struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type Room struct {
	ID           uuid.UUID `json:"id"`
	RoomCode     string    `json:"roomCode"`
	Name         string    `json:"name"`
	PasswordHash *string   `json:"-"`
	MaxPlayers   int       `json:"maxPlayers"`
	CreatedBy    int       `json:"createdBy"`
	IsActive     bool      `json:"isActive"`
	ThumbnailURL *string   `json:"thumbnailUrl,omitempty"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type CreateRoomRequest struct {
	Name       string `json:"name" validate:"required,min=3"`
	Password   string `json:"password,omitempty"`
	MaxPlayers int    `json:"maxPlayers" validate:"required,min=2,max=8"`
}

type Board struct {
	ID           uuid.UUID `json:"id"`
	UserID       int       `json:"userId"`
	Name         string    `json:"name"`
	Description  *string   `json:"description,omitempty"`
	ThumbnailURL *string   `json:"thumbnailUrl,omitempty"`
	IsPublic     bool      `json:"isPublic"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type BoardElement struct {
	ID          int64          `json:"id"`
	BoardID     uuid.UUID      `json:"boardId"`
	ElementType string         `json:"elementType"`
	ElementData map[string]any `json:"elementData"`
	LayerIndex  int            `json:"layerIndex"`
	CreatedAt   time.Time      `json:"createdAt"`
}

type CreateBoardRequest struct {
	Name        string `json:"name"`
	Description string `json:"description,omitempty"`
	IsPublic    bool   `json:"isPublic"`
}

type UpdateBoardRequest struct {
	Name        string `json:"name,omitempty"`
	Description string `json:"description,omitempty"`
	IsPublic    bool   `json:"isPublic,omitempty"`
}

type SaveElementRequest struct {
	Elements []BoardElement `json:"elements"`
}

type SaveElementsRequest struct {
	Elements []BoardElementData `json:"elements"`
}

type BoardElementData struct {
	ElementType string         `json:"elementType"`
	ElementData map[string]any `json:"elementData"`
	LayerIndex  int            `json:"layerIndex"`
}
