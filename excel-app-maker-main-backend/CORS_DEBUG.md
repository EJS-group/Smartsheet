# CORS/OPTIONS Debugging Guide

## Quick Steps to Debug

### 1. Clean and Rebuild Backend
```bash
cd backend
dotnet clean
dotnet build
dotnet run
```

Wait until you see:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
```

### 2. Check in Browser DevTools (F12)

#### Network Tab
1. Open F12 → Network tab
2. Attempt login
3. Look for **OPTIONS** request to `/api/auth/login`
4. Click on it and check:
   - **Status Code**: Should be 204 or 200
   - **Response Headers**: Should include:
     ```
     Access-Control-Allow-Origin: http://localhost:5173
     Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
     Access-Control-Allow-Headers: Content-Type, Authorization
     Access-Control-Allow-Credentials: true
     ```

#### Console Tab
Look for errors like:
- "Access to XMLHttpRequest blocked by CORS policy"
- "Missing CORS header"
- "Unauthorized" (401)

### 3. Test Endpoint Directly

Use cURL to test if backend is working:

```bash
# Test OPTIONS request
curl -X OPTIONS http://localhost:5000/api/auth/login \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type" \
  -v

# Test POST request
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sheetsmart.io","password":"password"}' \
  -v
```

### 4. Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| 404 Not Found | Backend not running or endpoint path wrong |
| 403 Forbidden | CORS headers missing or frontend origin not allowed |
| 401 Unauthorized | Token missing or invalid (for /logout) |
| No Response | Backend crashed or firewall blocking |

## Checklist

- [ ] Backend running on http://localhost:5000
- [ ] Frontend running on http://localhost:5173
- [ ] `dotnet clean` completed
- [ ] `dotnet build` completed
- [ ] OPTIONS request returns 204 or 200
- [ ] OPTIONS response includes CORS headers
- [ ] POST request follows successful OPTIONS
- [ ] POST response includes token
- [ ] Token stored in sessionStorage

## Expected Response

### OPTIONS Request (Preflight)
```
Status: 204 No Content

Headers:
- Access-Control-Allow-Origin: http://localhost:5173
- Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
- Access-Control-Allow-Headers: content-type, authorization
- Access-Control-Allow-Credentials: true
```

### POST Request (Login)
```
Status: 200 OK

Body:
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "1",
    "name": "Admin User",
    "email": "admin@sheetsmart.io",
    "role": "admin"
  },
  "token": "eyJhbGc..."
}
```

## What Changed

1. ✅ Added `[EnableCors("AllowFrontend")]` to AuthController
2. ✅ Added `[AllowAnonymous]` to login endpoint
3. ✅ Added `[Authorize]` to logout endpoint
4. ✅ Cleaned up Program.cs middleware order
5. ✅ Ensured CORS runs BEFORE authentication

## Next Steps

1. Restart backend: `dotnet run`
2. Check Network tab in DevTools
3. Verify OPTIONS response includes CORS headers
4. Try login again
5. If still failing, share the exact error message and OPTIONS response status code

