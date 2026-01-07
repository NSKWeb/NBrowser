# Nika Browser API Documentation

This document describes the REST API for the Nika Browser platform.

## Base URL

```
http://localhost:4000/api
```

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentication

#### Register

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response (201 Created)**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "createdAt": "2024-01-01T00:00:00Z"
    },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "abc123",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

#### Refresh Token

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJ..."
}
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

#### Logout

```http
POST /auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJ..."
}
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": { "message": "Logged out successfully" }
}
```

#### Get Current User

```http
GET /auth/me
Authorization: Bearer <access_token>
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

---

### User

#### Get User Profile

```http
GET /user
Authorization: Bearer <access_token>
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "avatar": null,
      "subscription": {
        "tier": "free",
        "status": "active"
      }
    }
  }
}
```

#### Update User Profile

```http
PUT /user
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "John Doe",
  "avatar": "https://example.com/avatar.jpg"
}
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "abc123",
      "email": "user@example.com",
      "name": "John Doe",
      "avatar": "https://example.com/avatar.jpg"
    }
  }
}
```

---

### Profiles

#### List Profiles

```http
GET /profiles
Authorization: Bearer <access_token>
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "prof_123",
        "name": "Development",
        "userAgent": "Mozilla/5.0...",
        "screenWidth": 1920,
        "screenHeight": 1080,
        "proxy": null,
        "isActive": true,
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ]
  }
}
```

#### Create Profile

```http
POST /profiles
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Marketing Bot",
  "fingerprint": {
    "platform": "Windows",
    "browser": "Chrome"
  },
  "proxy": "http://proxy.example.com:8080",
  "userAgent": "Mozilla/5.0...",
  "screenWidth": 1920,
  "screenHeight": 1080
}
```

**Response (201 Created)**

```json
{
  "success": true,
  "data": {
    "profile": {
      "id": "prof_123",
      "name": "Marketing Bot",
      "fingerprint": { ... },
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

#### Get Profile

```http
GET /profiles/:id
Authorization: Bearer <access_token>
```

#### Update Profile

```http
PUT /profiles/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Updated Name",
  "isActive": false
}
```

#### Delete Profile

```http
DELETE /profiles/:id
Authorization: Bearer <access_token>
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": { "message": "Profile deleted" }
}
```

---

### Automations

#### List Automations

```http
GET /automations
Authorization: Bearer <access_token>
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": {
    "automations": [
      {
        "id": "auto_123",
        "name": "Social Media Poster",
        "description": "Posts to social media",
        "trigger": "manual",
        "isActive": true,
        "runCount": 45,
        "lastRunAt": "2024-01-01T00:00:00Z",
        "profile": {
          "id": "prof_123",
          "name": "Development"
        }
      }
    ]
  }
}
```

#### Create Automation

```http
POST /automations
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Price Monitor",
  "description": "Monitors competitor prices",
  "script": "{...}",
  "recordedActions": [],
  "profileId": "prof_123",
  "trigger": "schedule",
  "triggerConfig": {
    "interval": "0 */6 * * *"
  }
}
```

**Response (201 Created)**

```json
{
  "success": true,
  "data": {
    "automation": {
      "id": "auto_123",
      "name": "Price Monitor",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

#### Get Automation

```http
GET /automations/:id
Authorization: Bearer <access_token>
```

#### Update Automation

```http
PUT /automations/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Updated Name",
  "isActive": false
}
```

#### Delete Automation

```http
DELETE /automations/:id
Authorization: Bearer <access_token>
```

#### Run Automation

```http
POST /automations/:id/run
Authorization: Bearer <access_token>
```

**Response (201 Created)**

```json
{
  "success": true,
  "data": {
    "testRun": {
      "id": "run_123",
      "status": "pending"
    }
  },
  "message": "Automation queued for execution"
}
```

---

### Test Runs

#### List Test Runs

```http
GET /test-runs?page=1&limit=20&status=all
Authorization: Bearer <access_token>
```

**Response (200 OK)**

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "totalPages": 8
  }
}
```

#### Get Test Run

```http
GET /test-runs/:id
Authorization: Bearer <access_token>
```

#### Update Test Run Status

```http
PATCH /test-runs/:id/status
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "completed",
  "result": { "success": true },
  "duration": 5000
}
```

#### Delete Test Run

```http
DELETE /test-runs/:id
Authorization: Bearer <access_token>
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": {
    "message": "Error description",
    "stack": "..." // Only in development
  }
}
```

### Common Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |
