import { ParsedColumn } from './excelParser';
import { RowValidation } from './validation';

export interface Version {
  id: string;
  version: number;
  createdAt: Date;
  createdBy: string;
  fileName: string;
  columns: ParsedColumn[];
  rows: Record<string, string | number>[];
  changes: {
    added: number;
    updated: number;
    deleted: number;
  };
  isCurrent?: boolean;
}

export interface VersionDiff {
  added: Record<string, string | number>[];
  updated: { before: Record<string, string | number>; after: Record<string, string | number> }[];
  deleted: Record<string, string | number>[];
}

// Compare two versions and return the differences
export function compareVersions(
  oldRows: Record<string, string | number>[],
  newRows: Record<string, string | number>[],
  primaryKey: string = 'id'
): VersionDiff {
  const diff: VersionDiff = {
    added: [],
    updated: [],
    deleted: [],
  };
  
  // Create maps for faster lookup
  const oldMap = new Map<string | number, Record<string, string | number>>();
  const newMap = new Map<string | number, Record<string, string | number>>();
  
  oldRows.forEach(row => {
    const key = row[primaryKey];
    if (key !== undefined && key !== '') {
      oldMap.set(key, row);
    }
  });
  
  newRows.forEach(row => {
    const key = row[primaryKey];
    if (key !== undefined && key !== '') {
      newMap.set(key, row);
    }
  });
  
  // Find added and updated
  newMap.forEach((newRow, key) => {
    const oldRow = oldMap.get(key);
    
    if (!oldRow) {
      diff.added.push(newRow);
    } else {
      // Check if updated
      const hasChanges = Object.keys(newRow).some(
        k => String(newRow[k]) !== String(oldRow[k])
      );
      if (hasChanges) {
        diff.updated.push({ before: oldRow, after: newRow });
      }
    }
  });
  
  // Find deleted
  oldMap.forEach((oldRow, key) => {
    if (!newMap.has(key)) {
      diff.deleted.push(oldRow);
    }
  });
  
  return diff;
}

// Version manager class
export class VersionManager {
  private versions: Version[] = [];
  private currentUser: string = 'Current User';
  
  constructor(userName?: string) {
    if (userName) this.currentUser = userName;
  }
  
  setUser(userName: string) {
    this.currentUser = userName;
  }
  
  createVersion(
    fileName: string,
    columns: ParsedColumn[],
    rows: Record<string, string | number>[]
  ): Version {
    const previousVersion = this.getCurrentVersion();
    
    // Calculate changes
    let changes = { added: rows.length, updated: 0, deleted: 0 };
    
    if (previousVersion) {
      const primaryKeyCol = columns.find(c => c.isPrimaryKey);
      const primaryKey = primaryKeyCol?.key || columns[0]?.key || 'id';
      
      const diff = compareVersions(previousVersion.rows, rows, primaryKey);
      changes = {
        added: diff.added.length,
        updated: diff.updated.length,
        deleted: diff.deleted.length,
      };
    }
    
    // Mark previous version as not current
    if (previousVersion) {
      previousVersion.isCurrent = false;
    }
    
    const newVersion: Version = {
      id: `v${this.versions.length + 1}`,
      version: this.versions.length + 1,
      createdAt: new Date(),
      createdBy: this.currentUser,
      fileName,
      columns,
      rows: [...rows],
      changes,
      isCurrent: true,
    };
    
    this.versions.unshift(newVersion);
    return newVersion;
  }
  
  getCurrentVersion(): Version | null {
    return this.versions.find(v => v.isCurrent) || null;
  }
  
  getVersionById(id: string): Version | null {
    return this.versions.find(v => v.id === id) || null;
  }
  
  getAllVersions(): Version[] {
    return [...this.versions];
  }
  
  rollback(versionId: string): Version | null {
    const targetVersion = this.versions.find(v => v.id === versionId);
    if (!targetVersion) return null;
    
    // Create a new version from the rollback
    return this.createVersion(
      targetVersion.fileName,
      targetVersion.columns,
      targetVersion.rows
    );
  }
  
  compareWithVersion(versionId: string): VersionDiff | null {
    const currentVersion = this.getCurrentVersion();
    const compareVersion = this.getVersionById(versionId);
    
    if (!currentVersion || !compareVersion) return null;
    
    const primaryKeyCol = currentVersion.columns.find(c => c.isPrimaryKey);
    const primaryKey = primaryKeyCol?.key || currentVersion.columns[0]?.key || 'id';
    
    return compareVersions(compareVersion.rows, currentVersion.rows, primaryKey);
  }
  
  // Load from localStorage (deprecated - not used)
  loadFromStorage(projectKey: string): void {
    // LocalStorage persistence removed
  }
  
  // Save to localStorage (deprecated - not used)
  saveToStorage(projectKey: string): void {
    // LocalStorage persistence removed
  }
}
