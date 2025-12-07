import React, { useState, useEffect } from 'react';
import { InputField, InputFieldOption } from '../../types/inputFields';
import { fetchInputOptions } from '../../api/inputOptions';
import './DynamicInput.css';

interface DynamicInputProps {
    field: InputField;
    value: any;
    onChange: (value: any) => void;
    error?: string;
}

const DynamicInput: React.FC<DynamicInputProps> = ({ field, value, onChange, error }) => {
    const [options, setOptions] = useState<InputFieldOption[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (field.type === 'select' && field.options?.source && field.options.source !== 'custom') {
            loadOptions();
        } else if (field.type === 'select' && field.options?.customOptions) {
            setOptions(field.options.customOptions);
        }
    }, [field]);

    const loadOptions = async () => {
        if (!field.options?.source) return;

        try {
            setLoading(true);
            const data = await fetchInputOptions(field.options.source, field.options.filter);
            setOptions(data);
        } catch (err) {
            console.error('Failed to load options:', err);
        } finally {
            setLoading(false);
        }
    };

    const renderInput = () => {
        switch (field.type) {
            case 'text':
                return (
                    <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={field.placeholder}
                        required={field.required}
                        pattern={field.validation?.pattern}
                        className={error ? 'error' : ''}
                    />
                );

            case 'number':
                return (
                    <input
                        type="number"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : '')}
                        placeholder={field.placeholder}
                        required={field.required}
                        min={field.validation?.min}
                        max={field.validation?.max}
                        className={error ? 'error' : ''}
                    />
                );

            case 'date':
                return (
                    <input
                        type="date"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        required={field.required}
                        className={error ? 'error' : ''}
                    />
                );

            case 'textarea':
                return (
                    <textarea
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={field.placeholder}
                        required={field.required}
                        rows={4}
                        className={error ? 'error' : ''}
                    />
                );

            case 'select':
                return (
                    <select
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        required={field.required}
                        disabled={loading}
                        className={error ? 'error' : ''}
                    >
                        <option value="">
                            {loading ? 'Loading...' : `Select ${field.label}`}
                        </option>
                        {options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                );

            default:
                return null;
        }
    };

    return (
        <div className="dynamic-input-field">
            <label>
                {field.label}
                {field.required && <span className="required">*</span>}
            </label>
            {renderInput()}
            {field.helpText && <span className="help-text">{field.helpText}</span>}
            {error && <span className="error-text">{error}</span>}
        </div>
    );
};

export default DynamicInput;
