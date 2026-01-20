using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using SheetSmartApi.Models;

namespace SheetSmartApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TeamController : ControllerBase
{
    private readonly ILogger<TeamController> _logger;

    public TeamController(ILogger<TeamController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Get all team members
    /// </summary>
    [HttpGet]
    public ActionResult<TeamListResponse> GetTeamMembers()
    {
        try
        {
            _logger.LogInformation("Fetching team members list");

            return Ok(new TeamListResponse
            {
                Success = true,
                Members = new List<TeamMember>(),
                Total = 0
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching team members");
            return StatusCode(500, new TeamListResponse
            {
                Success = false,
                Members = new List<TeamMember>()
            });
        }
    }

    /// <summary>
    /// Get team member by ID
    /// </summary>
    [HttpGet("{memberId}")]
    public ActionResult<TeamMemberResponse> GetTeamMember(string memberId)
    {
        try
        {
            _logger.LogInformation("Fetching team member {MemberId}", memberId);

            return Ok(new TeamMemberResponse
            {
                Success = true,
                Member = new TeamMember { Id = memberId }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching team member");
            return StatusCode(500, new TeamMemberResponse
            {
                Success = false,
                Message = ex.Message
            });
        }
    }

    /// <summary>
    /// Add a new team member
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult<TeamMemberResponse>> AddTeamMember([FromBody] AddTeamMemberRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _logger.LogInformation("Adding team member {Email} with role {Role}", request.Email, request.Role);

            var member = new TeamMember
            {
                Id = Guid.NewGuid().ToString(),
                Email = request.Email,
                Name = request.Name,
                Role = request.Role,
                Status = "pending",
                InvitedAt = DateTime.UtcNow,
                InvitedBy = User.Identity?.Name ?? "unknown"
            };

            return Ok(new TeamMemberResponse
            {
                Success = true,
                Message = "Team member invitation sent",
                Member = member
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error adding team member");
            return StatusCode(500, new TeamMemberResponse
            {
                Success = false,
                Message = ex.Message
            });
        }
    }

    /// <summary>
    /// Update team member role
    /// </summary>
    [HttpPut("{memberId}")]
    [Authorize(Roles = "admin")]
    public ActionResult<TeamMemberResponse> UpdateTeamMember(string memberId, [FromBody] UpdateTeamMemberRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _logger.LogInformation("Updating team member {MemberId} role to {Role}", memberId, request.Role);

            return Ok(new TeamMemberResponse
            {
                Success = true,
                Message = "Team member role updated",
                Member = new TeamMember
                {
                    Id = memberId,
                    Role = request.Role
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating team member");
            return StatusCode(500, new TeamMemberResponse
            {
                Success = false,
                Message = ex.Message
            });
        }
    }

    /// <summary>
    /// Remove a team member
    /// </summary>
    [HttpDelete("{memberId}")]
    [Authorize(Roles = "admin")]
    public ActionResult<RemoveTeamMemberResponse> RemoveTeamMember(string memberId)
    {
        try
        {
            _logger.LogInformation("Removing team member {MemberId}", memberId);

            return Ok(new RemoveTeamMemberResponse
            {
                Success = true,
                Message = "Team member removed successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing team member");
            return StatusCode(500, new RemoveTeamMemberResponse
            {
                Success = false,
                Message = ex.Message
            });
        }
    }

    /// <summary>
    /// Accept team invitation
    /// </summary>
    [HttpPost("{memberId}/accept-invite")]
    [AllowAnonymous]
    public ActionResult<TeamMemberResponse> AcceptInvite(string memberId, [FromBody] dynamic data)
    {
        try
        {
            _logger.LogInformation("Team member {MemberId} accepting invitation", memberId);

            return Ok(new TeamMemberResponse
            {
                Success = true,
                Message = "Invitation accepted"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error accepting invitation");
            return StatusCode(500, new TeamMemberResponse
            {
                Success = false,
                Message = ex.Message
            });
        }
    }

    /// <summary>
    /// Resend invitation to team member
    /// </summary>
    [HttpPost("{memberId}/resend-invite")]
    [Authorize(Roles = "admin")]
    public ActionResult<TeamMemberResponse> ResendInvite(string memberId)
    {
        try
        {
            _logger.LogInformation("Resending invitation to team member {MemberId}", memberId);

            return Ok(new TeamMemberResponse
            {
                Success = true,
                Message = "Invitation resent successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error resending invitation");
            return StatusCode(500, new TeamMemberResponse
            {
                Success = false,
                Message = ex.Message
            });
        }
    }
}
