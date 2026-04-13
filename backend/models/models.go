package models

import (
	"github.com/google/uuid"
	"time"
)

type User struct {
	UserID      int        `json:"userId"`
	Username    string     `json:"username"`
	DisplayName *string    `json:"displayName"`
	Email       *string    `json:"email"`
	Password    *string    `json:"-"`
	AvatarURL   *string    `json:"avatarUrl"`
	IsGuest     bool       `json:"isGuest"`
	GuestID     *uuid.UUID `json:"guestId"`
	CreatedAt   time.Time  `json:"createdAt"`
	UpdatedAt   time.Time  `json:"updatedAt"`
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
	Name         string    `json:"name"`
	PasswordHash *string   `json:"-"`
	MaxPlayers   int       `json:"maxPlayers"`
	CreatedBy    int       `json:"createdBy"`
	IsActive     bool      `json:"isActive"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type CreateRoomRequest struct {
	Name       string `json:"name" validate:"required,min=3"`
	Password   string `json:"password,omitempty"`
	MaxPlayers int    `json:"maxPlayers" validate:"required,min=2,max=8"`
}
