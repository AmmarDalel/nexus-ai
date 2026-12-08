/* -------------------------------------------------------------------------- */
/*                           API response envelopes                           */
/* -------------------------------------------------------------------------- */

/** Every success response (SuccessResponseInterceptor). */
export interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

/** Every error response (HttpExceptionFilter). */
export interface ApiErrorResponseBody {
  success: false;
  error: {
    status: number;
    code: number;
    message: string;
    /** Validation messages (code 1003). */
    errors?: string[];
    timestamp: string;
    path: string;
    stack?: string;
  };
}

export interface PageInfo {
  currentPage: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Paginated<T> {
  pageInfo: PageInfo;
  nodes: T[];
}
