const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const config = {
  apiUrl: `${baseUrl}/api`, // Always append /api for the API client
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID || 'demo-project-id',
  backendUrl: baseUrl, // Base URL without /api for direct API calls
}
