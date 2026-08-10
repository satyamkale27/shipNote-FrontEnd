'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { apiClient, type Changelog, type Project } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Calendar, GitBranch, AlertCircle, ArrowLeft, Settings } from 'lucide-react';
import Link from 'next/link';

interface ProjectChangelogsPageProps {
  params: {
    id: string;
  };
}

export default function ProjectChangelogsPage({ params }: ProjectChangelogsPageProps) {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [changelogs, setChangelogs] = useState<Changelog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Simple markdown stripper for preview text
  const stripMarkdown = (text: string): string => {
    return text
      .replace(/#{1,6}\s+/g, '') // Remove headers
      .replace(/\*\*(.+?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.+?)\*/g, '$1') // Remove italic
      .replace(/`(.+?)`/g, '$1') // Remove inline code
      .replace(/\[(.+?)\]\(.+?\)/g, '$1') // Remove links, keep text
      .replace(/!\[(.+?)\]\(.+?\)/g, '$1') // Remove images, keep alt text
      .replace(/>\s+/g, '') // Remove blockquotes
      .replace(/[-*+]\s+/g, '• ') // Replace list markers with bullets
      .replace(/\n+/g, ' ') // Replace newlines with spaces
      .trim();
  };

  useEffect(() => {
    loadProjectAndChangelogs();
  }, [params.id]);

  const loadProjectAndChangelogs = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch project details and changelogs in parallel
      const [projectData, changelogsData] = await Promise.all([
        apiClient.getProject(params.id),
        apiClient.getProjectChangelogs(params.id)
      ]);

      setProject(projectData);
      setChangelogs(changelogsData);
    } catch (err: any) {
      console.error('Error loading project changelogs:', err);
      setError(err.message || 'Failed to load project changelogs');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <ProtectedRoute>
      <div className="flex flex-col lg:flex-row min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <DashboardSidebar />
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto pt-16 lg:pt-8">
            {/* Header */}
            <div className="mb-6 sm:mb-8">
              <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
                <Button
                  onClick={() => router.push('/dashboard/projects')}
                  variant="ghost"
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 text-sm sm:text-base"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Back to Projects</span>
                  <span className="sm:hidden">Back</span>
                </Button>
              </div>

              {loading ? (
                <div className="animate-pulse">
                  <div className="h-6 sm:h-8 w-48 sm:w-64 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 w-64 sm:w-96 bg-gray-200 rounded"></div>
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4 flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm sm:text-base text-red-800 font-semibold">Error Loading Project</h3>
                    <p className="text-xs sm:text-sm text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              ) : project ? (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">{project.name}</h1>
                    <p className="text-sm sm:text-base text-muted-foreground">
                      {changelogs.length} {changelogs.length === 1 ? 'changelog' : 'changelogs'}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                    <Link href={`/dashboard/projects/${params.id}`} className="w-full sm:w-auto">
                      <Button variant="outline" className="flex items-center justify-center gap-2 w-full sm:w-auto">
                        <Settings className="w-4 h-4" />
                        Settings
                      </Button>
                    </Link>
                    <Link href={`/dashboard/changelogs/new?projectId=${params.id}`} className="w-full sm:w-auto">
                      <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 flex items-center justify-center gap-2 w-full sm:w-auto">
                        <Plus className="w-4 h-4" />
                        New Changelog
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading changelogs...</p>
                </div>
              </div>
            )}

            {/* Error State (detailed) */}
            {!loading && error && (
              <Card className="p-12 bg-red-50 border border-red-200 text-center">
                <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Changelogs</h3>
                <p className="text-red-700 mb-4">{error}</p>
                <Button onClick={loadProjectAndChangelogs} variant="outline" className="border-red-600 text-red-600 hover:bg-red-50">
                  Try Again
                </Button>
              </Card>
            )}

            {/* Empty State */}
            {!loading && !error && changelogs.length === 0 && (
              <Card className="p-12 bg-gray-50 border border-gray-200 text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Changelogs Yet</h3>
                <p className="text-gray-600 mb-6">
                  Get started by creating your first changelog for this project.
                </p>
                <Link href={`/dashboard/changelogs/new?projectId=${params.id}`}>
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Changelog
                  </Button>
                </Link>
              </Card>
            )}

            {/* Changelogs List */}
            {!loading && !error && changelogs.length > 0 && (
              <div className="space-y-3 sm:space-y-4">
                {changelogs.map((changelog) => (
                  <Card
                    key={changelog._id}
                    className="p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white border border-gray-200"
                    onClick={() => router.push(`/dashboard/changelogs/${changelog._id}`)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                            {changelog.title || 'Untitled'}
                          </h3>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full whitespace-nowrap">
                            {changelog.version}
                          </span>
                          {changelog.published ? (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full whitespace-nowrap">
                              Published
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full whitespace-nowrap">
                              Draft
                            </span>
                          )}
                          {changelog.autoSynced && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full flex items-center gap-1 whitespace-nowrap">
                              <GitBranch className="w-3 h-3" />
                              Auto-Synced
                            </span>
                          )}
                        </div>

                        {/* Content Preview - Strip markdown for preview */}
                        {changelog.content && (
                          <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                            {stripMarkdown(changelog.content).substring(0, 150)}
                            {changelog.content.length > 150 && '...'}
                          </p>
                        )}

                        {/* Metadata */}
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(changelog.releaseDate)}
                          </div>
                          {changelog.createdAt && (
                            <div>Created {formatDate(changelog.createdAt)}</div>
                          )}
                        </div>
                      </div>

                      {/* Action */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 w-full sm:w-auto"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/dashboard/changelogs/${changelog._id}`);
                        }}
                      >
                        <span className="hidden sm:inline">View Details</span>
                        <span className="sm:hidden">View</span>
                        <span className="hidden sm:inline ml-1">→</span>
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

