import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const withUserHeaders = (serviceType: string = 'NORMAL') => ({
  headers: {
    'x-user-id': 'admin',
    'x-user-role': 'operations_manager',
    'x-branch-id': 'DXB-HQ',
    'x-service-type': serviceType,
    'x-user-tags': 'scanner,hub',
  },
});

