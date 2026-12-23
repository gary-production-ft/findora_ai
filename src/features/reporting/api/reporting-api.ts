import { apiRequest } from '@/lib/api-client';
import {
  MyReportsResponseSchema,
  ReportMutationResponseSchema,
  UploadResponseSchema,
  type ReportFormValues,
  type UpdateReportValues,
} from '../schemas/reporting';

export function fetchMyReports(signal?: AbortSignal) {
  return apiRequest('/api/reports/mine', {
    schema: MyReportsResponseSchema,
    signal,
  });
}

export function uploadItemPhoto(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  return apiRequest('/api/uploads', {
    method: 'POST',
    body: formData,
    schema: UploadResponseSchema,
  });
}

export function submitReport(values: ReportFormValues, idempotencyKey: string) {
  return apiRequest('/api/reports', {
    method: 'POST',
    body: values,
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
    schema: ReportMutationResponseSchema,
  });
}

export function updateReport(reportId: string, values: UpdateReportValues) {
  return apiRequest(`/api/reports/${encodeURIComponent(reportId)}`, {
    method: 'PATCH',
    body: values,
    schema: ReportMutationResponseSchema,
  });
}

export function withdrawReport(reportId: string) {
  return apiRequest(`/api/reports/${encodeURIComponent(reportId)}/withdraw`, {
    method: 'POST',
    schema: ReportMutationResponseSchema,
  });
}
