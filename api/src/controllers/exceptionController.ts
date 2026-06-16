import { Request, Response } from 'express';
import { exceptionRepository } from '../repositories/exceptionRepository';
import * as XLSX from 'xlsx';

export const exceptionController = {
  async getAll(req: Request, res: Response) {
    try {
      const { status, severity, executionId, storeId } = req.query;
      const exceptions = exceptionRepository.getAll({
        status: status as any,
        severity: severity as string,
        executionId: executionId as string,
        storeId: storeId as string,
      });
      res.json({
        code: 0,
        data: exceptions,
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

  async getDashboardStats(req: Request, res: Response) {
    try {
      const stats = exceptionRepository.getDashboardStats();
      res.json({
        code: 0,
        data: stats,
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

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = req.body;

      const result = exceptionRepository.update(id, data);
      if (!result) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '异常记录不存在',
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

  async batchUpdate(req: Request, res: Response) {
    try {
      const { ids, status, remark } = req.body;
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          code: 400,
          data: null,
          message: '请选择要处理的异常记录',
        });
      }

      const count = exceptionRepository.batchUpdate(ids, { status, remark });
      res.json({
        code: 0,
        data: { updated: count },
        message: `成功处理 ${count} 条异常记录`,
      });
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },

  async export(req: Request, res: Response) {
    try {
      const { status, severity, executionId, storeId } = req.query;
      const exceptions = exceptionRepository.getAll({
        status: status as any,
        severity: severity as string,
        executionId: executionId as string,
        storeId: storeId as string,
      });

      const exportData = exceptions.map(e => ({
        'ID': e.id,
        '异常类型': e.exceptionType,
        '严重程度': e.severity === 'high' ? '高' : e.severity === 'medium' ? '中' : '低',
        '状态': e.status === 'pending' ? '待处理' : e.status === 'processing' ? '处理中' : '已解决',
        '商品名称': e.product?.title || '',
        '商品链接': e.product?.url || '',
        '店铺名称': e.store?.name || '',
        '平台': e.store?.platform || '',
        '规则名称': e.rule?.name || '',
        '规则分类': e.rule?.category || '',
        '异常详情': JSON.stringify(e.details),
        '备注': e.remark || '',
        '检测时间': e.createdAt,
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);
      XLSX.utils.book_append_sheet(wb, ws, '异常汇总');

      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const filename = `异常汇总_${new Date().toISOString().slice(0, 10)}.xlsx`;

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (error) {
      res.status(500).json({
        code: 500,
        data: null,
        message: (error as Error).message,
      });
    }
  },
};
