import React, { useState } from 'react';
import { InputField } from '../../types/inputFields';
import DynamicInput from '../DynamicInput/DynamicInput';
import './InputCollectionModal.css';

interface InputCollectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (inputs: Record<string, any>) => void;
    fields: InputField[];
    title: string;
    isSubmitting?: boolean;
}

const InputCollectionModal: React.FC<InputCollectionModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    fields,
    title,
    isSubmitting = false,
}) => {
    const [values, setValues] = useState<Record<string, any>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});

    if (!isOpen) return null;

    const handleChange = (fieldName: string, value: any) => {
        setValues((prev) => ({ ...prev, [fieldName]: value }));
        // Clear error when user starts typing
        if (errors[fieldName]) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[fieldName];
                return newErrors;
            });
        }
    };

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        for (const field of fields) {
            const value = values[field.name];

            // Check required fields
            if (field.required && (!value || value === '')) {
                newErrors[field.name] = `${field.label} is required`;
                continue;
            }

            // Skip validation if field is empty and not required
            if (!value) continue;

            // Type-specific validation
            if (field.type === 'number') {
                const num = Number(value);
                if (field.validation?.min !== undefined && num < field.validation.min) {
                    newErrors[field.name] = `Must be at least ${field.validation.min}`;
                }
                if (field.validation?.max !== undefined && num > field.validation.max) {
                    newErrors[field.name] = `Must be at most ${field.validation.max}`;
                }
            }

            // Pattern validation
            if (field.validation?.pattern && typeof value === 'string') {
                const regex = new RegExp(field.validation.pattern);
                if (!regex.test(value)) {
                    newErrors[field.name] = `Invalid format for ${field.label}`;
                }
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (validate()) {
            onSubmit(values);
        }
    };

    return (
        <div className="input-modal-overlay" onClick={onClose}>
            <div className="input-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="input-modal-header">
                    <h2>{title}</h2>
                    <button className="close-button" onClick={onClose} type="button">
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-modal-body">
                        {fields.map((field) => (
                            <DynamicInput
                                key={field.name}
                                field={field}
                                value={values[field.name]}
                                onChange={(value) => handleChange(field.name, value)}
                                error={errors[field.name]}
                            />
                        ))}
                    </div>

                    <div className="input-modal-footer">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InputCollectionModal;
