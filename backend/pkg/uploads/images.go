package uploads

import (
	"errors"
	"io"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

const directory = "data/uploads"
const maxImageSize = 10 << 20

var imageExtensions = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/gif":  ".gif",
	"image/webp": ".webp",
}

// SaveImage stores an optional image in the backend's data directory.
// On failure it writes the HTTP error and returns false.
func SaveImage(w http.ResponseWriter, r *http.Request, field, category string) (string, bool) {
	file, header, err := r.FormFile(field)
	if errors.Is(err, http.ErrMissingFile) {
		return "", true
	}
	if err != nil {
		http.Error(w, "Could not read uploaded image", http.StatusBadRequest)
		return "", false
	}
	defer file.Close()

	if header.Size > maxImageSize {
		http.Error(w, "Image must be 10 MB or smaller", http.StatusBadRequest)
		return "", false
	}
	var signature [512]byte
	n, err := io.ReadFull(file, signature[:])
	if err != nil && err != io.EOF && err != io.ErrUnexpectedEOF {
		http.Error(w, "Could not read uploaded image", http.StatusBadRequest)
		return "", false
	}
	extension, ok := imageExtensions[http.DetectContentType(signature[:n])]
	if !ok {
		http.Error(w, "Image must be a JPEG, PNG, GIF, or WebP", http.StatusBadRequest)
		return "", false
	}
	if _, err := file.Seek(0, io.SeekStart); err != nil {
		http.Error(w, "Could not read uploaded image", http.StatusBadRequest)
		return "", false
	}

	name, err := writeImage(file, category, extension)
	if err != nil {
		log.Printf("save image: %v", err)
		http.Error(w, "Could not save image", http.StatusInternalServerError)
		return "", false
	}
	return "/img/" + category + "/" + name, true
}

func writeImage(file io.Reader, category, extension string) (string, error) {
	dir := filepath.Join(directory, category)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	output, err := os.CreateTemp(dir, "image-*"+extension)
	if err != nil {
		return "", err
	}
	_, copyErr := io.Copy(output, file)
	if err := errors.Join(copyErr, output.Close()); err != nil {
		os.Remove(output.Name())
		return "", err
	}
	return filepath.Base(output.Name()), nil
}

func ServeImage(w http.ResponseWriter, r *http.Request) {
	category, name := r.PathValue("category"), r.PathValue("name")
	if !fs.ValidPath(category+"/"+name) || strings.ContainsAny(category+name, "/\\") {
		http.NotFound(w, r)
		return
	}
	path := filepath.Join(directory, category, name)
	info, err := os.Stat(path)
	if err != nil || !info.Mode().IsRegular() {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("X-Content-Type-Options", "nosniff")
	http.ServeFile(w, r, path)
}
