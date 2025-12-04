import axios from 'axios';
import { Rule, CreateRuleInput, EngineResult } from '../types';

const API_BASE = '/api/rules';

export const ruleApi = {
    /**
     * List all rules
     */
    async listRules(filters?: {
        fromStatus?: string;
        toStatus?: string;
        isActive?: boolean;
    }): Promise<Rule[]> {
        const params = new URLSearchParams();
        if (filters?.fromStatus) params.append('fromStatus', filters.fromStatus);
        if (filters?.toStatus) params.append('toStatus', filters.toStatus);
        if (filters?.isActive !== undefined) params.append('isActive', String(filters.isActive));

        const { data } = await axios.get(`${API_BASE}?${params.toString()}`);
        return data;
    },

    /**
     * Get a single rule
     */
    async getRule(id: string): Promise<Rule> {
        const { data } = await axios.get(`${API_BASE}/${id}`);
        return data;
    },

    /**
     * Create a new rule
     */
    async createRule(input: CreateRuleInput): Promise<Rule> {
        const { data } = await axios.post(API_BASE, input);
        return data;
    },

    /**
     * Update a rule
     */
    async updateRule(id: string, input: Partial<CreateRuleInput>): Promise<Rule> {
        const { data } = await axios.put(`${API_BASE}/${id}`, input);
        return data;
    },

    /**
     * Delete a rule
     */
    async deleteRule(id: string): Promise<void> {
        await axios.delete(`${API_BASE}/${id}`);
    },

    /**
     * Test a rule with sample data
     */
    async testRule(id: string, testData: {
        order: Record<string, any>;
        meta?: Record<string, any>;
        context?: Record<string, any>;
        input?: Record<string, any>;
    }): Promise<EngineResult[]> {
        const { data } = await axios.post(`${API_BASE}/${id}/test`, testData);
        return data;
    },

    /**
     * Evaluate all rules for a transition
     */
    async evaluateTransition(params: {
        fromStatus: string;
        toStatus: string;
        order: Record<string, any>;
        meta?: Record<string, any>;
        context?: Record<string, any>;
        input?: Record<string, any>;
    }): Promise<EngineResult[]> {
        const { data } = await axios.post(`${API_BASE}/evaluate/transition`, params);
        return data;
    },
};
