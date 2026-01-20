using System.Text.Json;
using SheetSmartApi.Models;

namespace SheetSmartApi.Services;

public interface IStorageService
{
    Task<User?> GetUserByEmailAsync(string email);
    Task<User?> GetUserByIdAsync(string id);
    Task<List<User>> GetAllUsersAsync();
    Task<User> CreateUserAsync(User user);
    Task<bool> UpdateUserAsync(User user);
    Task<bool> DeleteUserAsync(string id);
}

public class JsonStorageService : IStorageService
{
    private readonly string _dataPath;
    private readonly string _usersFile;
    private readonly ILogger<JsonStorageService> _logger;

    public JsonStorageService(ILogger<JsonStorageService> logger)
    {
        _logger = logger;
        _dataPath = Path.Combine(AppContext.BaseDirectory, "Data");
        _usersFile = Path.Combine(_dataPath, "users.json");

        // Create data directory if it doesn't exist
        if (!Directory.Exists(_dataPath))
        {
            Directory.CreateDirectory(_dataPath);
        }

        // Initialize users file if it doesn't exist
        if (!File.Exists(_usersFile))
        {
            InitializeDefaultUsers();
        }
    }

    private void InitializeDefaultUsers()
    {
        var defaultUsers = new List<User>
        {
            new User
            {
                Id = "admin-1",
                Name = "Admin User",
                Email = "admin@sheetsmart.io",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Aaaaa#1"),
                Role = "admin",
                CreatedAt = DateTime.UtcNow
            },
            new User
            {
                Id = "user-1",
                Name = "Regular User",
                Email = "user@sheetsmart.io",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("User123!"),
                Role = "user",
                CreatedAt = DateTime.UtcNow
            },
            new User
            {
                Id = "auditor-1",
                Name = "Auditor User",
                Email = "auditor@sheetsmart.io",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Audit123!"),
                Role = "auditor",
                CreatedAt = DateTime.UtcNow
            }
        };

        SaveUsersToFile(defaultUsers);
        _logger.LogInformation("Initialized default users in storage");
    }

    public async Task<User?> GetUserByEmailAsync(string email)
    {
        var users = await GetAllUsersAsync();
        return users.FirstOrDefault(u => u.Email.Equals(email, StringComparison.OrdinalIgnoreCase));
    }

    public async Task<User?> GetUserByIdAsync(string id)
    {
        var users = await GetAllUsersAsync();
        return users.FirstOrDefault(u => u.Id == id);
    }

    public async Task<List<User>> GetAllUsersAsync()
    {
        try
        {
            if (!File.Exists(_usersFile))
            {
                return new List<User>();
            }

            var json = await File.ReadAllTextAsync(_usersFile);
            var users = JsonSerializer.Deserialize<List<User>>(json, GetJsonOptions());
            return users ?? new List<User>();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reading users from storage");
            return new List<User>();
        }
    }

    public async Task<User> CreateUserAsync(User user)
    {
        var users = await GetAllUsersAsync();

        // Check if email already exists
        if (users.Any(u => u.Email.Equals(user.Email, StringComparison.OrdinalIgnoreCase)))
        {
            throw new InvalidOperationException("Email already exists");
        }

        user.Id = $"user-{Guid.NewGuid()}";
        user.CreatedAt = DateTime.UtcNow;
        users.Add(user);

        SaveUsersToFile(users);
        _logger.LogInformation("User created: {Email}", user.Email);

        return user;
    }

    public async Task<bool> UpdateUserAsync(User user)
    {
        var users = await GetAllUsersAsync();
        var existingUser = users.FirstOrDefault(u => u.Id == user.Id);

        if (existingUser == null)
        {
            return false;
        }

        var index = users.IndexOf(existingUser);
        users[index] = user;

        SaveUsersToFile(users);
        _logger.LogInformation("User updated: {Email}", user.Email);

        return true;
    }

    public async Task<bool> DeleteUserAsync(string id)
    {
        var users = await GetAllUsersAsync();
        var user = users.FirstOrDefault(u => u.Id == id);

        if (user == null)
        {
            return false;
        }

        users.Remove(user);
        SaveUsersToFile(users);
        _logger.LogInformation("User deleted: {Id}", id);

        return true;
    }

    private void SaveUsersToFile(List<User> users)
    {
        try
        {
            var json = JsonSerializer.Serialize(users, GetJsonOptions());
            File.WriteAllText(_usersFile, json);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving users to storage");
            throw;
        }
    }

    private JsonSerializerOptions GetJsonOptions()
    {
        return new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true
        };
    }
}
