import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Calendar, MapPin, Search, Sparkles, X } from 'lucide-react';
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
import { fetchTaxonomyLocations } from '@/features/items';
import { fetchSearchSuggestions, fetchSmartSearch } from '../api/search-api';
import { useDebouncedValue } from '../hooks/use-debounced-value';

export function SmartSearchPage() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const typeFilter = searchParams.get('type') ?? 'all';
  const categoryFilter = searchParams.get('category') ?? 'all';
  const campusFilter = searchParams.get('campusId') ?? 'all';
  const buildingFilter = searchParams.get('buildingId') ?? 'all';
  const dateFrom = searchParams.get('dateFrom') ?? '';
  const dateTo = searchParams.get('dateTo') ?? '';

  const [inputText, setInputText] = React.useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = React.useState(urlQuery);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setInputText(urlQuery);
  }

  const debouncedQuery = useDebouncedValue(inputText, 280);

  const updateUrlParam = React.useCallback(
    (key: string, value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value || value === 'all') {
            next.delete(key);
          } else {
            next.set(key, value);
          }
          if (key === 'campusId') {
            next.delete('buildingId');
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  React.useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed === inputText.trim() && trimmed !== urlQuery) {
      updateUrlParam('q', trimmed);
    }
  }, [debouncedQuery, inputText, updateUrlParam, urlQuery]);

  const taxonomyQuery = useQuery({
    queryKey: ['taxonomy', 'locations'],
    queryFn: ({ signal }) => fetchTaxonomyLocations(signal),
  });

  const suggestionsAbortRef = React.useRef<AbortController | null>(null);
  const searchAbortRef = React.useRef<AbortController | null>(null);

  const suggestionsQuery = useQuery({
    queryKey: ['search', 'suggestions', debouncedQuery],
    queryFn: ({ signal }) => {
      suggestionsAbortRef.current?.abort();
      const controller = new AbortController();
      suggestionsAbortRef.current = controller;
      signal.addEventListener('abort', () => {
        controller.abort();
      });
      return fetchSearchSuggestions(debouncedQuery, controller.signal);
    },
  });

  const searchQuery = useQuery({
    queryKey: [
      'search',
      'results',
      {
        q: urlQuery,
        type: typeFilter,
        category: categoryFilter,
        campusId: campusFilter,
        buildingId: buildingFilter,
        dateFrom,
        dateTo,
      },
    ],
    queryFn: ({ signal }) => {
      searchAbortRef.current?.abort();
      const controller = new AbortController();
      searchAbortRef.current = controller;
      signal.addEventListener('abort', () => {
        controller.abort();
      });
      return fetchSmartSearch(
        {
          q: urlQuery,
          type: typeFilter,
          category: categoryFilter,
          campusId: campusFilter,
          buildingId: buildingFilter,
          dateFrom,
          dateTo,
        },
        controller.signal,
      );
    },
  });

  const campuses = taxonomyQuery.data?.campuses ?? [];
  const selectedCampus = campuses.find((c) => c.id === campusFilter);
  const buildings = selectedCampus?.buildings ?? campuses.flatMap((c) => c.buildings);

  const items = searchQuery.data?.items ?? [];
  const suggestions = suggestionsQuery.data?.suggestions ?? [];

  const clearAll = () => {
    setInputText('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" icon={<Sparkles className="h-3 w-3" />}>
            {t('shell.smartSearch')}
          </Badge>
          <Badge variant="default">{t('common.demoBadge')}</Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          {t('search.title')}
        </h1>
        <p className="text-sm text-text-secondary">{t('search.subtitle')}</p>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label={t('search.queryLabel')}
                placeholder={t('search.queryPlaceholder')}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                }}
              />
            </div>
            <Button
              variant="outline"
              onClick={clearAll}
              disabled={searchParams.size === 0 && inputText.length === 0}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              {t('common.clearFilters')}
            </Button>
          </div>

          {suggestions.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label-mono text-[11px] text-text-muted">
                {t('search.suggestionsLabel')}
              </span>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setInputText(suggestion);
                    updateUrlParam('q', suggestion);
                  }}
                  className="cursor-pointer rounded-full border border-border-strong bg-surface-muted px-3 py-1 text-xs text-text-secondary hover:border-primary/60 hover:text-text-primary"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SelectField
              label={t('items.filterType')}
              value={typeFilter}
              onValueChange={(val) => {
                updateUrlParam('type', val);
              }}
              options={[
                { value: 'all', label: t('common.all') },
                { value: 'lost', label: t('items.typeLost') },
                { value: 'found', label: t('items.typeFound') },
              ]}
            />
            <SelectField
              label={t('items.filterCategory')}
              value={categoryFilter}
              onValueChange={(val) => {
                updateUrlParam('category', val);
              }}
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
              onValueChange={(val) => {
                updateUrlParam('campusId', val);
              }}
              options={[
                { value: 'all', label: t('common.all') },
                ...campuses.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            <SelectField
              label={t('reporting.buildingLabel')}
              value={buildingFilter}
              onValueChange={(val) => {
                updateUrlParam('buildingId', val);
              }}
              options={[
                { value: 'all', label: t('common.all') },
                ...buildings.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <Input
              label={t('search.dateFrom')}
              type="date"
              value={dateFrom}
              onChange={(e) => {
                updateUrlParam('dateFrom', e.target.value);
              }}
            />
            <Input
              label={t('search.dateTo')}
              type="date"
              value={dateTo}
              onChange={(e) => {
                updateUrlParam('dateTo', e.target.value);
              }}
            />
          </div>

          {searchQuery.data?.appliedInterpretation ? (
            <div className="flex items-center gap-2 text-xs text-text-secondary">
              <Search className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{searchQuery.data.appliedInterpretation}</span>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <DataStateBoundary
        isLoading={searchQuery.isLoading}
        error={searchQuery.error}
        isEmpty={items.length === 0}
        onRetry={() => void searchQuery.refetch()}
        emptyProps={{
          action: (
            <Button variant="secondary" onClick={clearAll}>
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
                <div className="flex items-center justify-between gap-2">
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
                  <span>
                    {new Intl.DateTimeFormat(i18n.language, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(item.observedAt))}
                  </span>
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
