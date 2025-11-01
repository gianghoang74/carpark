.PHONY: help up down build restart logs migrate migrate-dev migrate-deploy clean

up:
	docker-compose up -d

build:
	docker-compose build

rebuild:
	docker-compose up -d --build

logs:
	docker-compose logs -f

migrate:
	docker-compose exec app npx prisma migrate deploy

clean: ## Stop services and remove volumes
	docker-compose down -v

start-all: build up migrate
