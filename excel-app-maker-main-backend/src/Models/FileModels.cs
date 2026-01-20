namespace SheetSmartApi.Models;

public class FileModel
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string ProjectName { get; set; } = string.Empty;
    public long Size { get; set; }
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    public string UploadedBy { get; set; } = string.Empty;
    public string FileType { get; set; } = string.Empty; // xlsx, csv
    public string Path { get; set; } = string.Empty;
    public int RowCount { get; set; }
    public int ColumnCount { get; set; }
}

public class FileUploadRequest
{
    public string ProjectName { get; set; } = string.Empty;
}

public class FileUploadResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public FileModel? File { get; set; }
    public int RowCount { get; set; }
    public int ColumnCount { get; set; }
}

public class FileListResponse
{
    public bool Success { get; set; }
    public List<FileModel> Files { get; set; } = new();
    public int Total { get; set; }
}

public class FileDetail
{
    public FileModel File { get; set; } = new();
    public List<string> Columns { get; set; } = new();
    public int RowCount { get; set; }
}
