import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';

import { PublicRunDisplay } from '~/components/PublicRunDisplay';
import { api } from '~/service';
import type { ApiResponse, PublicRun } from '~/types';
import { PageLayout } from '~/components/PageLayout';
import { LoadingSpinner } from '~/primitives';
import { formatDocumentTitle } from '~/utils';
import { useSetDocumentTitle } from '~/hooks/useSetDocumentTitle';
import { RunFallback, RunErrorMessage } from '~/components/RunFallback';

export const Route = createFileRoute('/run/preview/$id')({
  component: RunPreview,
  validateSearch: (search: Record<string, unknown>) => ({
    routeId: search.routeId as string | undefined,
    isFullscreen: search.isFullscreen === true ? true : undefined,
    hideRouteDropdown: search.hideRouteDropdown === true ? true : undefined,
  }),
  head: () => ({
    meta: [{ title: formatDocumentTitle('Run preview') }],
  }),
});

function RunPreview() {
  const { id } = Route.useParams();
  const { isFullscreen, routeId, hideRouteDropdown } = Route.useSearch();
  const { data, isLoading, error } = useQuery<ApiResponse<PublicRun>>({
    queryKey: ['run-preview', id],
    queryFn: () => api.get(`/runs/preview/${encodeURIComponent(id)}`),
  });
  useSetDocumentTitle(data?.data.name);
  const initialRouteId = routeId ?? data?.data.defaultRouteId;

  if (isLoading) {
    return (
      <RunFallback>
        <LoadingSpinner className="text-primary-500 size-10" />
      </RunFallback>
    );
  }

  if (
    data?.data.routes.find((route) => route.id === initialRouteId) === undefined
  ) {
    return (
      <RunErrorMessage message="The route you're looking for was not found." />
    );
  }

  if (error) {
    return (
      <RunErrorMessage message="Something went wrong, please try again later." />
    );
  }

  return (
    <PageLayout isFullscreenDisplay>
      <PublicRunDisplay
        initialRouteId={initialRouteId}
        run={data.data}
        isFullscreen={isFullscreen}
        hideRouteDropdown={hideRouteDropdown}
        isPreview
      />
    </PageLayout>
  );
}
