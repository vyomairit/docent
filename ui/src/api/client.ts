import axios from "axios";

export const client = axios.create({ baseURL: "/api", timeout: 30_000 });

export function isNotFound(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail: unknown = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (!error.response || error.response.status >= 500) {
      return "The Docent server isn't responding. Check that the API is running, then try again.";
    }
    return `The server rejected the request (${error.response.status}).`;
  }
  return error instanceof Error ? error.message : "Something unexpected went wrong.";
}
