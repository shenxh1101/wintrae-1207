import { db } from './index';
import { v4 as uuidv4 } from 'uuid';

export function seedMockData() {
  const storeCount = db.prepare('SELECT COUNT(*) as count FROM stores').get() as { count: number };
  if (storeCount.count > 0) return;

  const stores = [
    { id: uuidv4(), name: '旗舰店-服饰', platform: 'taobao' },
    { id: uuidv4(), name: '京东自营-数码', platform: 'jd' },
    { id: uuidv4(), name: '拼多多-家居', platform: 'pdd' },
    { id: uuidv4(), name: '抖音-美妆', platform: 'douyin' },
    { id: uuidv4(), name: '天猫超市-食品', platform: 'taobao' },
  ];

  const insertStore = db.prepare(
    'INSERT INTO stores (id, name, platform) VALUES (?, ?, ?)'
  );
  stores.forEach(store => insertStore.run(store.id, store.name, store.platform));

  const rules = [
    {
      id: uuidv4(),
      name: '标题缺少品牌关键词',
      category: 'title',
      description: '检测商品标题是否包含指定品牌关键词',
      params: JSON.stringify({ keywords: ['官方', '正品', '旗舰店'] }),
      storeIds: [stores[0].id, stores[4].id],
    },
    {
      id: uuidv4(),
      name: '主图数量不足',
      category: 'images',
      description: '检测商品主图数量是否达到最低要求',
      params: JSON.stringify({ minCount: 5 }),
      storeIds: stores.map(s => s.id),
    },
    {
      id: uuidv4(),
      name: '价格超出区间',
      category: 'price',
      description: '检测商品价格是否在设定区间内',
      params: JSON.stringify({ minPrice: 10, maxPrice: 10000 }),
      storeIds: stores.map(s => s.id),
    },
    {
      id: uuidv4(),
      name: '活动时间异常',
      category: 'time',
      description: '检测活动开始结束时间是否合理',
      params: JSON.stringify({ minDurationHours: 1 }),
      storeIds: stores.map(s => s.id),
    },
    {
      id: uuidv4(),
      name: '库存异常',
      category: 'stock',
      description: '检测库存是否过低或过高',
      params: JSON.stringify({ minStock: 10, maxStock: 10000 }),
      storeIds: stores.map(s => s.id),
    },
    {
      id: uuidv4(),
      name: '详情页缺失模块',
      category: 'detail',
      description: '检测详情页是否缺少必要模块',
      params: JSON.stringify({ requiredModules: ['商品介绍', '规格参数', '售后服务'] }),
      storeIds: stores.map(s => s.id),
    },
  ];

  const insertRule = db.prepare(
    'INSERT INTO rules (id, name, category, description, params) VALUES (?, ?, ?, ?, ?)'
  );
  const insertRuleStore = db.prepare(
    'INSERT INTO rule_stores (rule_id, store_id) VALUES (?, ?)'
  );

  rules.forEach(rule => {
    insertRule.run(rule.id, rule.name, rule.category, rule.description, rule.params);
    rule.storeIds.forEach(storeId => insertRuleStore.run(rule.id, storeId));
  });

  const productTemplates = [
    { title: '2024新款春季连衣裙女装时尚显瘦中长款气质裙子', price: 299, stock: 150, imageCount: 8 },
    { title: '男士休闲运动鞋透气跑步鞋', price: 599, stock: 200, imageCount: 6 },
    { title: '无线蓝牙耳机降噪超长续航', price: 199, stock: 5, imageCount: 3 },
    { title: '智能手机12GB+256GB大内存', price: 3999, stock: 50, imageCount: 10 },
    { title: '北欧风实木餐桌椅组合', price: 2599, stock: 20, imageCount: 7 },
    { title: '纯棉四件套1.8米床品套件', price: 399, stock: 0, imageCount: 5 },
    { title: '精华液补水保湿抗皱', price: 599, stock: 80, imageCount: 9 },
    { title: '口红丝绒雾面不脱色', price: 199, stock: 200, imageCount: 4 },
    { title: '进口牛排原切菲力10片装', price: 299, stock: 100, imageCount: 6 },
    { title: '有机坚果礼盒装1.5kg', price: 168, stock: 300, imageCount: 5 },
    { title: '夏季短袖T恤男纯棉宽松', price: 0, stock: 150, imageCount: 2 },
    { title: '女士手提包真皮单肩斜挎', price: 1299, stock: 30, imageCount: 8 },
  ];

  const allDetailModules = ['商品介绍', '规格参数', '售后服务', '用户评价', '物流说明', '品牌故事'];

  const insertProduct = db.prepare(
    'INSERT INTO products (id, store_id, url, title, price, stock, image_count, activity_start_time, activity_end_time, detail_modules) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  stores.forEach((store, storeIdx) => {
    const productCount = storeIdx === 0 ? 4 : storeIdx === 4 ? 3 : 3;
    for (let i = 0; i < productCount; i++) {
      const template = productTemplates[(storeIdx * 3 + i) % productTemplates.length];
      const productId = uuidv4();
      const now = new Date();
      const startTime = i % 3 === 0 ? new Date(now.getTime() + 86400000 * (i + 1)) : undefined;
      const endTime = i % 3 === 0 ? new Date(now.getTime() + 86400000 * (i + 3)) : undefined;
      
      let modules = [...allDetailModules];
      if (i % 4 === 0) {
        modules = modules.filter(m => m !== '规格参数');
      }
      if (i % 5 === 0) {
        modules = modules.filter(m => m !== '售后服务');
      }

      insertProduct.run(
        productId,
        store.id,
        `https://item.example.com/item_${productId.slice(0, 8)}`,
        template.title,
        template.price,
        template.stock,
        template.imageCount,
        startTime?.toISOString() || null,
        endTime?.toISOString() || null,
        JSON.stringify(modules)
      );
    }
  });

  const tasks = [
    {
      id: uuidv4(),
      name: '每日全店巡检',
      schedule: JSON.stringify({ type: 'daily', time: '09:00' }),
      storeIds: stores.map(s => s.id),
      ruleIds: rules.map(r => r.id),
    },
    {
      id: uuidv4(),
      name: '每周深度检查',
      schedule: JSON.stringify({ type: 'weekly', time: '08:00', days: [1, 4] }),
      storeIds: [stores[0].id, stores[1].id],
      ruleIds: rules.map(r => r.id),
    },
  ];

  const insertTask = db.prepare(
    'INSERT INTO tasks (id, name, schedule, next_run_at) VALUES (?, ?, ?, ?)'
  );
  const insertTaskStore = db.prepare(
    'INSERT INTO task_stores (task_id, store_id) VALUES (?, ?)'
  );
  const insertTaskRule = db.prepare(
    'INSERT INTO task_rules (task_id, rule_id) VALUES (?, ?)'
  );

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  tasks.forEach(task => {
    insertTask.run(task.id, task.name, task.schedule, tomorrow.toISOString());
    task.storeIds.forEach(storeId => insertTaskStore.run(task.id, storeId));
    task.ruleIds.forEach(ruleId => insertTaskRule.run(task.id, ruleId));
  });

  const insertExecution = db.prepare(
    'INSERT INTO executions (id, task_id, status, start_time, end_time, total_products, exception_count) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const insertException = db.prepare(
    'INSERT INTO exceptions (id, execution_id, product_id, rule_id, passed, exception_type, severity, details, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  const allProducts = db.prepare('SELECT id, store_id FROM products').all() as { id: string; store_id: string }[];

  for (let i = 0; i < 5; i++) {
    const task = tasks[i % tasks.length];
    const executionId = uuidv4();
    const execDate = new Date();
    execDate.setDate(execDate.getDate() - i);
    execDate.setHours(9, 0, 0, 0);

    const endDate = new Date(execDate.getTime() + 1800000);
    const totalProducts = allProducts.length;
    const exceptionCount = Math.floor(Math.random() * 8) + 3;

    insertExecution.run(
      executionId,
      task.id,
      'completed',
      execDate.toISOString(),
      endDate.toISOString(),
      totalProducts,
      exceptionCount
    );

    for (let j = 0; j < exceptionCount; j++) {
      const product = allProducts[j % allProducts.length];
      const rule = rules[j % rules.length];
      const exceptionId = uuidv4();
      
      const severities: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
      const severity = severities[Math.floor(Math.random() * 3)];
      const statuses: Array<'pending' | 'processing' | 'resolved'> = ['pending', 'processing', 'resolved'];
      const status = i > 2 ? statuses[Math.floor(Math.random() * 3)] : 'pending';

      let details: Record<string, any> = {};
      let exceptionType = '';

      switch (rule.category) {
        case 'title':
          exceptionType = '标题缺少关键词';
          details = { missingKeywords: ['官方', '正品'] };
          break;
        case 'images':
          exceptionType = '主图数量不足';
          details = { current: 3, required: 5 };
          break;
        case 'price':
          exceptionType = '价格异常';
          details = { current: 0, min: 10, max: 10000 };
          break;
        case 'time':
          exceptionType = '活动时间异常';
          details = { startTime: execDate.toISOString(), endTime: null };
          break;
        case 'stock':
          exceptionType = '库存异常';
          details = { current: 0, min: 10 };
          break;
        case 'detail':
          exceptionType = '详情页模块缺失';
          details = { missingModules: ['规格参数', '售后服务'] };
          break;
      }

      insertException.run(
        exceptionId,
        executionId,
        product.id,
        rule.id,
        0,
        exceptionType,
        severity,
        JSON.stringify(details),
        status
      );
    }
  }

  console.log('Mock data seeded successfully');
}
