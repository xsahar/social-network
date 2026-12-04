package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"socialnetwork/pkg/db/sqlite"
	"socialnetwork/pkg/uploads"
	web "socialnetwork/web"
)

func main() {

	dbPath := "data/socialnetwork.db"

	if err := os.MkdirAll(filepath.Dir(dbPath), os.ModePerm); err != nil {
		log.Fatal("failed to create db folder:", err)
	}

	db, err := sqlite.ConnectAndMigrate(dbPath, "pkg/db/migrations/sqlite")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	fmt.Println("✅ Database tables checked and initialized.")

	http.HandleFunc("GET /img/{category}/{name}", uploads.ServeImage)
	web.ConnectWeb(db)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Listening on port %s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
