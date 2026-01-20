namespace SheetSmartApi.Models;

public class TeamMember
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = "user"; // admin, user, auditor
    public string Status { get; set; } = "active"; // active, pending, inactive
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public DateTime? InvitedAt { get; set; }
    public string? InvitedBy { get; set; }
}

public class AddTeamMemberRequest
{
    public string Email { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = "user";
}

public class UpdateTeamMemberRequest
{
    public string Role { get; set; } = string.Empty;
}

public class TeamMemberResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public TeamMember? Member { get; set; }
}

public class TeamListResponse
{
    public bool Success { get; set; }
    public List<TeamMember> Members { get; set; } = new();
    public int Total { get; set; }
}

public class RemoveTeamMemberResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
}
