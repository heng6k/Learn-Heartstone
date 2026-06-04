export interface UiError {
  code: string;
  message: string;
  severity: "info" | "warning" | "error";
  retryable: boolean;
}
