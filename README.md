# Carpark API

A NestJS-based REST API for managing and querying carpark data with geospatial capabilities.

## Project Highlights

• **API design** - Clean, predictable, well-documented RESTful endpoints
• **Code quality and structure** - Maintainable architecture with clear separation of concerns
• **Database design and query performance** - Optimized queries using PostGIS and KNN for geospatial operations
• **Reliability** - Comprehensive error handling, logging, and graceful shutdown

## Quick Start with Docker

```bash
# Copy environment template
$ cp .env.template .env

# Build, start services, and run migrations
$ make start-all

# View logs
$ make logs
```

The API will be available at `http://localhost:3000`.

## Development Setup

### Prerequisites

- Node.js 20+
- Docker and Docker Compose
- PostgreSQL with PostGIS (via Docker)

### Local Setup

```bash
# Install dependencies
$ npm install

# Copy environment file
$ cp .env.template .env

# Start database only
$ docker-compose up -d timescale

# Run migrations
$ npx prisma migrate deploy

# Start in development mode
$ npm run start:dev
```

## Available Make Commands

```bash
$ make up             # Start all services
$ make build          # Build Docker images
$ make rebuild        # Rebuild and start services
$ make migrate        # Run database migrations
$ make logs           # Show logs from all services
$ make clean          # Stop services and remove volumes
```

## Run tests

```bash
# unit tests
$ npm run test
```

## Technology Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: TimescaleDB (PostgreSQL with PostGIS)
- **ORM**: Prisma
- **Containerization**: Docker & Docker Compose

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
