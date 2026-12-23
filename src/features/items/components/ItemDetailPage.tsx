import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Calendar, MapPin, ShieldCheck } from 'lucide-react';
import {
  Badge,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { fetchItemById } from '../api/items-api';

export function ItemDetailPage() {
  const { t } = useTranslation();
  const { itemId = '' } = useParams();

  const itemQuery = useQuery({
    queryKey: ['items', 'detail', itemId],
    queryFn: ({ signal }) => fetchItemById(itemId, signal),
    enabled: itemId.length > 0,
  });

  const item = itemQuery.data?.item;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/student/items" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('items.backToItems')}
      </Link>

      <DataStateBoundary
        isLoading={itemQuery.isLoading}
        error={itemQuery.error}
        isEmpty={!item}
        onRetry={() => void itemQuery.refetch()}
      >
        {item ? (
          <Card className="overflow-hidden">
            {item.photoUrls[0] ? (
              <img
                src={item.photoUrls[0]}
                alt={item.title}
                className="h-64 w-full border-b border-border object-cover sm:h-80"
              />
            ) : null}
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={item.type === 'lost' ? 'primary' : 'success'}>
                  {item.type.toUpperCase()}
                </Badge>
                <Badge variant="info">{item.status}</Badge>
                {item.isDemo ? <Badge variant="default">{t('common.demoBadge')}</Badge> : null}
                <span className="font-mono text-xs text-text-muted">{item.referenceCode}</span>
              </div>
              <CardTitle className="mt-2 text-2xl">{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 rounded-[12px] border border-border bg-surface-muted/70 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-medium text-text-primary">{item.campusName}</p>
                    <p className="text-xs text-text-secondary">
                      {item.buildingName}
                      {item.canViewPreciseLocation && item.floorName ? ` · ${item.floorName}` : ''}
                      {item.canViewPreciseLocation && item.roomName ? ` · ${item.roomName}` : ''}
                    </p>
                    {item.canViewPreciseLocation && item.outdoorPin ? (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <Badge variant="info">
                          {t('location.coordinatesDisplay', {
                            lat: item.outdoorPin.lat.toFixed(5),
                            lng: item.outdoorPin.lng.toFixed(5),
                          })}
                        </Badge>
                        {item.outdoorPin.accuracyMeters !== undefined ? (
                          <Badge variant="default">
                            {t('location.accuracyLabel', {
                              meters: item.outdoorPin.accuracyMeters,
                            })}
                          </Badge>
                        ) : null}
                      </div>
                    ) : (
                      <p className="text-[11px] text-text-muted">
                        {t('location.preciseRestrictedNote')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-text-primary">{t('items.observedAt')}</p>
                    <p className="text-xs text-text-secondary">
                      {new Date(item.observedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {item.canViewPreciseLocation && item.locationPhotoUrl ? (
                <div className="space-y-2 rounded-[12px] border border-border bg-surface-muted/50 p-3">
                  <p className="font-label-mono text-[11px] text-text-muted">
                    Found-location context photo
                  </p>
                  <img
                    src={item.locationPhotoUrl}
                    alt={`${item.title} location`}
                    className="h-44 w-full rounded-[10px] object-cover sm:w-72"
                  />
                </div>
              ) : null}

              <div className="flex items-start gap-2.5 rounded-[12px] border border-success/30 bg-success-surface/40 px-4 py-3 text-xs text-text-secondary">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>{t('items.privacyBanner')}</span>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </DataStateBoundary>
    </div>
  );
}
