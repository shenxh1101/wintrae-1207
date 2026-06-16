import { Request, Response } from 'express';
import { productRepository } from '../repositories/productRepository';
import { Product } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

export const productController = {
  async getAll(req: Request, res: Response) {
    try {
      const { storeId } = req.query;
      const products = productRepository.getAll(storeId as string);
      res.json({
        code: 0,
        data: products,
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
      const product = productRepository.getById(id);
      if (!product) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '商品不存在',
        });
      }
      res.json({
        code: 0,
        data: product,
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
      if (!data.storeId || !data.url) {
        return res.status(400).json({
          code: 400,
          data: null,
          message: '店铺ID和商品链接不能为空',
        });
      }

      const product: Omit<Product, 'createdAt'> = {
        id: uuidv4(),
        storeId: data.storeId,
        url: data.url,
        title: data.title || '',
        price: data.price || 0,
        stock: data.stock || 0,
        imageCount: data.imageCount || 0,
        activityStartTime: data.activityStartTime,
        activityEndTime: data.activityEndTime,
        detailModules: data.detailModules || [],
      };

      const result = productRepository.create(product);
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

  async import(req: Request, res: Response) {
    try {
      const { products, storeId } = req.body;
      if (!Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          code: 400,
          data: null,
          message: '导入的商品数据不能为空',
        });
      }

      const productData: Omit<Product, 'createdAt'>[] = products.map((p: any) => ({
        id: uuidv4(),
        storeId: storeId || p.storeId,
        url: p.url,
        title: p.title || '',
        price: p.price || 0,
        stock: p.stock || 0,
        imageCount: p.imageCount || 0,
        activityStartTime: p.activityStartTime,
        activityEndTime: p.activityEndTime,
        detailModules: p.detailModules || [],
      }));

      const result = productRepository.bulkCreate(productData);
      res.json({
        code: 0,
        data: {
          count: result.length,
          products: result,
        },
        message: `成功导入 ${result.length} 条商品`,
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

      const result = productRepository.update(id, data);
      if (!result) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '商品不存在',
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
      const success = productRepository.delete(id);
      if (!success) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '商品不存在',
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
