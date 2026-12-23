import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Calendar, MapPin, ShieldCheck } from 'lucide-react';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  SelectField,
} from '@/components/ui';
import { DataStateBoundary } from '@/components/feedback';
import { fetchItems, fetchTaxonomyLocations } from '../api/items-api';

export function ItemsListPage() {
  const { t } = useTranslation();
  const [queryText, setQueryText] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('all');
  const [categoryFilter, setCategoryFilter] = React.useState('all');
  const [campusFilter, setCampusFilter] = React.useState('all');

  const taxonomyQuery = useQuery({
    queryKey: ['taxonomy', 'locations'],
    queryFn: ({ signal }) => fetchTaxonomyLocations(signal),
  });

  const itemsQuery = useQuery({
    queryKey: [
      'items',
      'list',
      { type: typeFilter, category: categoryFilter, campusId: campusFilter, q: queryText },
    ],
    queryFn: ({ signal }) =>
      fetchItems(
        {
          type: typeFilter,
          category: categoryFilter,
          campusId: campusFilter,
          q: queryText,
        },
        signal,
      ),
  });

  const items = itemsQuery.data?.items ?? [];

  const clearFilters = () => {
    setQueryText('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setCampusFilter('all');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {t('items.listTitle')}
          </h1>
          <Badge variant="default">{t('common.demoBadge')}</Badge>
        </div>
        <p className="text-sm text-text-secondary">{t('items.listSubtitle')}</p>
      </div>

      <div className="flex items-start gap-2.5 rounded-[12px] border border-success/30 bg-success-surface/40 px-4 py-3 text-xs text-text-secondary">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
        <span>{t('items.privacyBanner')}</span>
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Search"
            placeholder={t('items.searchPlaceholder')}
            value={queryText}
            onChange={(e) => {
              setQueryText(e.target.value);
            }}
          />
          <SelectField
            label={t('items.filterType')}
            value={typeFilter}
            onValueChange={setTypeFilter}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'lost', label: 'Lost' },
              { value: 'found', label: 'Found' },
            ]}
          />
          <SelectField
            label={t('items.filterCategory')}
            value={categoryFilter}
            onValueChange={setCategoryFilter}
            options={[
              { value: 'all', label: t('common.all') },
              ...(taxonomyQuery.data?.categories.map((c) => ({
                value: c.id,
                label: t(c.labelKey),
              })) ?? []),
            ]}
          />
          <SelectField
            label={t('items.filterCampus')}
            value={campusFilter}
            onValueChange={setCampusFilter}
            options={[
              { value: 'all', label: t('common.all') },
              ...(taxonomyQuery.data?.campuses.map((c) => ({
                value: c.id,
                label: c.name,
              })) ?? []),
            ]}
          />
        </CardContent>
      </Card>

      <DataStateBoundary
        isLoading={itemsQuery.isLoading}
        error={itemsQuery.error}
        isEmpty={items.length === 0}
        onRetry={() => void itemsQuery.refetch()}
        emptyProps={{
          action: (
            <Button variant="secondary" onClick={clearFilters}>
              {t('common.clearFilters')}
            </Button>
          ),
        }}
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between overflow-hidden">
              {item.photoUrls[0] ? (
                <img
                  src={item.photoUrls[0]}
                  alt={item.title}
                  className="h-44 w-full border-b border-border object-cover"
                  loading="lazy"
                />
              ) : null}
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={item.type === 'lost' ? 'primary' : 'success'}>
                    {item.type.toUpperCase()}
                  </Badge>
                  <span className="font-mono text-xs text-text-muted">{item.referenceCode}</span>
                </div>
                <CardTitle className="mt-2 line-clamp-1">{item.title}</CardTitle>
                <CardDescription className="line-clamp-2">{item.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-1.5 text-xs text-text-secondary">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="truncate">
                    {item.campusName} · {item.buildingName}
                  </span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                  <span>{new Date(item.observedAt).toLocaleString()}</span>
                </p>
              </CardContent>
              <CardFooter className="justify-between">
                <Badge variant="default">{t(`categories.${item.category}`)}</Badge>
                <Link
                  to={`/student/items/${item.id}`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  {t('items.viewDetails')}
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </DataStateBoundary>
    </div>
  );
}
