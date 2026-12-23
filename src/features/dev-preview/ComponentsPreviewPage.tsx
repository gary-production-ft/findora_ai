import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Info, Sparkles, TriangleAlert } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { HealthResponseSchema } from '@/lib/schemas/system';
import { useToast } from '@/app/providers/toast-context';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Input,
  SelectField,
  Skeleton,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import {
  DataStateBoundary,
  EmptyState,
  ErrorState,
  OfflineState,
  PermissionDeniedState,
} from '@/components/feedback';

export function ComponentsPreviewPage() {
  const { t, i18n } = useTranslation();
  const { notify } = useToast();
  const [campus, setCampus] = React.useState('north');
  const [stepIndex, setStepIndex] = React.useState(1);
  const [sampleText, setSampleText] = React.useState('');

  const healthQuery = useQuery({
    queryKey: ['system', 'health'],
    queryFn: ({ signal }) =>
      apiRequest('/api/health', {
        schema: HealthResponseSchema,
        signal,
      }),
  });

  return (
    <main id="main-content" className="min-h-screen bg-bg bg-grid-pattern px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col gap-4 rounded-[18px] border border-border bg-surface/90 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-label-mono text-xs text-primary">{t('devPreview.eyebrow')}</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              {t('devPreview.title')}
            </h1>
            <p className="mt-1 text-sm text-text-secondary">{t('devPreview.subtitle')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={i18n.language === 'en' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => void i18n.changeLanguage('en')}
            >
              EN
            </Button>
            <Button
              variant={i18n.language === 'hi' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => void i18n.changeLanguage('hi')}
            >
              हिन्दी
            </Button>
          </div>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>{t('devPreview.apiStatus')}</CardTitle>
            <CardDescription>GET /api/health (Zod + TanStack Query + MSW)</CardDescription>
          </CardHeader>
          <CardContent>
            <DataStateBoundary
              isLoading={healthQuery.isLoading}
              error={healthQuery.error}
              onRetry={() => void healthQuery.refetch()}
            >
              {healthQuery.data ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                    {healthQuery.data.status.toUpperCase()}
                  </Badge>
                  <Badge variant="info" icon={<Info className="h-3.5 w-3.5" />}>
                    {healthQuery.data.environment}
                  </Badge>
                  <span className="font-mono text-xs text-text-muted">
                    {healthQuery.data.service} · {healthQuery.data.timestamp}
                  </span>
                </div>
              ) : null}
            </DataStateBoundary>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Buttons & Badges</CardTitle>
              <CardDescription>
                Dark ink (#101421) on pink buttons (#FF488B) for WCAG AA normal text contrast.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button loading>Submitting</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="primary" icon={<Sparkles className="h-3 w-3" />}>
                  AI Ranked Match
                </Badge>
                <Badge variant="success" icon={<CheckCircle2 className="h-3 w-3" />}>
                  Verified
                </Badge>
                <Badge variant="warning" icon={<TriangleAlert className="h-3 w-3" />}>
                  Pending Claim
                </Badge>
                <Badge variant="danger">Withdrawn</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inputs & Select</CardTitle>
              <CardDescription>
                Labelled controls with validation and 44px touch targets.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Item title"
                placeholder="e.g. Matte black laptop sleeve"
                value={sampleText}
                onChange={(e) => {
                  setSampleText(e.target.value);
                }}
                hint="Avoid including ID card numbers in public descriptions."
                required
              />
              <Input
                label="Error state sample"
                defaultValue="99/99/2099"
                error="Future dates are not allowed for lost or found reports."
              />
              <SelectField
                label="Campus zone"
                value={campus}
                onValueChange={setCampus}
                options={[
                  { value: 'north', label: 'North Engineering Quad' },
                  { value: 'central', label: 'Central Library Complex' },
                  { value: 'south', label: 'South Innovation Hub' },
                ]}
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Stepper</CardTitle>
            <CardDescription>Pluggable multi-step indicator for lost/found wizard.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Stepper
              currentStepIndex={stepIndex}
              onStepSelect={setStepIndex}
              steps={[
                { id: 'info', label: 'Item & Photos', description: 'Basic metadata' },
                { id: 'location', label: 'Location', description: 'Campus & room' },
                { id: 'time', label: 'Date & Time', description: 'When observed' },
                { id: 'review', label: 'Review', description: 'Confirm & submit' },
              ]}
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={stepIndex === 0}
                onClick={() => {
                  setStepIndex((i) => Math.max(0, i - 1));
                }}
              >
                {t('common.back')}
              </Button>
              <Button
                size="sm"
                disabled={stepIndex === 3}
                onClick={() => {
                  setStepIndex((i) => Math.min(3, i + 1));
                }}
              >
                {t('common.next')}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tabs, Table & Overlays</CardTitle>
            <CardDescription>
              Keyboard-navigable tabs, responsive table, dialog, drawer, and toast.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  notify({
                    title: t('devPreview.toastTitle'),
                    description: t('devPreview.toastDescription'),
                    variant: 'success',
                  });
                }}
              >
                {t('devPreview.toastTrigger')}
              </Button>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">{t('devPreview.dialogTrigger')}</Button>
                </DialogTrigger>
                <DialogContent closeLabel={t('common.close')}>
                  <DialogHeader>
                    <DialogTitle>{t('devPreview.dialogTitle')}</DialogTitle>
                    <DialogDescription>{t('devPreview.dialogDescription')}</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="primary">{t('common.confirm')}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Drawer>
                <DrawerTrigger asChild>
                  <Button variant="outline">{t('devPreview.drawerTrigger')}</Button>
                </DrawerTrigger>
                <DrawerContent side="left" closeLabel={t('common.close')}>
                  <DrawerHeader>
                    <DrawerTitle>{t('devPreview.drawerTitle')}</DrawerTitle>
                    <DrawerDescription>{t('devPreview.drawerDescription')}</DrawerDescription>
                  </DrawerHeader>
                  <p className="text-sm text-text-secondary">
                    Responsive mobile drawer navigation preview.
                  </p>
                </DrawerContent>
              </Drawer>
            </div>

            <Tabs defaultValue="table">
              <TabsList>
                <TabsTrigger value="table">Table</TabsTrigger>
                <TabsTrigger value="states">5 Data States</TabsTrigger>
              </TabsList>
              <TabsContent value="table">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Zone</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-mono text-xs">FND-104</TableCell>
                      <TableCell className="font-medium text-text-primary">
                        Graphing Calculator (Demo)
                      </TableCell>
                      <TableCell>Library Floor 2</TableCell>
                      <TableCell>
                        <Badge variant="info">Open</Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TabsContent>
              <TabsContent value="states" className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-[16px] border border-border p-4">
                  <p className="font-label-mono text-xs text-text-muted">Loading Skeleton</p>
                  <Skeleton className="h-8 w-2/3" />
                  <Skeleton className="h-14 w-full" />
                </div>
                <EmptyState />
                <ErrorState onRetry={() => undefined} />
                <OfflineState onRetry={() => undefined} />
                <PermissionDeniedState className="md:col-span-2" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
