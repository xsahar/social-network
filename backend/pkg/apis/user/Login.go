package user

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	database "socialnetwork/pkg/db"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

// Session structure
type Session struct {
	UserID    int
	Token     string
	ExpiresAt time.Time
}

func Login(db *sql.DB, w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodPost {

		var credentials struct {
			UserOremail string `json:"userOremail"`
			Password    string `json:"password"`
		}

		decoder := json.NewDecoder(r.Body)
		if err := decoder.Decode(&credentials); err != nil {
			fmt.Println(" JSON Decoding Error:", err)
			http.Error(w, "Failed to parse JSON", http.StatusBadRequest)
			return
		}

		// Validate login
		userID, errorNum := authenticateLogin(db, credentials.UserOremail, credentials.Password)
		if errorNum != 0 {
			var errorMessage string
			switch errorNum {
			case 1:
				errorMessage = "Username/Email and Password cannot be empty."
			case 2:
				errorMessage = "User not found."
			case 3:
				errorMessage = "Incorrect password."
			case 4:
				errorMessage = "Internal server error."
			default:
				errorMessage = "An unknown error occurred."
			}

			response := map[string]string{"message": errorMessage}
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusUnauthorized)
			json.NewEncoder(w).Encode(response)
			return
		}

		//  Check if there is an active session
		activeSessionID, err := database.GetActiveSessionbyUserID(db, userID)
		if err != nil {
			fmt.Println(" Error checking active session:", err)
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}

		// Log active session details
		fmt.Println(" Active Session ID:", activeSessionID)

		// If an active session exists, invalidate the old session
		if activeSessionID != -1 {
			err = database.DeleteSession(db, activeSessionID)
			if err != nil {
				fmt.Println(" Error deleting old session:", err)
				http.Error(w, "Failed to invalidate previous session", http.StatusInternalServerError)
				return
			}
			fmt.Println(" Old session invalidated.")
		}

		//  Generate new session token and expiration
		sessionToken := uuid.New().String()
		expiresAt := time.Now().Add(24 * time.Hour)

		//  Store new session in the database
		err = database.InsertSession(db, userID, sessionToken, expiresAt)
		if err != nil {
			fmt.Println(" Error inserting new session:", err)
			http.Error(w, "Failed to create session", http.StatusInternalServerError)
			return
		}

		writeSessionCookie(w, r, sessionToken, expiresAt, 0)

		fmt.Println(" Login successful for User ID:", userID)

		//  Send success response
		response := map[string]string{"message": "Login successful."}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(response)
	}
}

// authenticateLogin verifies the password and returns the ID from the same account.
func authenticateLogin(db *sql.DB, identifier, password string) (int, int) {
	if identifier == "" || password == "" {
		return 0, 1
	}
	// If an identifier is both a username and an email, prefer the username.
	const query = `SELECT id, password FROM users
		WHERE username = ? OR email = ? COLLATE NOCASE
		ORDER BY (username = ?) DESC LIMIT 1`
	var id int
	var hash string
	err := db.QueryRow(query, identifier, identifier, identifier).Scan(&id, &hash)
	switch {
	case err == sql.ErrNoRows:
		return 0, 2
	case err != nil:
		return 0, 4
	}
	if bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) != nil {
		return 0, 3
	}
	return id, 0
}

const sessionCookieName = "session_token"

func writeSessionCookie(w http.ResponseWriter, r *http.Request, token string, expiresAt time.Time, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookieName,
		Value:    token,
		Expires:  expiresAt,
		MaxAge:   maxAge,
		HttpOnly: true,
		Path:     "/",
		SameSite: http.SameSiteLaxMode,
		Secure:   r.TLS != nil || r.Header.Get("X-Forwarded-Proto") == "https",
	})
}

func Logout(db *sql.DB, w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	if cookie, err := r.Cookie(sessionCookieName); err == nil {
		if err := database.DeleteSessionByToken(db, cookie.Value); err != nil {
			http.Error(w, "Could not log out", http.StatusInternalServerError)
			return
		}
	}
	writeSessionCookie(w, r, "", time.Unix(1, 0), -1)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Logged out successfully"})
}
