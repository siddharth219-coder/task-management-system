# Task Management System

A file-based Task Management REST API built using Node.js core modules without Express.js or MongoDB.

## Technology Stack

- Node.js
- JavaScript
- HTTP Module
- File System (fs)
- Path Module
- Events (EventEmitter)
- Crypto Module
- JSON File Storage

## Project Structure

```text
task-management-system/
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── tasks.json
│   │   ├── events/
│   │   │   └── taskEvents.js
│   │   ├── utils/
│   │   │   └── fileHandler.js
│   │   └── server.js
│   ├── package.json
│   └── .gitignore
└── README.md
```

## Features

- Create new tasks.
- Fetch all tasks.
- Fetch individual tasks by ID.
- Update existing tasks.
- Delete tasks.
- Store task data in a JSON file.
- Asynchronous file operations.
- Request body parsing and validation.
- Custom event handling using EventEmitter.
- Persistent data storage.

## Task Structure

Each task contains:

- id
- title
- description
- status
- priority
- createdAt
- updatedAt

### Available Statuses

- Pending
- In Progress
- Completed

### Available Priorities

- Low
- Medium
- High

## Installation and Setup

1. Clone the repository.
2. Navigate to the backend directory.
3. Install dependencies (none required for the current implementation).
4. Start the server.

```bash
cd backend
npm run dev
```

The server runs at:

http://localhost:3000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Fetch all tasks |
| GET | /api/tasks/:id | Fetch task by ID |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

## Example Request

### Create Task

POST /api/tasks

```json
{
  "title": "Learn Node.js",
  "description": "Understand Node.js core modules",
  "status": "Pending",
  "priority": "High"
}
```

## Data Storage

All task records are stored inside:

`backend/src/data/tasks.json`

The application uses asynchronous file operations to read and write task data. Task records remain available after restarting the server.

## Event Handling

The application uses Node.js EventEmitter to handle custom task events:

- taskCreated
- taskUpdated
- taskDeleted

Events are logged in the terminal whenever the corresponding operation succeeds.

## Testing

All API operations can be tested using Postman.

## Learning Objectives

- Understanding Node.js core modules.
- Working with asynchronous programming.
- Implementing HTTP servers without Express.js.
- Performing file-based CRUD operations.
- Understanding EventEmitter.
- Handling HTTP requests and responses.
- Managing persistent JSON data.