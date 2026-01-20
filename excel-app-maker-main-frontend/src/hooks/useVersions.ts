import { useState, useCallback } from 'react';
import { versionApi, VersionModel, VersionDiff } from '@/lib/api/versionApi';
import { toast } from 'sonner';

export interface VersionStore {
  versions: VersionModel[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadVersions: (fileId: string) => Promise<void>;
  getVersion: (versionId: string) => Promise<VersionModel | null>;
  compareVersions: (versionId: string) => Promise<VersionDiff | null>;
  rollbackVersion: (versionId: string) => Promise<boolean>;
  createVersion: (version: VersionModel) => Promise<boolean>;
  deleteVersion: (versionId: string) => Promise<boolean>;
  loadVersionHistory: (fileId: string, skip?: number, take?: number) => Promise<void>;
}

export function useVersions(): VersionStore {
  const [versions, setVersions] = useState<VersionModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load versions
  const loadVersions = useCallback(async (fileId: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await versionApi.getVersions(fileId);
      if (response.success) {
        setVersions(response.versions);
      } else {
        setError('Failed to load versions');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load versions';
      setError(message);
      console.error('Error loading versions:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get specific version
  const getVersion = useCallback(async (versionId: string): Promise<VersionModel | null> => {
    try {
      const response = await versionApi.getVersion(versionId);
      if (response.success && response.version) {
        return response.version;
      }
      return null;
    } catch (err) {
      console.error('Error fetching version:', err);
      return null;
    }
  }, []);

  // Compare versions
  const compareVersions = useCallback(async (versionId: string): Promise<VersionDiff | null> => {
    try {
      const response = await versionApi.compareVersions(versionId);
      if (response.success && response.diff) {
        return response.diff;
      }
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to compare versions';
      toast.error('Error', { description: message });
      return null;
    }
  }, []);

  // Rollback version
  const rollbackVersion = useCallback(async (versionId: string): Promise<boolean> => {
    try {
      const response = await versionApi.rollbackVersion(versionId);
      if (response.success) {
        toast.success('Version restored', { description: 'Rolled back successfully' });
        return true;
      } else {
        toast.error('Error', { description: response.message || 'Failed to rollback' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to rollback version';
      toast.error('Error', { description: message });
      return false;
    }
  }, []);

  // Create version
  const createVersion = useCallback(async (version: VersionModel): Promise<boolean> => {
    try {
      const response = await versionApi.createVersion(version);
      if (response.success && response.version) {
        setVersions(prev => [...prev, response.version!]);
        toast.success('Version created', { description: 'New version saved' });
        return true;
      } else {
        toast.error('Error', { description: response.message || 'Failed to create version' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create version';
      toast.error('Error', { description: message });
      return false;
    }
  }, []);

  // Delete version
  const deleteVersion = useCallback(async (versionId: string): Promise<boolean> => {
    try {
      const response = await versionApi.deleteVersion(versionId);
      if (response.success) {
        setVersions(prev => prev.filter(v => v.id !== versionId));
        toast.success('Version deleted', { description: 'Version removed successfully' });
        return true;
      } else {
        toast.error('Error', { description: response.message || 'Failed to delete version' });
        return false;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete version';
      toast.error('Error', { description: message });
      return false;
    }
  }, []);

  // Load version history with pagination
  const loadVersionHistory = useCallback(async (fileId: string, skip: number = 0, take: number = 10) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await versionApi.getVersionHistory(fileId, skip, take);
      if (response.success) {
        setVersions(response.versions);
      } else {
        setError('Failed to load version history');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load version history';
      setError(message);
      console.error('Error loading version history:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    versions,
    isLoading,
    error,
    loadVersions,
    getVersion,
    compareVersions,
    rollbackVersion,
    createVersion,
    deleteVersion,
    loadVersionHistory,
  };
}
