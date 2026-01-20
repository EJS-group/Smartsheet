# Backend Instructions for .NET 8.0

## Setup

1. Install .NET 8.0 SDK from https://dotnet.microsoft.com/download/dotnet/8.0

2. Navigate to the backend directory:
   ```bash
   cd backend
   ```

3. Restore packages:
   ```bash
   dotnet restore
   ```

4. Build the project:
   ```bash
   dotnet build
   ```

5. Run the application:
   ```bash
   dotnet run
   ```

The API will be available at:
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:5001`
- Swagger UI: `http://localhost:5000/swagger/index.html`

## Database

The application uses JSON file-based storage located in:
- `backend/Data/users.json`

Default users are automatically created on first run:
- Admin: admin@sheetsmart.io / Aaaaa#1
- User: user@sheetsmart.io / User123!
- Auditor: auditor@sheetsmart.io / Audit123!

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/logout` - Logout (requires Bearer token)

### Health Check
- `GET /health` - Health check endpoint

## Configuration

Edit `appsettings.json` to configure:
- JWT Secret, Issuer, Audience, Expiry
- CORS allowed origins
- Logging levels

## CORS

The API is configured to allow requests from:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000` (Alternative dev port)
- `http://localhost:5000` (API itself)
