/**
 * 致灾因子耦合预警引擎
 * 
 * 核心逻辑：基于4类致灾因子（起火源/可燃物/蔓延途径/伤亡陷阱）的耦合分析
 * - 高耦合：4类因子全部活跃 → 立即生成"事故链条阻断指令"
 * - 中耦合：3类因子活跃 → 预警状态
 * - 低耦合：2类因子活跃 → 关注状态
 * 
 * 数据来源：daily_patrol_record（日常巡查不合格项）+ monthly_inspection（月度检查不合格项）
 */
import { prisma } from "@/lib/prisma";

// 致灾因子分类映射
const HAZARD_CATEGORY_MAP: Record<string, string> = {
  "用电安全": "起火源",
  "消防设施": "蔓延途径",  // 设施失效→蔓延无法控制
  "消防安全管理": "伤亡陷阱", // 管理缺失→人员伤亡
  "疏散通道": "伤亡陷阱",
  "值班管理": "伤亡陷阱",
  "设备运行": "起火源",
  "危险品管理": "可燃物",
  "消防供电": "起火源",
};

interface CouplingResult {
  couplingLevel: string;   // 高耦合/中耦合/低耦合/无耦合
  activeCategories: string[]; // 活跃的因子类别
  blockCommand: string;    // 阻断指令
  factorIds: number[];     // 涉及的因子ID
}

/**
 * 分析当前致灾因子耦合状态
 */
export async function analyzeCoupling(): Promise<CouplingResult> {
  // 1. 获取所有致灾因子
  const factors = await prisma.hazardFactor.findMany();
  
  // 2. 从巡查和检查记录中识别活跃因子
  const unqualifiedInspections = await prisma.monthlyInspection.findMany({
    where: { result: "不合格" }
  });

  // 3. 统计各类别活跃因子
  const activeCategories = new Set<string>();
  const activeFactorIds: number[] = [];

  for (const factor of factors) {
    // 检查该因子对应的检查类别是否有不合格项
    const relatedCategory = HAZARD_CATEGORY_MAP[factor.category] || factor.category;
    const hasIssue = unqualifiedInspections.some(i => 
      i.hazardDesc && (i.hazardDesc.includes(factor.name) || i.hazardDesc.includes(factor.category))
    );
    
    if (hasIssue || factor.riskLevel === "高") {
      activeCategories.add(relatedCategory);
      activeFactorIds.push(factor.id);
    }
  }

  // 4. 判定耦合等级
  const categoryCount = activeCategories.size;
  let couplingLevel: string;
  let blockCommand: string;

  if (categoryCount >= 4) {
    couplingLevel = "高耦合";
    blockCommand = "⚠️ 事故链条完整！立即执行：1.切断起火源 2.清除可燃物 3.阻断蔓延 4.疏散人员";
  } else if (categoryCount === 3) {
    couplingLevel = "中耦合";
    blockCommand = "⚡ 事故链条即将闭合！优先阻断：缺失的" + getMissingCategory(activeCategories) + "环节";
  } else if (categoryCount === 2) {
    couplingLevel = "低耦合";
    blockCommand = "📋 关注：存在" + Array.from(activeCategories).join("和") + "风险";
  } else {
    couplingLevel = "无耦合";
    blockCommand = "✅ 当前无显著耦合风险";
  }

  return {
    couplingLevel,
    activeCategories: Array.from(activeCategories),
    blockCommand,
    factorIds: activeFactorIds,
  };
}

function getMissingCategory(active: Set<string>): string {
  const all = ["起火源", "可燃物", "蔓延途径", "伤亡陷阱"];
  const missing = all.filter(c => !active.has(c));
  return missing.join("、");
}

/**
 * 生成风险耦合事件记录
 */
export async function generateCouplingEvent(): Promise<{
  created: boolean;
  result?: CouplingResult;
  event?: any;
}> {
  const result = await analyzeCoupling();
  
  if (result.couplingLevel === "无耦合") {
    return { created: false, result };
  }

  // 检查是否已有相同等级的未解除预警
  const existing = await prisma.riskCoupling.findFirst({
    where: { couplingLevel: result.couplingLevel, status: "预警中" }
  });

  if (existing) {
    return { created: false, result, event: existing };
  }

  // 创建新的耦合事件
  const event = await prisma.riskCoupling.create({
    data: {
      triggerDate: new Date(),
      factorIds: result.factorIds.join(","),
      couplingLevel: result.couplingLevel,
      blockCommand: result.blockCommand,
      status: "预警中",
    }
  });

  return { created: true, result, event };
}

/**
 * 解除风险耦合预警
 */
export async function resolveCoupling(couplingId: number): Promise<boolean> {
  await prisma.riskCoupling.update({
    where: { id: couplingId },
    data: { status: "已解除", resolvedDate: new Date() }
  });
  return true;
}
