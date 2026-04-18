package handlers

import (
	"backend/database"
	"backend/models"
	"backend/routes"
	"backend/utility"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gofiber/fiber/v3"
	"github.com/joho/godotenv"
)

func TestMain(m *testing.M) {
	godotenv.Load("../.env")
	database.Connect()
	os.Exit(m.Run())
}

func TestListRoomsIncludesCreatedByMe(t *testing.T) {
	app := fiber.New()
	routes.Setup(app)

	// 1. Create a user and get token
	email := fmt.Sprintf("test-%d@example.com", time.Now().UnixNano())
	signupReq := models.SignupRequest{
		Username: "testuser",
		Email:    email,
		Password: "password123",
	}
	body, _ := json.Marshal(signupReq)
	req := httptest.NewRequest("POST", "/auth/signup", strings.NewReader(string(body)))
	req.Header.Set("Content-Type", "application/json")
	resp, _ := app.Test(req)
	
	var signupResp map[string]interface{}
	json.NewDecoder(resp.Body).Decode(&signupResp)
	
	// Get cookie
	cookie := resp.Header.Get("Set-Cookie")

	// 2. Create a room
	createRoomReq := models.CreateRoomRequest{
		Name:       "Test Room",
		MaxPlayers: 4,
	}
	body, _ = json.Marshal(createRoomReq)
	req = httptest.NewRequest("POST", "/api/rooms", strings.NewReader(string(body)))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Cookie", cookie)
	resp, _ = app.Test(req)

	// 3. List rooms
	req = httptest.NewRequest("GET", "/api/rooms", nil)
	req.Header.Set("Cookie", cookie)
	resp, _ = app.Test(req)

	var listResp map[string]interface{}
	json.NewDecoder(resp.Body).Decode(&listResp)
	
	rooms := listResp["rooms"].([]interface{})
	found := false
	for _, r := range rooms {
		room := r.(map[string]interface{})
		if room["name"] == "Test Room" {
			found = true
			break
		}
	}

	if !found {
		t.Errorf("Created room not found in list")
	}
}
