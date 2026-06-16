import { Request, Response } from 'express';
import { ruleRepository } from '../repositories/ruleRepository';
import { Rule } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

export const ruleController = {
  async getAll(req: Request, res: Response) {
    try {
      const rules = ruleRepository.getAll();
      res.json({
        code: 0,
        data: rules,
        message: 'success',
      });
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const rule = ruleRepository.getById(id);
      if (!rule) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '规则不存在',
        });
      }
      res.json({
        code: 0,
        data: rule,
        message: 'success',
      });
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const data = req.body;
      if (!data.name || !data.category) {
        return res.status(400).json({
          code: 400,
          data: null,
          message: '规则名称和分类不能为空',
        });
      }

      const rule: Omit<Rule, 'createdAt'> = {
        id: uuidv4(),
        name: data.name,
        category: data.category,
        description: data.description || '',
        enabled: data.enabled !== false,
        params: data.params || {},
        storeIds: data.storeIds || [],
      };

      const result = ruleRepository.create(rule);
      res.json({
        code: 0,
        data: result,
        message: '创建成功',
      });
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = req.body;

      const result = ruleRepository.update(id, data);
      if (!result) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '规则不存在',
        });
      }

      res.json({
        code: 0,
        data: result,
        message: '更新成功',
      });
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },

  async toggleEnabled(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = ruleRepository.toggleEnabled(id);
      if (!result) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '规则不存在',
        });
      }
      res.json({
        code: 0,
        data: result,
        message: '切换成功',
      });
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = ruleRepository.delete(id);
      if (!success) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '规则不存在',
        });
      }
      res.json({
        code: 0,
        data: null,
        message: '删除成功',
      });
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },
};
