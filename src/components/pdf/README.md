# PDF Upload and Viewing Components

This directory contains components for PDF file upload and viewing functionality in the FretStop application.

## Components

### PdfViewer
A React component that renders PDF files using the `react-pdf` library.

**Features:**
- Page navigation (previous/next)
- Zoom controls (50% to 300%)
- Full-screen viewing (opens in new window)
- Loading states and error handling
- Responsive design

**Props:**
- `url: string` - URL of the PDF file to display
- `initialPage?: number` - Starting page number (default: 1)
- `height?: number` - Component height in pixels (default: 400)
- `width?: string` - Component width (default: '100%')
- `className?: string` - Additional CSS classes

### PdfConfig  
A configuration component for uploading and managing PDF files in widgets.

**Features:**
- Drag and drop file upload
- File browser integration
- File validation (PDF format, max 10MB)
- Starting page configuration
- File preview with remove option
- Error handling and validation messages

**Props:**
- `config: object` - Current configuration object
  - `url?: string` - PDF file URL
  - `page?: number` - Starting page number
  - `file?: File | ArrayBuffer` - File data for upload
  - `fileName?: string` - Original filename
- `onChange: (config: any) => void` - Callback when configuration changes

## Integration

### Widget Creation Flow

1. **User selects PDF from AddWidgetDropdown**
   - PDF option is available in the widget content options
   - Uses `PictureAsPdf` icon from Material-UI

2. **ResourceSlideOut opens for configuration**
   - Basic Info tab: Widget name, description, tags
   - Configuration tab: PdfConfig component for file upload

3. **File Upload Process**
   - User drags PDF file or clicks to browse
   - File is validated (PDF format, max 10MB)
   - File is converted to ArrayBuffer for backend processing
   - Temporary blob URL created for preview

4. **Backend Processing**
   - PDF files are automatically uploaded to S3
   - Resource config is updated with presigned URL
   - File data is stored securely in AWS

5. **Widget Rendering**
   - ContentRenderer detects PDF content type
   - PdfViewer component renders the PDF
   - Full navigation and zoom controls available

### Backend Integration

The PDF upload follows the established S3 pattern:

```typescript
// PDF files are automatically handled by createUserResource
const S3_RESOURCE_TYPES = [
  ResourceType.AUDIO,
  ResourceType.VIDEO, 
  ResourceType.IMAGE,
  ResourceType.PDF  // ← PDF support
]
```

When a PDF widget is saved with file data:
1. File is uploaded to S3 with key `private/{resourceId}/file`
2. Presigned URL is generated for secure access
3. Resource config is updated to `{url: presigned_url, page: startPage}`

### Layout Support

PDF widgets work in all layout types:
- **Stack Layout**: PDF appears inline with other content
- **Tab Layout**: PDF opens in dedicated tab with increased height (500px)
- **Lesson Layout**: PDF can be added to routine-level or section-level

## Dependencies

- `react-pdf`: PDF rendering library
- `pdfjs-dist`: PDF.js worker for file processing
- Material-UI icons and components
- File API for drag/drop and upload

## File Size and Format Limits

- **Format**: PDF files only (`application/pdf`)
- **Size**: Maximum 10MB per file
- **Pages**: No limit on number of pages
- **Storage**: Files stored securely in AWS S3

## Security

- Files are uploaded to private S3 bucket
- Access controlled via presigned URLs
- User ownership verified before file access
- File validation prevents malicious uploads

## Usage Example

```tsx
// In a widget configuration
<PdfConfig
  config={{
    url: 'blob:...',
    page: 1,
    fileName: 'lesson-material.pdf'
  }}
  onChange={(newConfig) => {
    // Handle configuration changes
    updateWidgetConfig(newConfig)
  }}
/>

// In widget rendering
<PdfViewer
  url="https://s3-presigned-url.../file"
  initialPage={1}
  height={400}
  width="100%"
/>
```

## Error Handling

The components include comprehensive error handling:
- File validation errors (wrong format, too large)
- PDF loading errors (corrupt file, network issues)
- S3 upload errors (network, permissions)
- User-friendly error messages and recovery options 