import { Request, Response } from 'express';
import { executionRepository } from '../repositories/executionRepository';
import { taskRepository } from '../repositories/taskRepository';
import { productRepository } from '../repositories/productRepository';
import { ruleRepository } from '../repositories/ruleRepository';
import { RuleEngine } from '../engine/ruleEngine';
import { v4 as uuidv4 } from 'uuid';
import { Execution } from '../../../shared/types';

export const executionController = {
  async getAll(req: Request, res: Response) {
    try {
      const { taskId } = req.query;
      const executions = executionRepository.getAll(taskId as string);
      res.json({
        code: 0,
        data: executions,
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
      const execution = executionRepository.getById(id);
      if (!execution) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '执行记录不存在',
        });
      }

      const results = executionRepository.getResults(id);
      res.json({
        code: 0,
        data: {
          ...execution,
          results,
        },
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

  async getExceptions(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const execution = executionRepository.getById(id);
      if (!execution) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '执行记录不存在',
        });
      }

      const results = executionRepository.getResults(id);
      res.json({
        code: 0,
        data: results,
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

  async runTask(req: Request, res: Response) {
    try {
      const { taskId } = req.params;
      const task = taskRepository.getById(taskId);
      if (!task) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '任务不存在',
        });
      }

      const executionId = uuidv4();
      const now = new Date();

      const execution: Omit<Execution, 'taskName'> = {
        id: executionId,
        taskId,
        status: 'running',
        startTime: now.toISOString(),
        totalProducts: 0,
        exceptionCount: 0,
      };
      executionRepository.create(execution);

      setImmediate(async () => {
        try {
          const products = productRepository.getByStoreIds(task.storeIds);
          const rules = ruleRepository.getByIds(task.ruleIds);

          await new Promise(resolve => setTimeout(resolve, 2000));

          const exceptions = RuleEngine.executeInspection(products, rules, executionId);
          
          executionRepository.bulkAddResults(exceptions);
          
          executionRepository.update(executionId, {
            status: 'completed',
            endTime: new Date().toISOString(),
            totalProducts: products.length,
            exceptionCount: exceptions.length,
          });

          taskRepository.update(taskId, {
            lastRunAt: new Date().toISOString(),
          });
        } catch (error) {
          executionRepository.update(executionId, {
            status: 'failed',
            endTime: new Date().toISOString(),
          });
          console.error('Execution failed:', error);
        }
      });

      res.json({
        code: 0,
        data: { executionId },
        message: '巡检已开始执行',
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
