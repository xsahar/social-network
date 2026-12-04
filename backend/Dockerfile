# Stage 1: Build Go binary
FROM golang:1.23-alpine AS builder

WORKDIR /app
RUN apk add --no-cache build-base

COPY go.mod go.sum ./
RUN go mod download

# Copy everything inside backend, including migrations under pkg/
COPY . .

RUN CGO_ENABLED=1 go build -o main .

# Stage 2: Runtime image
FROM alpine:latest

WORKDIR /app

# Copy binary
COPY --from=builder /app/main .

# Copy the runtime migrations.
COPY --from=builder /app/pkg/db/migrations ./pkg/db/migrations

EXPOSE 8080
CMD ["./main"]
