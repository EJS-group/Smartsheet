// API service for Data operations
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface DataRow {
  id: string;
  data: Record<string, unknown>;
  validations: RowValidation[];
}

export interface RowValidation {
  rowId: string;
  errors: CellValidation[];
  warnings: CellValidation[];
  hasErrors: boolean;
  hasWarnings: boolean;
}

export interface CellValidation {
  column: string;
  message: string;
  type: 'error' | 'warning';
}

export interface ValidationStats {
  totalRows: number;
  validRows: number;
  rowsWithErrors: number;
  rowsWithWarnings: number;
  totalErrors: number;
  totalWarnings: number;
  validityPercentage: number;
}

export interface UpdateCellRequest {
  rowId: string;
  columnKey: string;
  value: unknown;
}

export interface DataResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}

const getAuthHeader = () => {
  const token = sessionStorage.getItem('sheetsmart_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

export const dataApi = {
  // Get data rows
  async getData(
    fileId: string,
    pageSize: number = 25,
    pageNumber: number = 1
  ): Promise<DataResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/data/${fileId}?pageSize=${pageSize}&pageNumber=${pageNumber}`,
      {
        method: 'GET',
        headers: getAuthHeader(),
      }
    );
    if (!response.ok) throw new Error('Failed to fetch data');
    return response.json();
  },

  // Get data statistics
  async getStats(fileId: string): Promise<DataResponse> {
    const response = await fetch(`${API_BASE_URL}/api/data/${fileId}/stats`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  // Update cell
  async updateCell(fileId: string, request: UpdateCellRequest): Promise<DataResponse> {
    const response = await fetch(`${API_BASE_URL}/api/data/${fileId}/cell`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Failed to update cell');
    return response.json();
  },

  // Validate data
  async validateData(fileId: string): Promise<DataResponse> {
    const response = await fetch(`${API_BASE_URL}/api/data/${fileId}/validate`, {
      method: 'POST',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to validate data');
    return response.json();
  },

  // Export data
  async exportData(
    fileId: string,
    rowIds?: string[],
    columns?: string[],
    format: string = 'xlsx'
  ): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/api/data/${fileId}/export`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ rowIds, columns, format }),
    });
    if (!response.ok) throw new Error('Failed to export data');
    return response.blob();
  },

  // Get row details
  async getRow(fileId: string, rowId: string): Promise<DataResponse> {
    const response = await fetch(`${API_BASE_URL}/api/data/${fileId}/rows/${rowId}`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch row');
    return response.json();
  },

  // Bulk update cells
  async bulkUpdateCells(fileId: string, requests: UpdateCellRequest[]): Promise<DataResponse> {
    const response = await fetch(`${API_BASE_URL}/api/data/${fileId}/bulk-update`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify(requests),
    });
    if (!response.ok) throw new Error('Failed to bulk update cells');
    return response.json();
  },
};
