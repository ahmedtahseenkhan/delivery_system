import { api } from './client';
import { InputFieldOption } from '../types/inputFields';

export const fetchInputOptions = async (
    source: string,
    filters?: Record<string, any>
): Promise<InputFieldOption[]> => {
    const { data } = await api.get<InputFieldOption[]>(`/input-options/${source}`, {
        params: filters,
    });
    return data;
};
