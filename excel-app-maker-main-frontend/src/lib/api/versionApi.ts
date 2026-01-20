// API service for Version control
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface VersionModel {
  id: string;
  fileId: string;
  versionNumber: number;
  createdBy: string;
  createdAt: string;
  description: string;
  columns: string[];
  rowData: Record<string, unknown>[];
  changesSummary: string;
}

export interface CellChange {
  column: string;
  oldValue: unknown;
  newValue: unknown;
}

export interface RowChange {
  rowId: string;
  changeType: 'added' | 'modified' | 'deleted';
  cellChanges: Record<string, CellChange>;
}

export interface ColumnChange {
  changeType: 'added' | 'removed' | 'renamed';
  columnName: string;
  oldName?: string;
}

export interface VersionDiff {
  versionId: string;
  versionNumber: number;
  changes: RowChange[];
  columnChanges: ColumnChange[];
  addedRows: number;
  modifiedRows: number;
  deletedRows: number;
}

export interface VersionListResponse {
  success: boolean;
  versions: VersionModel[];
  total: number;
}

export interface VersionResponse {
  success: boolean;
  message?: string;
  version?: VersionModel;
}

export interface CompareVersionsResponse {
  success: boolean;
  diff?: VersionDiff;
}

const getAuthHeader = () => {
  const token = sessionStorage.getItem('sheetsmart_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

export const versionApi = {
  // Get all versions for a file
  async getVersions(fileId: string): Promise<VersionListResponse> {
    const response = await fetch(`${API_BASE_URL}/api/version/file/${fileId}`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch versions');
    return response.json();
  },

  // Get specific version
  async getVersion(versionId: string): Promise<VersionResponse> {
    const response = await fetch(`${API_BASE_URL}/api/version/${versionId}`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch version');
    return response.json();
  },

  // Compare versions
  async compareVersions(versionId: string): Promise<CompareVersionsResponse> {
    const response = await fetch(`${API_BASE_URL}/api/version/${versionId}/compare`, {
      method: 'POST',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to compare versions');
    return response.json();
  },

  // Rollback to version
  async rollbackVersion(versionId: string): Promise<VersionResponse> {
    const response = await fetch(`${API_BASE_URL}/api/version/${versionId}/rollback`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ versionId }),
    });
    if (!response.ok) throw new Error('Failed to rollback version');
    return response.json();
  },

  // Create new version
  async createVersion(version: VersionModel): Promise<VersionResponse> {
    const response = await fetch(`${API_BASE_URL}/api/version`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(version),
    });
    if (!response.ok) throw new Error('Failed to create version');
    return response.json();
  },

  // Delete version
  async deleteVersion(versionId: string): Promise<VersionResponse> {
    const response = await fetch(`${API_BASE_URL}/api/version/${versionId}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to delete version');
    return response.json();
  },

  // Get version history with pagination
  async getVersionHistory(fileId: string, skip: number = 0, take: number = 10): Promise<VersionListResponse> {
    const response = await fetch(`${API_BASE_URL}/api/version/file/${fileId}/history?skip=${skip}&take=${take}`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch version history');
    return response.json();
  },
};
