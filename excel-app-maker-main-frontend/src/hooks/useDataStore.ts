import { useState, useCallback, useMemo } from 'react';
import { ParsedColumn, parseExcelFile, exportToExcel, ParsedData } from '@/lib/excelParser';
import { 
  RowValidation, 
  validateAllRows, 
  addDuplicateValidations, 
  computeStats,
  ValidationStats 
} from '@/lib/validation';
import { VersionManager, Version, VersionDiff } from '@/lib/versionManager';
import { filesApi } from '@/lib/api/filesApi';
import { dataApi } from '@/lib/api/dataApi';
import { versionApi } from '@/lib/api/versionApi';
import { toast } from 'sonner';

export interface DataStore {
  // State
  isLoading: boolean;
  hasData: boolean;
  projectName: string;
  fileName: string;
  columns: ParsedColumn[];
  rows: RowValidation[];
  stats: ValidationStats | null;
  versions: Version[];
  currentVersion: Version | null;
  
  // Actions
  loadFile: (file: File) => Promise<void>;
  exportData: (filteredRows?: RowValidation[]) => void;
  updateCell: (rowId: string, key: string, value: string | number) => void;
  rollbackToVersion: (versionId: string) => void;
  compareWithVersion: (versionId: string) => VersionDiff | null;
  reset: () => void;
}

export function useDataStore(): DataStore {
  const [isLoading, setIsLoading] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [fileName, setFileName] = useState('');
  const [columns, setColumns] = useState<ParsedColumn[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string | number>[]>([]);
  const [currentFileId, setCurrentFileId] = useState<string>('');
  const [versionManager] = useState(() => new VersionManager('Admin'));
  const [versions, setVersions] = useState<Version[]>([]);
  
  // Compute validated rows
  const rows = useMemo(() => {
    if (columns.length === 0 || rawRows.length === 0) return [];
    const validated = validateAllRows(rawRows, columns);
    return addDuplicateValidations(validated, columns);
  }, [rawRows, columns]);
  
  // Compute stats
  const stats = useMemo(() => {
    if (rows.length === 0) return null;
    return computeStats(rows);
  }, [rows]);
  
  const currentVersion = versionManager.getCurrentVersion();
  const hasData = columns.length > 0 && rawRows.length > 0;
  
  // Load file
  const loadFile = useCallback(async (file: File) => {
    setIsLoading(true);
    
    try {
      // Upload file to backend
      const projectName_ = file.name.replace(/\.(xlsx|csv)$/i, '');
      const uploadResponse = await filesApi.uploadFile(file, projectName_);
      
      if (!uploadResponse.success || !uploadResponse.file) {
        throw new Error(uploadResponse.message || 'Upload failed');
      }
      
      // Store file ID
      setCurrentFileId(uploadResponse.file.id);
      
      // Parse file locally
      const parsed = await parseExcelFile(file);
      
      // Update state
      setFileName(file.name);
      setProjectName(projectName_);
      setColumns(parsed.columns);
      setRawRows(parsed.rows);
      
      // Create version locally and on backend
      versionManager.createVersion(file.name, parsed.columns, parsed.rows);
      setVersions(versionManager.getAllVersions());
      
      // Fetch versions from backend
      try {
        const versionsResponse = await versionApi.getVersions(uploadResponse.file.id);
        if (versionsResponse.success) {
          // Update versions from backend if available
        }
      } catch (error) {
        console.warn('Failed to fetch versions from backend:', error);
      }
      
      toast.success(`Loaded ${parsed.rows.length} rows from ${file.name}`, {
        description: `${parsed.columns.length} columns detected`,
      });
    } catch (error) {
      console.error('Failed to load file:', error);
      toast.error('Failed to load file', {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsLoading(false);
    }
  }, [versionManager]);
  
  // Export data
  const exportData = useCallback((filteredRows?: RowValidation[]) => {
    const rowsToExport = filteredRows || rows;
    const dataToExport = rowsToExport.map(r => r.data);
    
    const exportFileName = `${projectName || 'export'}_${new Date().toISOString().split('T')[0]}.xlsx`;
    exportToExcel(columns, dataToExport, exportFileName);
    
    // Also trigger backend export if file is uploaded
    if (currentFileId) {
      dataApi.exportData(currentFileId, filteredRows?.map(r => r.rowId), undefined, 'xlsx').catch(error => {
        console.warn('Backend export failed:', error);
      });
    }
    
    toast.success('Export complete', {
      description: `${rowsToExport.length} rows exported to ${exportFileName}`,
    });
  }, [rows, columns, projectName, currentFileId]);
  
  // Update cell
  const updateCell = useCallback((rowId: string, key: string, value: string | number) => {
    setRawRows(prev => {
      const index = parseInt(rowId.replace('row-', '')) - 1;
      if (index < 0 || index >= prev.length) return prev;
      
      const newRows = [...prev];
      newRows[index] = { ...newRows[index], [key]: value };
      return newRows;
    });
    
    // Update on backend if file is uploaded
    if (currentFileId) {
      dataApi.updateCell(currentFileId, { rowId, columnKey: key, value }).catch(error => {
        console.warn('Backend cell update failed:', error);
      });
    }
  }, [currentFileId]);
  
  // Rollback
  const rollbackToVersion = useCallback((versionId: string) => {
    const version = versionManager.rollback(versionId);
    if (version) {
      setColumns(version.columns);
      setRawRows(version.rows);
      setVersions(versionManager.getAllVersions());
      
      // Rollback on backend if file is uploaded
      if (currentFileId) {
        versionApi.rollbackVersion(versionId).catch(error => {
          console.warn('Backend rollback failed:', error);
        });
      }
      
      toast.success(`Rolled back to version ${versionId}`, {
        description: 'A new version has been created from the rollback',
      });
    }
  }, [versionManager, currentFileId]);
  
  // Compare versions
  const compareWithVersion = useCallback((versionId: string) => {
    return versionManager.compareWithVersion(versionId);
  }, [versionManager]);
  
  // Reset
  const reset = useCallback(() => {
    setProjectName('');
    setFileName('');
    setColumns([]);
    setRawRows([]);
  }, []);
  
  return {
    isLoading,
    hasData,
    projectName,
    fileName,
    columns,
    rows,
    stats,
    versions,
    currentVersion,
    loadFile,
    exportData,
    updateCell,
    rollbackToVersion,
    compareWithVersion,
    reset,
  };
}
