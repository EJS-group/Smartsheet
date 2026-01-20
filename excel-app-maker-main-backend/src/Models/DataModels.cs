namespace SheetSmartApi.Models;

public class DataRow
{
    public string Id { get; set; } = string.Empty;
    public Dictionary<string, object?> Data { get; set; } = new();
    public List<RowValidation> Validations { get; set; } = new();
}

public class RowValidation
{
    public string RowId { get; set; } = string.Empty;
    public List<CellValidation> Errors { get; set; } = new();
    public List<CellValidation> Warnings { get; set; } = new();
    public bool HasErrors { get; set; }
    public bool HasWarnings { get; set; }
}

public class CellValidation
{
    public string Column { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // error, warning
}

public class ValidationStats
{
    public int TotalRows { get; set; }
    public int ValidRows { get; set; }
    public int RowsWithErrors { get; set; }
    public int RowsWithWarnings { get; set; }
    public int TotalErrors { get; set; }
    public int TotalWarnings { get; set; }
    public double ValidityPercentage { get; set; }
}

public class UpdateCellRequest
{
    public string RowId { get; set; } = string.Empty;
    public string ColumnKey { get; set; } = string.Empty;
    public object? Value { get; set; }
}

public class DataExportRequest
{
    public List<string>? RowIds { get; set; } // null = all rows
    public List<string>? Columns { get; set; } // null = all columns
    public string Format { get; set; } = "xlsx"; // xlsx, csv, json
}

public class DataResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public object? Data { get; set; }
}
