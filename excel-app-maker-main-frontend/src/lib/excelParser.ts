import * as XLSX from 'xlsx';

export interface ParsedColumn {
  key: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'date' | 'phone';
  required: boolean;
  isPrimaryKey?: boolean;
}

export interface ParsedData {
  columns: ParsedColumn[];
  rows: Record<string, string | number>[];
  fileName: string;
  sheetName: string;
}

// Detect the data type of a value
function detectType(value: unknown): 'text' | 'number' | 'email' | 'date' | 'phone' {
  if (value === null || value === undefined || value === '') return 'text';
  
  const strValue = String(value).trim();
  
  // Email pattern
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(strValue)) {
    return 'email';
  }
  
  // Phone pattern (various formats)
  if (/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/.test(strValue.replace(/\s/g, ''))) {
    return 'phone';
  }
  
  // Date patterns
  if (/^\d{4}-\d{2}-\d{2}$/.test(strValue) || 
      /^\d{2}\/\d{2}\/\d{4}$/.test(strValue) ||
      /^\d{2}-\d{2}-\d{4}$/.test(strValue) ||
      (value instanceof Date)) {
    return 'date';
  }
  
  // Number
  if (!isNaN(Number(strValue)) && strValue !== '') {
    return 'number';
  }
  
  return 'text';
}

// Determine column type based on majority of values
function inferColumnType(values: unknown[]): 'text' | 'number' | 'email' | 'date' | 'phone' {
  const typeCounts: Record<string, number> = {
    text: 0,
    number: 0,
    email: 0,
    date: 0,
    phone: 0,
  };
  
  const nonEmptyValues = values.filter(v => v !== null && v !== undefined && v !== '');
  
  nonEmptyValues.forEach(value => {
    const type = detectType(value);
    typeCounts[type]++;
  });
  
  // If majority is a specific type, use it
  const total = nonEmptyValues.length;
  if (total === 0) return 'text';
  
  for (const [type, count] of Object.entries(typeCounts)) {
    if (count / total >= 0.5) {
      return type as 'text' | 'number' | 'email' | 'date' | 'phone';
    }
  }
  
  return 'text';
}

// Check if a column could be a primary key
function isPotentialPrimaryKey(columnName: string, values: unknown[]): boolean {
  const lowerName = columnName.toLowerCase();
  
  // Check naming conventions
  if (lowerName === 'id' || lowerName.endsWith('_id') || lowerName.endsWith('id')) {
    return true;
  }
  
  // Check for unique values
  const nonEmptyValues = values.filter(v => v !== null && v !== undefined && v !== '');
  const uniqueValues = new Set(nonEmptyValues.map(v => String(v)));
  
  return uniqueValues.size === nonEmptyValues.length && nonEmptyValues.length > 0;
}

// Check if column should be required
function isRequired(columnName: string, values: unknown[]): boolean {
  const lowerName = columnName.toLowerCase();
  
  // Common required field names
  const requiredPatterns = ['name', 'email', 'id', 'date', 'title', 'status'];
  if (requiredPatterns.some(p => lowerName.includes(p))) {
    return true;
  }
  
  // If all values are filled, it's likely required
  const filledCount = values.filter(v => v !== null && v !== undefined && v !== '').length;
  return filledCount === values.length;
}

// Format Excel date serial to YYYY-MM-DD
function formatExcelDate(value: unknown): string | number {
  if (value === null || value === undefined) return '';
  
  if (typeof value === 'number') {
    // Excel stores dates as numbers
    const date = XLSX.SSF.parse_date_code(value);
    if (date) {
      return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    }
  }
  
  return value as string | number;
}

export async function parseExcelFile(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        
        // Get first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
          defval: '',
          raw: false 
        });
        
        if (jsonData.length === 0) {
          throw new Error('No data found in the file');
        }
        
        // Extract column names from first row
        const columnNames = Object.keys(jsonData[0] as object);
        
        // Analyze columns
        const columns: ParsedColumn[] = columnNames.map(name => {
          const values = jsonData.map(row => (row as Record<string, unknown>)[name]);
          const type = inferColumnType(values);
          const required = isRequired(name, values);
          const isPrimaryKey = isPotentialPrimaryKey(name, values);
          
          return {
            key: name.replace(/\s+/g, '_').toLowerCase(),
            label: name,
            type,
            required,
            isPrimaryKey,
          };
        });
        
        // Transform rows
        const rows = jsonData.map((row) => {
          const transformedRow: Record<string, string | number> = {};
          columnNames.forEach((name, index) => {
            const col = columns[index];
            let value = (row as Record<string, unknown>)[name];
            
            // Format dates
            if (col.type === 'date') {
              value = formatExcelDate(value);
            }
            
            transformedRow[col.key] = value as string | number;
          });
          return transformedRow;
        });
        
        resolve({
          columns,
          rows,
          fileName: file.name,
          sheetName,
        });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

export function exportToExcel(
  columns: ParsedColumn[], 
  rows: Record<string, string | number>[],
  fileName: string = 'export.xlsx'
): void {
  // Create worksheet data
  const wsData = [
    columns.map(col => col.label),
    ...rows.map(row => columns.map(col => row[col.key]))
  ];
  
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data');
  
  // Download
  XLSX.writeFile(wb, fileName);
}
