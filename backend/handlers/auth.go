package handlers

import (
	"backend/database"
	"backend/models"
	"backend/utility"
	"context"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gofiber/fiber/v3"
)

func Register(c fiber.Ctx) error {
	req := new(models.SignupRequest)
	if err := c.Bind().Body(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	username := strings.TrimSpace(req.Username)
	email := strings.TrimSpace(strings.ToLower(req.Email))

	if username == "" || email == "" || strings.TrimSpace(req.Password) == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Username, email, and password required"})
	}

	hashedPassword, _ := utility.HashPassword(req.Password)

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var userID int
	err := database.Pool.QueryRow(ctx,
		`INSERT INTO users (username, email, password, is_guest)
		 VALUES ($1, $2, $3, false) RETURNING user_id`,
		username, email, hashedPassword,
	).Scan(&userID)

	if err != nil {
		return c.Status(409).JSON(fiber.Map{"error": "Email or username already exists"})
	}

	token, _ := utility.GenerateJWT(userID)
	setAuthCookie(c, token)

	return c.Status(201).JSON(fiber.Map{
		"message": "Signup successful",
		"user":    fiber.Map{"user_id": userID, "username": username, "email": email},
	})
}

func Login(c fiber.Ctx) error {
	req := new(models.LoginRequest)
	if err := c.Bind().Body(req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var user models.User
	err := database.Pool.QueryRow(ctx,
		`SELECT user_id, username, email, password FROM users WHERE email = $1`,
		strings.ToLower(req.Email),
	).Scan(&user.UserID, &user.Username, &user.Email, &user.Password)

	if err != nil || utility.CheckPasswordHash(req.Password, *user.Password) != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	token, _ := utility.GenerateJWT(user.UserID)
	setAuthCookie(c, token)

	return c.Status(200).JSON(fiber.Map{
		"message": "Login successful",
		"user":    fiber.Map{"user_id": user.UserID, "username": user.Username},
	})
}

func Me(c fiber.Ctx) error {
	userID, ok := c.Locals("userID").(int)
	if !ok {
		return c.Status(401).JSON(fiber.Map{"error": "Unauthorized"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	var username string
	var email *string
	err := database.Pool.QueryRow(ctx,
		`SELECT username, email FROM users WHERE user_id = $1`,
		userID,
	).Scan(&username, &email)

	if err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "User not found"})
	}

	emailValue := ""
	if email != nil {
		emailValue = *email
	}

	return c.JSON(fiber.Map{
		"user": fiber.Map{
			"user_id":  userID,
			"username": username,
			"email":    emailValue,
		},
	})
}

func Logout(c fiber.Ctx) error {
	c.Cookie(&fiber.Cookie{
		Name:     "jwt",
		Value:    "",
		HTTPOnly: true,
		Secure:   os.Getenv("APP_ENV") == "production",
		SameSite: fiber.CookieSameSiteLaxMode,
		Path:     "/",
		Expires:  time.Unix(0, 0),
		MaxAge:   -1,
	})

	return c.Status(http.StatusOK).JSON(fiber.Map{
		"message": "Logged out",
	})
}

func setAuthCookie(c fiber.Ctx, token string) {
	isProd := os.Getenv("APP_ENV") == "production"

	cookie := &fiber.Cookie{
		Name:     "jwt",
		Value:    token,
		HTTPOnly: true,
		Path:     "/",
		Expires:  time.Now().Add(120 * time.Hour),
	}

	if isProd {
		cookie.Secure = true
		cookie.SameSite = "None"
	} else {
		cookie.Secure = false
		cookie.SameSite = "Lax"
	}

	c.Cookie(cookie)
}
