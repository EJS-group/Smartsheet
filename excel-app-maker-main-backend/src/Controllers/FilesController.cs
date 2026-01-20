using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using SheetSmartApi.Models;
using SheetSmartApi.Services;

namespace SheetSmartApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FilesController : ControllerBase
{
    private readonly ILogger<FilesController> _logger;
    private readonly IStorageService _storageService;

    public FilesController(ILogger<FilesController> logger, IStorageService storageService)
    {
        _logger = logger;
        _storageService = storageService;
    }

    /// <summary>
    /// Get list of all files
    /// </summary>
    [HttpGet]
    public ActionResult<FileListResponse> GetFiles()
    {
        try
        {
            _logger.LogInformation("Fetching files list");
            
            return Ok(new FileListResponse
            {
                Success = true,
                Files = new List<FileModel>(),
                Total = 0
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching files");
            return StatusCode(500, new FileListResponse
            {
                Success = false,
                Files = new List<FileModel>()
            });
        }
    }

    /// <summary>
    /// Get file details by ID
    /// </summary>
    [HttpGet("{fileId}")]
    public ActionResult<FileDetail> GetFileDetail(string fileId)
    {
        try
        {
            _logger.LogInformation("Fetching file detail for {FileId}", fileId);
            
            return Ok(new FileDetail
            {
                File = new FileModel { Id = fileId },
                Columns = new List<string>(),
                RowCount = 0
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching file detail");
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    /// <summary>
    /// Upload a new file
    /// </summary>
    [HttpPost("upload")]
    public async Task<ActionResult<FileUploadResponse>> UploadFile([FromForm] IFormFile file, [FromForm] string projectName)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new FileUploadResponse
                {
                    Success = false,
                    Message = "No file provided"
                });
            }

            var allowedExtensions = new[] { ".xlsx", ".csv" };
            var fileExtension = Path.GetExtension(file.FileName).ToLower();
            
            if (!allowedExtensions.Contains(fileExtension))
            {
                return BadRequest(new FileUploadResponse
                {
                    Success = false,
                    Message = "Only .xlsx and .csv files are allowed"
                });
            }

            _logger.LogInformation("File upload started: {FileName} by user {UserId}", file.FileName, User.Identity?.Name);

            var fileName = Path.GetFileName(file.FileName);
            var fileId = Guid.NewGuid().ToString();
            var uploadPath = Path.Combine("uploads", fileId + fileExtension);

            // Create uploads directory if it doesn't exist
            Directory.CreateDirectory("uploads");

            // Save file
            using (var stream = System.IO.File.Create(uploadPath))
            {
                await file.CopyToAsync(stream);
            }

            var fileModel = new FileModel
            {
                Id = fileId,
                Name = fileName,
                ProjectName = projectName ?? fileName.Replace(fileExtension, ""),
                Size = file.Length,
                UploadedAt = DateTime.UtcNow,
                UploadedBy = User.Identity?.Name ?? "unknown",
                FileType = fileExtension.TrimStart('.'),
                Path = uploadPath,
                RowCount = 0,
                ColumnCount = 0
            };

            _logger.LogInformation("File uploaded successfully: {FileId}", fileId);

            return Ok(new FileUploadResponse
            {
                Success = true,
                Message = "File uploaded successfully",
                File = fileModel,
                RowCount = 0,
                ColumnCount = 0
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading file");
            return StatusCode(500, new FileUploadResponse
            {
                Success = false,
                Message = $"Error uploading file: {ex.Message}"
            });
        }
    }

    /// <summary>
    /// Delete a file
    /// </summary>
    [HttpDelete("{fileId}")]
    public ActionResult<DataResponse> DeleteFile(string fileId)
    {
        try
        {
            _logger.LogInformation("Deleting file: {FileId}", fileId);

            // Implementation for deleting file would go here
            // This would include permission checks and actual file deletion

            return Ok(new DataResponse
            {
                Success = true,
                Message = "File deleted successfully"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting file");
            return StatusCode(500, new DataResponse
            {
                Success = false,
                Message = ex.Message
            });
        }
    }

    /// <summary>
    /// Download a file
    /// </summary>
    [HttpGet("{fileId}/download")]
    public async Task<ActionResult> DownloadFile(string fileId)
    {
        try
        {
            _logger.LogInformation("Downloading file: {FileId}", fileId);

            // Implementation for downloading file would go here
            // This would check permissions and return the file

            return Ok(new { message = "Download started" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error downloading file");
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }
}
