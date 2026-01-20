namespace SheetSmartApi.Models;

public class VersionModel
{
    public string Id { get; set; } = string.Empty;
    public string FileId { get; set; } = string.Empty;
    public int VersionNumber { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string Description { get; set; } = string.Empty;
    public List<string> Columns { get; set; } = new();
    public List<Dictionary<string, object?>> RowData { get; set; } = new();
    public string ChangesSummary { get; set; } = string.Empty;
}

public class VersionDiff
{
    public string VersionId { get; set; } = string.Empty;
    public int VersionNumber { get; set; }
    public List<RowChange> Changes { get; set; } = new();
    public List<ColumnChange> ColumnChanges { get; set; } = new();
    public int AddedRows { get; set; }
    public int ModifiedRows { get; set; }
    public int DeletedRows { get; set; }
}

public class RowChange
{
    public string RowId { get; set; } = string.Empty;
    public string ChangeType { get; set; } = string.Empty; // added, modified, deleted
    public Dictionary<string, CellChange> CellChanges { get; set; } = new();
}

public class CellChange
{
    public string Column { get; set; } = string.Empty;
    public object? OldValue { get; set; }
    public object? NewValue { get; set; }
}

public class ColumnChange
{
    public string ChangeType { get; set; } = string.Empty; // added, removed, renamed
    public string ColumnName { get; set; } = string.Empty;
    public string? OldName { get; set; }
}

public class VersionListResponse
{
    public bool Success { get; set; }
    public List<VersionModel> Versions { get; set; } = new();
    public int Total { get; set; }
}

public class VersionResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public VersionModel? Version { get; set; }
}

public class RollbackRequest
{
    public string VersionId { get; set; } = string.Empty;
}

public class CompareVersionsResponse
{
    public bool Success { get; set; }
    public VersionDiff? Diff { get; set; }
}
