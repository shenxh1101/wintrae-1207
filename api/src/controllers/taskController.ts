import { Request, Response } from 'express';
import { taskRepository } from '../repositories/taskRepository';
import { Task, TaskSchedule } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

function calculateNextRun(schedule: TaskSchedule): string {
  const now = new Date();
  const [hours, minutes] = schedule.time.split(':').map(Number);
  
  if (schedule.type === 'daily') {
    const next = new Date(now);
    next.setHours(hours, minutes, 0, 0);
    if (next <= now) {
      next.setDate(next.getDate() + 1);
    }
    return next.toISOString();
  } else {
    const days = schedule.days || [1];
    for (let i = 0; i < 14; i++) {
      const next = new Date(now);
      next.setDate(next.getDate() + i);
      next.setHours(hours, minutes, 0, 0);
      if (next > now && days.includes(next.getDay())) {
        return next.toISOString();
      }
    }
    const next = new Date(now);
    next.setDate(next.getDate() + 7);
    next.setHours(hours, minutes, 0, 0);
    return next.toISOString();
  }
}

export const taskController = {
  async getAll(req: Request, res: Response) {
    try {
      const tasks = taskRepository.getAll();
      res.json({
        code: 0,
        data: tasks,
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
      const task = taskRepository.getById(id);
      if (!task) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '任务不存在',
        });
      }
      res.json({
        code: 0,
        data: task,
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
      if (!data.name || !data.schedule) {
        return res.status(400).json({
          code: 400,
          data: null,
          message: '任务名称和执行计划不能为空',
        });
      }

      const nextRunAt = calculateNextRun(data.schedule);

      const task: Omit<Task, 'createdAt'> = {
        id: uuidv4(),
        name: data.name,
        storeIds: data.storeIds || [],
        ruleIds: data.ruleIds || [],
        schedule: data.schedule,
        enabled: data.enabled !== false,
        nextRunAt,
      };

      const result = taskRepository.create(task);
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

      let updateData: Partial<Omit<Task, 'id' | 'createdAt'>> = { ...data };
      if (data.schedule) {
        updateData.nextRunAt = calculateNextRun(data.schedule);
      }

      const result = taskRepository.update(id, updateData);
      if (!result) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '任务不存在',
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
      const result = taskRepository.toggleEnabled(id);
      if (!result) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '任务不存在',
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
      const success = taskRepository.delete(id);
      if (!success) {
        return res.status(404).json({
          code: 404,
          data: null,
          message: '任务不存在',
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
