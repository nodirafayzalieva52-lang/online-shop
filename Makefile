.PHONY: build-backend run-backend test-backend docker-up docker-down

build-backend:
	cd backend && go build -o bin/api ./cmd/api/main.go

run-backend:
	cd backend && go run ./cmd/api/main.go

test-backend:
	cd backend && go test -v -race ./...

docker-up:
	docker-compose up --build -d

docker-down:
	docker-compose down -v
