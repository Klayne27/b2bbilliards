export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// All API calls go through here. Paths are relative to /api, which is same-origin in dev and prod.
export async function http(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error?.code ?? 'UNKNOWN',
      data?.error?.message ?? 'Something went wrong. Please try again.',
    );
  }

  return data;
}

// Multipart upload with progress. fetch() cannot report upload progress, so this one
// call uses XMLHttpRequest. Errors have the same shape as http() above.
export function upload(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api${path}`);
    xhr.responseType = 'json';

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };

    xhr.onload = () => {
      const data = xhr.response;
      if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
      reject(
        new ApiError(
          xhr.status,
          data?.error?.code ?? 'UNKNOWN',
          data?.error?.message ?? 'Something went wrong. Please try again.',
        ),
      );
    };

    xhr.onerror = () => reject(new ApiError(0, 'NETWORK', 'Upload failed. Check your connection and try again.'));
    xhr.send(formData);
  });
}
