import { Request, Response } from 'express';
import { storeRepository } from '../repositories/storeRepository';
import { Store } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

export const storeController = {
  async getAll(req: Request, res: Response) {
    try {
      const stores = storeRepository.getAll();
      res.json({
        code: 0,
        data: stores,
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
      const store = storeRepository.getById(id);
      if (!store) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '店铺不存在',
        });
      }
      res.json({
        code: 0,
        data: store,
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
      const { name, platform } = req.body;
      if (!name || !platform) {
        return res.status(400).json({
          code: 400,
          data: null,
          message: '店铺名称和平台不能为空',
        });
      }

      const store: Omit<Store, 'createdAt'> = {
        id: uuidv4(),
        name,
        platform,
      };

      const result = storeRepository.create(store);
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
      const { name, platform } = req.body;

      const result = storeRepository.update(id, { name, platform });
      if (!result) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '店铺不存在',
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

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const success = storeRepository.delete(id);
      if (!success) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '店铺不存在',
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
