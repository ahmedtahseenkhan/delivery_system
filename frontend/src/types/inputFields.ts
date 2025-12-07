export interface InputFieldOption {
    value: string;
    label: string;
    metadata?: Record<string, any>;
}

export interface InputField {
    name: string;
    label: string;
    type: 'text' | 'number' | 'select' | 'date' | 'textarea';
    required: boolean;
    options?: {
        source: 'drivers' | 'branches' | 'statuses' | 'users' | 'custom';
        filter?: Record<string, any>;
        customOptions?: InputFieldOption[];
    };
    validation?: {
        min?: number;
        max?: number;
        pattern?: string;
    };
    placeholder?: string;
    helpText?: string;
}

export interface TransitionWithInputs {
    code: string;
    name: string;
    inputFields?: InputField[];
}
