package user

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"

	database "socialnetwork/pkg/db"
	"socialnetwork/pkg/db/sqlite"

	"golang.org/x/crypto/bcrypt"
)

func TestLoginUsesMatchedAccount(t *testing.T) {
	db, err := sqlite.ConnectAndMigrate(filepath.Join(t.TempDir(), "login.db"), "../../db/migrations/sqlite")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { db.Close() })

	const password = "SampleTest!123"
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	id, err := database.InsertUser(db, "testuser", "", "testuser@example.test", "Test", "User", "26", "", string(hash), "", "", "2000-01-01")
	if err != nil {
		t.Fatal(err)
	}

	for _, identifier := range []string{"testuser", "TESTUSER@example.test"} {
		t.Run(identifier, func(t *testing.T) {
			body, err := json.Marshal(map[string]string{"userOremail": identifier, "password": password})
			if err != nil {
				t.Fatal(err)
			}
			request := httptest.NewRequest(http.MethodPost, "/login", strings.NewReader(string(body)))
			response := httptest.NewRecorder()
			Login(db, response, request)
			if response.Code != http.StatusOK {
				t.Fatalf("login returned %d: %s", response.Code, response.Body.String())
			}
			cookies := response.Result().Cookies()
			if len(cookies) != 1 || cookies[0].Name != sessionCookieName {
				t.Fatal("login did not set the session cookie")
			}

			session := httptest.NewRequest(http.MethodGet, "/check-session", nil)
			session.AddCookie(cookies[0])
			userID, loggedIn := ValidateSession(db, session)
			if !loggedIn || int64(userID) != id {
				t.Fatalf("session has user ID %d and loggedIn %t, expected user %d", userID, loggedIn, id)
			}
		})
	}

	t.Run("legacy session without an account", func(t *testing.T) {
		const token = "legacy-test-token"
		if err := database.InsertSession(db, -1, token, time.Now().Add(time.Hour)); err != nil {
			t.Fatal(err)
		}
		session := httptest.NewRequest(http.MethodGet, "/check-session", nil)
		session.AddCookie(&http.Cookie{Name: sessionCookieName, Value: token})
		if id, loggedIn := ValidateSession(db, session); id != 0 || loggedIn {
			t.Fatalf("invalid session reported user ID %d and loggedIn %t", id, loggedIn)
		}
	})
}
