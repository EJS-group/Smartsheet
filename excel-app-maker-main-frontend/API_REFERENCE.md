# Complete API Reference

## Files Controller
**Base URL**: `/api/files`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | Required | List all files |
| GET | `/{fileId}` | Required | Get file details |
| POST | `/upload` | Required | Upload new file (form-data) |
| DELETE | `/{fileId}` | Required | Delete file |
| GET | `/{fileId}/download` | Required | Download file |

### Upload Request
```
FormData:
- file: File
- projectName: string
```

### File Model
```json
{
  "id": "string",
  "name": "string",
  "projectName": "string",
  "size": number,
  "uploadedAt": "2024-01-20T...",
  "uploadedBy": "string",
  "fileType": "xlsx|csv",
  "rowCount": number,
  "columnCount": number
}
```

---

## Data Controller
**Base URL**: `/api/data`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/{fileId}?pageSize=25&pageNumber=1` | Required | Get paginated data |
| GET | `/{fileId}/stats` | Required | Get validation statistics |
| PUT | `/{fileId}/cell` | Required | Update single cell |
| POST | `/{fileId}/validate` | Required | Validate all data |
| POST | `/{fileId}/export` | Required | Export data |
| GET | `/{fileId}/rows/{rowId}` | Required | Get row details |
| PUT | `/{fileId}/bulk-update` | Required | Bulk update cells |

### Update Cell Request
```json
{
  "rowId": "string",
  "columnKey": "string",
  "value": any
}
```

### Export Request
```json
{
  "rowIds": ["string"] // optional, null = all
  "columns": ["string"] // optional, null = all
  "format": "xlsx|csv|json" // default: xlsx
}
```

### ValidationStats Model
```json
{
  "totalRows": number,
  "validRows": number,
  "rowsWithErrors": number,
  "rowsWithWarnings": number,
  "totalErrors": number,
  "totalWarnings": number,
  "validityPercentage": number
}
```

---

## Team Controller
**Base URL**: `/api/team`

| Method | Endpoint | Auth | Admin Only | Description |
|--------|----------|------|-----------|-------------|
| GET | `/` | Required | - | List all team members |
| GET | `/{memberId}` | Required | - | Get member details |
| POST | `/` | Required | Yes | Add team member |
| PUT | `/{memberId}` | Required | Yes | Update member role |
| DELETE | `/{memberId}` | Required | Yes | Remove member |
| POST | `/{memberId}/accept-invite` | Optional | - | Accept invitation |
| POST | `/{memberId}/resend-invite` | Required | Yes | Resend invitation |

### Add Team Member Request
```json
{
  "email": "string",
  "name": "string",
  "role": "admin|user|auditor"
}
```

### Update Role Request
```json
{
  "role": "user|auditor"
}
```

### TeamMember Model
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "role": "admin|user|auditor",
  "status": "active|pending|inactive",
  "joinedAt": "2024-01-20T...",
  "invitedAt": "2024-01-20T...",
  "invitedBy": "string"
}
```

---

## Version Controller
**Base URL**: `/api/version`

| Method | Endpoint | Auth | Admin Only | Description |
|--------|----------|------|-----------|-------------|
| GET | `/file/{fileId}` | Required | - | Get all versions |
| GET | `/{versionId}` | Required | - | Get version details |
| POST | `/{versionId}/compare` | Required | - | Compare versions |
| POST | `/{versionId}/rollback` | Required | Yes | Rollback to version |
| POST | `/` | Required | - | Create new version |
| DELETE | `/{versionId}` | Required | Yes | Delete version |
| GET | `/file/{fileId}/history?skip=0&take=10` | Required | - | Get version history |

### Create Version Request
```json
{
  "fileId": "string",
  "description": "string",
  "columns": ["string"],
  "rowData": [{}]
}
```

### Rollback Request
```json
{
  "versionId": "string"
}
```

### VersionModel
```json
{
  "id": "string",
  "fileId": "string",
  "versionNumber": number,
  "createdBy": "string",
  "createdAt": "2024-01-20T...",
  "description": "string",
  "columns": ["string"],
  "rowData": [{}],
  "changesSummary": "string"
}
```

### VersionDiff Model
```json
{
  "versionId": "string",
  "versionNumber": number,
  "changes": [
    {
      "rowId": "string",
      "changeType": "added|modified|deleted",
      "cellChanges": {
        "columnName": {
          "column": "string",
          "oldValue": any,
          "newValue": any
        }
      }
    }
  ],
  "columnChanges": [
    {
      "changeType": "added|removed|renamed",
      "columnName": "string",
      "oldName": "string"
    }
  ],
  "addedRows": number,
  "modifiedRows": number,
  "deletedRows": number
}
```

---

## Authentication Header

All protected endpoints require:
```
Authorization: Bearer {jwt_token}
```

Token is obtained from Login endpoint:
```
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password"
}
```

Response includes `token` field used in subsequent requests.

---

## Error Response Format

All endpoints return consistent error format:
```json
{
  "success": false,
  "message": "error description"
}
```

HTTP Status Codes:
- `200` - Success
- `400` - Bad request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `500` - Server error

---

## CORS Configuration

Backend allows requests from:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000`
- `http://localhost:5000`
- `http://localhost:8080`
- `http://localhost:8081`

All with credentials support.
