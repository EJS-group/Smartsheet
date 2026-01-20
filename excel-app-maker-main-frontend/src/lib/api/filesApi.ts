// API service for Files management
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface FileModel {
  id: string;
  name: string;
  projectName: string;
  size: number;
  uploadedAt: string;
  uploadedBy: string;
  fileType: string;
  rowCount: number;
  columnCount: number;
}

export interface FileUploadResponse {
  success: boolean;
  message: string;
  file?: FileModel;
  rowCount?: number;
  columnCount?: number;
}

export interface FileListResponse {
  success: boolean;
  files: FileModel[];
  total: number;
}

export interface FileDetail {
  file: FileModel;
  columns: string[];
  rowCount: number;
}

const getAuthHeader = () => {
  const token = sessionStorage.getItem('sheetsmart_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

export const filesApi = {
  // List all files
  async getFiles(): Promise<FileListResponse> {
    const response = await fetch(`${API_BASE_URL}/api/files`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch files');
    return response.json();
  },

  // Get file details
  async getFileDetail(fileId: string): Promise<FileDetail> {
    const response = await fetch(`${API_BASE_URL}/api/files/${fileId}`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to fetch file detail');
    return response.json();
  },

  // Upload file
  async uploadFile(file: File, projectName: string): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectName', projectName);

    const token = sessionStorage.getItem('sheetsmart_token');
    const response = await fetch(`${API_BASE_URL}/api/files/upload`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: formData,
    });

    if (!response.ok) throw new Error('Failed to upload file');
    return response.json();
  },

  // Delete file
  async deleteFile(fileId: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/api/files/${fileId}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to delete file');
    return response.json();
  },

  // Download file
  async downloadFile(fileId: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/api/files/${fileId}/download`, {
      method: 'GET',
      headers: getAuthHeader(),
    });
    if (!response.ok) throw new Error('Failed to download file');
    return response.blob();
  },
};
