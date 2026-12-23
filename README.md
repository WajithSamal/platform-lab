# PlatformLab

A full-stack cloud-native engineering project exploring modern application development, containerization, deployment automation, infrastructure provisioning, and observability.

## Technology Stack

- **Frontend:** Next.js, TypeScript
- **Backend:** Java, Spring Boot
- **Build Tools:** npm, Maven
- **Database:** PostgreSQL
- **Containerization:** Docker, Docker Compose
- **Cloud Platform:** Google Cloud Platform
- **Infrastructure as Code:** Terraform
- **CI/CD:** GitHub Actions

## Engineering Objectives

- Develop independently structured frontend and backend applications.
- Design and implement RESTful APIs.
- Establish reproducible local development environments.
- Containerize application services.
- Automate testing, building, and deployment.
- Provision cloud infrastructure using Infrastructure as Code.
- Implement secure configuration and secret management.
- Establish application health checks, logging, and observability.

## Architecture

The project follows a monorepo structure, with independently buildable frontend and backend applications.

## Counter API

The backend exposes the following endpoints under `/api/counters`:

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/counters` | Create a counter with a JSON body such as `{"name":"visits"}`; starts at zero. |
| `GET` | `/api/counters` | Return all counters, ordered by ID. |
| `POST` | `/api/counters/{id}/increment` | Atomically increment and return a counter. |
| `POST` | `/api/counters/{id}/reset` | Reset and return a counter to zero. |
| `DELETE` | `/api/counters/{id}` | Delete a counter; returns `204 No Content`. |

Names must contain non-whitespace text and be at most 100 characters. Missing IDs return `404`; invalid create requests return `400`. PostgreSQL schema changes are managed by Flyway migrations in `backend/src/main/resources/db/migration`.

## Status

Under active development.