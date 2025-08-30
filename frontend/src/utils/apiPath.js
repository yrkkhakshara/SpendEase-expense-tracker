export const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api/v1";

export const API_URL = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    GET_USER_INFO: "/auth/getUser",
  },

  DASHBOARD: {
    GET_DATA: "/dashboard",
  },

  INCOME: {
    GET_ALL_INCOME: "/income/get",
    ADD_INCOME: "/income/add",
    DELETE_INCOME: (incomeId) => `/income/${incomeId}`, // ✅ function
    DOWNLOAD_INCOME: "/income/downloadexcel",
  },

  EXPENSE: {
    GET_ALL_EXPENSE: "/expense/get",
    ADD_EXPENSE: "/expense/add",
    DELETE_EXPENSE: (expenseId) => `/expense/${expenseId}`, // ✅ function
    DOWNLOAD_EXPENSE: "/expense/downloadexcel",
    PROCESS_OCR: '/expense/process-ocr',
  },

  IMAGE: {
    UPLOAD_IMAGE: "/auth/upload-image",
  },
};
