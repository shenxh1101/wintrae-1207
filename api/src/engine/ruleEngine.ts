import { Product, Rule, Exception, ExceptionSeverity } from '../../../shared/types';
import { v4 as uuidv4 } from 'uuid';

interface CheckResult {
  passed: boolean;
  exceptionType?: string;
  severity?: ExceptionSeverity;
  details?: Record<string, any>;
}

export class RuleEngine {
  static checkProduct(product: Product, rule: Rule): CheckResult {
    const params = rule.params || {};

    switch (rule.category) {
      case 'title':
        return this.checkTitle(product, params);
      case 'images':
        return this.checkImages(product, params);
      case 'price':
        return this.checkPrice(product, params);
      case 'time':
        return this.checkTime(product, params);
      case 'stock':
        return this.checkStock(product, params);
      case 'detail':
        return this.checkDetail(product, params);
      default:
        return { passed: true };
    }
  }

  private static checkTitle(product: Product, params: any): CheckResult {
    const keywords: string[] = params.keywords || [];
    const title = product.title || '';
    const missingKeywords = keywords.filter(k => !title.includes(k));

    if (missingKeywords.length > 0) {
      return {
        passed: false,
        exceptionType: '标题缺少关键词',
        severity: 'medium',
        details: {
          title,
          missingKeywords,
          requiredKeywords: keywords,
        },
      };
    }
    return { passed: true };
  }

  private static checkImages(product: Product, params: any): CheckResult {
    const minCount = params.minCount || 5;
    const current = product.imageCount || 0;

    if (current < minCount) {
      return {
        passed: false,
        exceptionType: '主图数量不足',
        severity: current === 0 ? 'high' : 'low',
        details: {
          current,
          required: minCount,
          deficit: minCount - current,
        },
      };
    }
    return { passed: true };
  }

  private static checkPrice(product: Product, params: any): CheckResult {
    const minPrice = params.minPrice ?? 0;
    const maxPrice = params.maxPrice ?? Infinity;
    const current = product.price;

    if (current <= 0) {
      return {
        passed: false,
        exceptionType: '价格异常',
        severity: 'high',
        details: {
          current,
          reason: '价格为0或负数',
        },
      };
    }

    if (current < minPrice || current > maxPrice) {
      return {
        passed: false,
        exceptionType: '价格超出区间',
        severity: 'medium',
        details: {
          current,
          min: minPrice,
          max: maxPrice,
        },
      };
    }
    return { passed: true };
  }

  private static checkTime(product: Product, params: any): CheckResult {
    const startTime = product.activityStartTime;
    const endTime = product.activityEndTime;
    const minDurationHours = params.minDurationHours || 1;

    if (startTime && !endTime) {
      return {
        passed: false,
        exceptionType: '活动时间异常',
        severity: 'high',
        details: {
          startTime,
          endTime: null,
          reason: '活动只有开始时间没有结束时间',
        },
      };
    }

    if (!startTime && endTime) {
      return {
        passed: false,
        exceptionType: '活动时间异常',
        severity: 'high',
        details: {
          startTime: null,
          endTime,
          reason: '活动只有结束时间没有开始时间',
        },
      };
    }

    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      const durationMs = end.getTime() - start.getTime();
      const durationHours = durationMs / (1000 * 60 * 60);

      if (durationHours <= 0) {
        return {
          passed: false,
          exceptionType: '活动时间异常',
          severity: 'high',
          details: {
            startTime,
            endTime,
            reason: '结束时间早于或等于开始时间',
          },
        };
      }

      if (durationHours < minDurationHours) {
        return {
          passed: false,
          exceptionType: '活动时间异常',
          severity: 'low',
          details: {
            startTime,
            endTime,
            durationHours: Math.round(durationHours * 100) / 100,
            minDurationHours,
            reason: '活动时长过短',
          },
        };
      }
    }

    return { passed: true };
  }

  private static checkStock(product: Product, params: any): CheckResult {
    const minStock = params.minStock ?? 0;
    const maxStock = params.maxStock ?? Infinity;
    const current = product.stock ?? 0;

    if (current === 0) {
      return {
        passed: false,
        exceptionType: '库存异常',
        severity: 'high',
        details: {
          current,
          reason: '库存为0，商品可能已下架',
        },
      };
    }

    if (current < minStock) {
      return {
        passed: false,
        exceptionType: '库存异常',
        severity: 'medium',
        details: {
          current,
          min: minStock,
          reason: '库存低于安全阈值',
        },
      };
    }

    if (current > maxStock) {
      return {
        passed: false,
        exceptionType: '库存异常',
        severity: 'low',
        details: {
          current,
          max: maxStock,
          reason: '库存过高，可能存在积压',
        },
      };
    }

    return { passed: true };
  }

  private static checkDetail(product: Product, params: any): CheckResult {
    const requiredModules: string[] = params.requiredModules || [];
    const currentModules = product.detailModules || [];
    const missingModules = requiredModules.filter(m => !currentModules.includes(m));

    if (missingModules.length > 0) {
      return {
        passed: false,
        exceptionType: '详情页模块缺失',
        severity: missingModules.length >= 2 ? 'medium' : 'low',
        details: {
          currentModules,
          missingModules,
          requiredModules,
        },
      };
    }
    return { passed: true };
  }

  static executeInspection(
    products: Product[],
    rules: Rule[],
    executionId: string
  ): Exception[] {
    const exceptions: Exception[] = [];

    for (const product of products) {
      for (const rule of rules) {
        if (!rule.enabled) continue;
        if (rule.storeIds.length > 0 && !rule.storeIds.includes(product.storeId)) continue;

        const result = this.checkProduct(product, rule);
        
        if (!result.passed) {
          exceptions.push({
            id: uuidv4(),
            executionId,
            productId: product.id,
            ruleId: rule.id,
            passed: false,
            exceptionType: result.exceptionType || rule.category,
            severity: result.severity || 'medium',
            details: result.details || {},
            status: 'pending',
            createdAt: new Date().toISOString(),
          });
        }
      }
    }

    return exceptions;
  }
}
