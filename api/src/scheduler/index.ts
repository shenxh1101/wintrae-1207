import cron from 'node-cron';
import { taskRepository } from '../repositories/taskRepository';
import { productRepository } from '../repositories/productRepository';
import { ruleRepository } from '../repositories/ruleRepository';
import { executionRepository } from '../repositories/executionRepository';
import { RuleEngine } from '../engine/ruleEngine';
import { v4 as uuidv4 } from 'uuid';
import { Task, Execution } from '../../../shared/types';

function getCronExpression(task: Task): string {
  const [hours, minutes] = task.schedule.time.split(':').map(Number);
  
  if (task.schedule.type === 'daily') {
    return `${minutes} ${hours} * * *`;
  } else {
    const days = task.schedule.days || [1];
    const dayStr = days.join(',');
    return `${minutes} ${hours} * * ${dayStr}`;
  }
}

async function executeTask(task: Task) {
  console.log(`Executing scheduled task: ${task.name}`);
  
  const executionId = uuidv4();
  const now = new Date();

  const execution: Omit<Execution, 'taskName'> = {
    id: executionId,
    taskId: task.id,
    status: 'running',
    startTime: now.toISOString(),
    totalProducts: 0,
    exceptionCount: 0,
  };
  executionRepository.create(execution);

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

    const nextRun = calculateNextRun(task);
    taskRepository.update(task.id, {
      lastRunAt: new Date().toISOString(),
      nextRunAt: nextRun,
    });

    console.log(`Task ${task.name} completed. Found ${exceptions.length} exceptions.`);
  } catch (error) {
    executionRepository.update(executionId, {
      status: 'failed',
      endTime: new Date().toISOString(),
    });
    console.error(`Task ${task.name} failed:`, error);
  }
}

function calculateNextRun(task: Task): string {
  const now = new Date();
  const [hours, minutes] = task.schedule.time.split(':').map(Number);
  
  if (task.schedule.type === 'daily') {
    const next = new Date(now);
    next.setDate(next.getDate() + 1);
    next.setHours(hours, minutes, 0, 0);
    return next.toISOString();
  } else {
    const days = task.schedule.days || [1];
    for (let i = 1; i <= 14; i++) {
      const next = new Date(now);
      next.setDate(next.getDate() + i);
      next.setHours(hours, minutes, 0, 0);
      if (days.includes(next.getDay())) {
        return next.toISOString();
      }
    }
    const next = new Date(now);
    next.setDate(next.getDate() + 7);
    next.setHours(hours, minutes, 0, 0);
    return next.toISOString();
  }
}

const scheduledTasks: Map<string, cron.ScheduledTask> = new Map();

export function initScheduler() {
  const tasks = taskRepository.getEnabledTasks();
  
  for (const task of tasks) {
    scheduleTask(task);
  }

  console.log(`Scheduler initialized with ${tasks.length} tasks`);
}

export function scheduleTask(task: Task) {
  if (scheduledTasks.has(task.id)) {
    scheduledTasks.get(task.id)?.stop();
  }

  if (!task.enabled) return;

  try {
    const cronExpr = getCronExpression(task);
    const scheduledTask = cron.schedule(cronExpr, () => executeTask(task), {
      timezone: 'Asia/Shanghai',
    });
    scheduledTasks.set(task.id, scheduledTask);
    console.log(`Scheduled task "${task.name}" with cron: ${cronExpr}`);
  } catch (error) {
    console.error(`Failed to schedule task "${task.name}":`, error);
  }
}

export function unscheduleTask(taskId: string) {
  if (scheduledTasks.has(taskId)) {
    scheduledTasks.get(taskId)?.stop();
    scheduledTasks.delete(taskId);
    console.log(`Unscheduled task: ${taskId}`);
  }
}

export function rescheduleTask(task: Task) {
  unscheduleTask(task.id);
  if (task.enabled) {
    scheduleTask(task);
  }
}
