/**
 * Export utility functions for dashboard data
 */

/**
 * Convert data to CSV format
 */
export function exportToCSV(data: any[], filename: string): void {
  if (data.length === 0) {
    console.warn('No data to export');
    return;
  }
  
  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Flatten nested objects for CSV
  const flattenedData = data.map(item => {
    const flattened: any = {};
    
    for (const key of headers) {
      const value = item[key];
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        // Flatten nested objects
        for (const nestedKey of Object.keys(value)) {
          flattened[`${key}.${nestedKey}`] = value[nestedKey];
        }
      } else if (Array.isArray(value)) {
        // Convert arrays to comma-separated strings
        flattened[key] = value.join('; ');
      } else {
        flattened[key] = value;
      }
    }
    
    return flattened;
  });
  
  // Get all headers (including flattened ones)
  const allHeaders = Object.keys(flattenedData[0]);
  
  // Create CSV content
  const csvRows = [
    allHeaders.join(','), // Header row
    ...flattenedData.map(row =>
      allHeaders.map(header => {
        const value = row[header];
        // Escape values containing commas or quotes
        if (value == null) return '';
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      }).join(',')
    )
  ];
  
  const csvContent = csvRows.join('\n');
  
  // Add metadata
  const timestamp = new Date().toISOString();
  const metadata = `# Exported from ReVonics Dashboard\n# Timestamp: ${timestamp}\n# Records: ${data.length}\n\n`;
  const fullContent = metadata + csvContent;
  
  // Trigger download
  downloadFile(fullContent, `${filename}_${timestamp.split('T')[0]}.csv`, 'text/csv');
}

/**
 * Convert data to JSON format
 */
export function exportToJSON(data: any[], filename: string): void {
  if (data.length === 0) {
    console.warn('No data to export');
    return;
  }
  
  const timestamp = new Date().toISOString();
  
  // Create JSON with metadata
  const exportData = {
    metadata: {
      source: 'ReVonics Dashboard',
      timestamp,
      recordCount: data.length
    },
    data
  };
  
  const jsonContent = JSON.stringify(exportData, null, 2);
  
  // Trigger download
  downloadFile(jsonContent, `${filename}_${timestamp.split('T')[0]}.json`, 'application/json');
}

/**
 * Helper function to trigger file download
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  
  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export vehicles data
 */
export function exportVehicles(vehicles: any[], format: 'csv' | 'json'): void {
  if (format === 'csv') {
    exportToCSV(vehicles, 'revonics_vehicles');
  } else {
    exportToJSON(vehicles, 'revonics_vehicles');
  }
}

/**
 * Export predictions data
 */
export function exportPredictions(predictions: any[], format: 'csv' | 'json'): void {
  if (format === 'csv') {
    exportToCSV(predictions, 'revonics_predictions');
  } else {
    exportToJSON(predictions, 'revonics_predictions');
  }
}

/**
 * Export insights data
 */
export function exportInsights(insights: any[], format: 'csv' | 'json'): void {
  if (format === 'csv') {
    exportToCSV(insights, 'revonics_insights');
  } else {
    exportToJSON(insights, 'revonics_insights');
  }
}
