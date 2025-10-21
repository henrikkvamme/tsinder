/**
 * Custom HTTP client for API requests.
 * This allows you to configure base URL, headers, interceptors, etc.
 */

export type CustomClientConfig = {
  baseURL?: string;
  headers?: Record<string, string>;
};

const defaultConfig: CustomClientConfig = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:9999",
};

export async function customClient<T>(
  config: RequestInit & { url: string },
): Promise<T> {
  const { url, ...requestConfig } = config;

  const fullUrl = `${defaultConfig.baseURL}${url}`;

  const response = await fetch(fullUrl, {
    ...requestConfig,
    headers: {
      "Content-Type": "application/json",
      ...defaultConfig.headers,
      ...requestConfig.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}
