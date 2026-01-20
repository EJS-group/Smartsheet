import { ParsedColumn } from './excelParser';

export interface CellValidation {
  isValid: boolean;
  type?: 'error' | 'warning';
  message?: string;
}

export interface RowValidation {
  id: string;
  data: Record<string, string | number>;
  validations: Record<string, CellValidation>;
  hasErrors: boolean;
  hasWarnings: boolean;
}

// Validation rules
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$|^\d{2}\/\d{2}\/\d{4}$|^\d{2}-\d{2}-\d{4}$/;

function validateEmail(value: string): CellValidation {
  if (!value) return { isValid: true };
  
  const trimmed = value.trim();
  if (!emailRegex.test(trimmed)) {
    return {
      isValid: false,
      type: 'error',
      message: 'Invalid email format. Example: name@company.com'
    };
  }
  return { isValid: true };
}

function validatePhone(value: string): CellValidation {
  if (!value) return { isValid: true };
  
  const cleaned = value.replace(/\s/g, '');
  if (!phoneRegex.test(cleaned)) {
    return {
      isValid: false,
      type: 'warning',
      message: 'Phone format may be incorrect. Example: +1-555-123-4567'
    };
  }
  return { isValid: true };
}

function validateDate(value: string | number): CellValidation {
  if (!value) return { isValid: true };
  
  const strValue = String(value).trim();
  
  // Check common formats
  if (!dateRegex.test(strValue)) {
    // Try parsing as date
    const parsed = new Date(strValue);
    if (isNaN(parsed.getTime())) {
      return {
        isValid: false,
        type: 'warning',
        message: 'Date format should be YYYY-MM-DD'
      };
    }
  }
  return { isValid: true };
}

function validateNumber(value: string | number): CellValidation {
  if (value === '' || value === null || value === undefined) return { isValid: true };
  
  if (isNaN(Number(value))) {
    return {
      isValid: false,
      type: 'error',
      message: 'Expected a number'
    };
  }
  return { isValid: true };
}

function validateRequired(value: string | number, columnLabel: string): CellValidation {
  if (value === '' || value === null || value === undefined) {
    return {
      isValid: false,
      type: 'error',
      message: `${columnLabel} is required`
    };
  }
  return { isValid: true };
}

export function validateCell(
  value: string | number,
  column: ParsedColumn
): CellValidation {
  // Check required first
  if (column.required) {
    const requiredValidation = validateRequired(value, column.label);
    if (!requiredValidation.isValid) {
      return requiredValidation;
    }
  }
  
  // Type-specific validation
  switch (column.type) {
    case 'email':
      return validateEmail(String(value));
    case 'phone':
      return validatePhone(String(value));
    case 'date':
      return validateDate(value);
    case 'number':
      return validateNumber(value);
    default:
      return { isValid: true };
  }
}

export function validateRow(
  row: Record<string, string | number>,
  columns: ParsedColumn[],
  rowId: string
): RowValidation {
  const validations: Record<string, CellValidation> = {};
  let hasErrors = false;
  let hasWarnings = false;
  
  columns.forEach(column => {
    const validation = validateCell(row[column.key], column);
    validations[column.key] = validation;
    
    if (!validation.isValid) {
      if (validation.type === 'error') hasErrors = true;
      if (validation.type === 'warning') hasWarnings = true;
    }
  });
  
  return {
    id: rowId,
    data: row,
    validations,
    hasErrors,
    hasWarnings,
  };
}

export function validateAllRows(
  rows: Record<string, string | number>[],
  columns: ParsedColumn[]
): RowValidation[] {
  return rows.map((row, index) => validateRow(row, columns, `row-${index + 1}`));
}

// Check for duplicates in a column
export function findDuplicates(
  rows: Record<string, string | number>[],
  columnKey: string
): Set<string | number> {
  const seen = new Map<string | number, number>();
  const duplicates = new Set<string | number>();
  
  rows.forEach(row => {
    const value = row[columnKey];
    if (value !== '' && value !== null && value !== undefined) {
      const count = seen.get(value) || 0;
      seen.set(value, count + 1);
      if (count > 0) {
        duplicates.add(value);
      }
    }
  });
  
  return duplicates;
}

// Add duplicate warnings to validations
export function addDuplicateValidations(
  validatedRows: RowValidation[],
  columns: ParsedColumn[]
): RowValidation[] {
  const primaryKeyColumns = columns.filter(col => col.isPrimaryKey);
  
  if (primaryKeyColumns.length === 0) return validatedRows;
  
  primaryKeyColumns.forEach(col => {
    const duplicates = findDuplicates(
      validatedRows.map(r => r.data),
      col.key
    );
    
    if (duplicates.size > 0) {
      validatedRows.forEach(row => {
        if (duplicates.has(row.data[col.key])) {
          // Only add if no existing error
          if (row.validations[col.key].isValid) {
            row.validations[col.key] = {
              isValid: false,
              type: 'error',
              message: `Duplicate value found in ${col.label}`
            };
            row.hasErrors = true;
          }
        }
      });
    }
  });
  
  return validatedRows;
}

// Compute stats
export interface ValidationStats {
  totalRows: number;
  validRows: number;
  errorRows: number;
  warningRows: number;
  totalErrors: number;
  totalWarnings: number;
}

export function computeStats(rows: RowValidation[]): ValidationStats {
  const stats = {
    totalRows: rows.length,
    validRows: 0,
    errorRows: 0,
    warningRows: 0,
    totalErrors: 0,
    totalWarnings: 0,
  };
  
  rows.forEach(row => {
    if (!row.hasErrors && !row.hasWarnings) {
      stats.validRows++;
    }
    if (row.hasErrors) stats.errorRows++;
    if (row.hasWarnings) stats.warningRows++;
    
    Object.values(row.validations).forEach(v => {
      if (!v.isValid) {
        if (v.type === 'error') stats.totalErrors++;
        if (v.type === 'warning') stats.totalWarnings++;
      }
    });
  });
  
  return stats;
}
