import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ChevronLeft, ChevronRight, Grid, List, AlertCircle, Home } from 'lucide-react';
import PropertyCard from '@/components/Properties/PropertyCard';
import PropertyFilters from '@/components/Properties/PropertyFilters';
import EnquiryModal from '@/components/Properties/EnquiryModal';
import NaturalLanguageSearch from '@/components/Properties/NaturalLanguageSearch';
import { api, ApiError } from '@/lib/api';
import { ProjectFilters } from '@/types/api';

const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [enquiryModal, setEnquiryModal] = useState<{
    isOpen: boolean;
    projectId?: number;
    projectName?: string;
    developerId?: number;
  }>({
    isOpen: false,
  });
  
  const [aiSearchResults, setAiSearchResults] = useState<{
    properties: any[];
    query: string;
    isLoading: boolean;
  } | null>(null);

  // Parse filters from URL
  const filters: ProjectFilters = {
    areaId: searchParams.get('areaId') ? parseInt(searchParams.get('areaId')!) : undefined,
    propertyType: searchParams.get('propertyType') || undefined,
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
    status: searchParams.get('status') || undefined,
    page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
    pageSize: 12,
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['projects', filters],
    queryFn: () => api.getProjectCards(filters),
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !aiSearchResults, // Disable regular query when AI search is active
  });

  const handleFiltersChange = (newFilters: ProjectFilters) => {
    const params = new URLSearchParams();
    
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== 'pageSize') {
        params.set(key, value.toString());
      }
    });

    // Reset to first page when filters change
    if (newFilters !== filters) {
      params.set('page', '1');
    }

    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams({ page: '1' }));
  };

  const handlePageChange = (page: number) => {
    handleFiltersChange({ ...filters, page });
  };

  const handleEnquireClick = (projectId: number) => {
    let project;
    if (aiSearchResults) {
      project = aiSearchResults.properties.find(p => p.projectId === projectId);
    } else {
      project = data?.items?.find(p => p.projectId === projectId);
    }
    setEnquiryModal({
      isOpen: true,
      projectId,
      projectName: project?.name || undefined,
      developerId: project?.developerCard?.developerId || project?.developerId,
    });
  };

  const handleAiSearchResults = (properties: any[], query: string, isLoading: boolean) => {
    setAiSearchResults({ properties, query, isLoading });
  };

  const clearAiSearch = () => {
    setAiSearchResults(null);
  };

  const renderPagination = () => {
    if (!data || data.totalPages <= 1) return null;

    const currentPage = filters.page || 1;
    const totalPages = data.totalPages;
    
    return (
      <div className="flex items-center justify-center gap-2 mt-8">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        
        <div className="flex items-center gap-1">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (currentPage <= 3) {
              pageNum = i + 1;
            } else if (currentPage > totalPages - 3) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = currentPage - 2 + i;
            }

            return (
              <Button
                key={pageNum}
                variant={pageNum === currentPage ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(pageNum)}
                className="w-8 h-8 p-0"
              >
                {pageNum}
              </Button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Search Section */}
      <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-6 sm:py-8">
        <div className="container mx-auto px-4">
          <NaturalLanguageSearch 
            onEnquireClick={handleEnquireClick} 
            onSearchResults={handleAiSearchResults}
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            {!aiSearchResults && (
              <PropertyFilters
                filters={filters}
                onFiltersChange={handleFiltersChange}
                onClearFilters={handleClearFilters}
              />
            )}
            {aiSearchResults && (
              <div className="space-y-4">
                <Button 
                  variant="outline" 
                  onClick={clearAiSearch}
                  className="w-full"
                >
                  Clear AI Search
                </Button>
                <div className="text-sm text-muted-foreground">
                  AI search results for: "{aiSearchResults.query}"
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <h2 className="text-lg sm:text-xl font-semibold">
                  {aiSearchResults ? (
                    aiSearchResults.isLoading ? 'AI Searching...' : 
                    `${aiSearchResults.properties.length} AI Search Results`
                  ) : (
                    isLoading ? 'Loading...' : `${data?.totalItems || 0} Properties Found`
                  )}
                </h2>
                {!aiSearchResults && data?.totalItems && (
                  <Badge variant="outline" className="hidden sm:inline-flex w-fit">
                    Page {filters.page || 1} of {data.totalPages}
                  </Badge>
                )}
              </div>
            </div>

            {/* Error State */}
            {error && (
              <Alert className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                  <span>
                    {error instanceof ApiError 
                      ? error.message 
                      : 'Failed to load properties. Please check your connection.'}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => refetch()}>
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {/* Loading State */}
            {(isLoading || aiSearchResults?.isLoading) && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {Array.from({ length: 9 }).map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <div className="p-4 space-y-3">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-full" />
                      <div className="flex space-x-2">
                        <Skeleton className="h-8 flex-1" />
                        <Skeleton className="h-8 flex-1" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* No Results */}
            {!isLoading && !aiSearchResults?.isLoading && !error && (
              (!aiSearchResults && (!data?.items || data.items.length === 0)) ||
              (aiSearchResults && !aiSearchResults.isLoading && aiSearchResults.properties.length === 0)
            ) && (
              <div className="text-center py-8 sm:py-12">
                <Home className="h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-base sm:text-lg font-semibold mb-2">No Properties Found</h3>
                <p className="text-sm sm:text-base text-muted-foreground mb-4 px-4">
                  {aiSearchResults ? 
                    'Try rephrasing your search with different keywords' :
                    'Try adjusting your filters or search criteria'
                  }
                </p>
                {!aiSearchResults && (
                  <Button variant="outline" onClick={handleClearFilters}>
                    Clear All Filters
                  </Button>
                )}
              </div>
            )}

            {/* Properties Grid */}
            {!isLoading && !aiSearchResults?.isLoading && !error && (
              <>
                {aiSearchResults && aiSearchResults.properties.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                    {aiSearchResults.properties.map((project) => (
                      <PropertyCard
                        key={project.projectId}
                        project={project}
                        onEnquireClick={handleEnquireClick}
                      />
                    ))}
                  </div>
                ) : (
                  data?.items && data.items.length > 0 && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                        {data.items.map((project) => (
                          <PropertyCard
                            key={project.projectId}
                            project={project}
                            onEnquireClick={handleEnquireClick}
                          />
                        ))}
                      </div>
                      {renderPagination()}
                    </>
                  )
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryModal.isOpen}
        onClose={() => setEnquiryModal({ isOpen: false })}
        projectId={enquiryModal.projectId}
        projectName={enquiryModal.projectName}
        developerId={enquiryModal.developerId}
      />
    </div>
  );
};

export default Properties;