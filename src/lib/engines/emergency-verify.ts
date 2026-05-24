/**
 * 4分钟应急响应验证引擎
 * 
 * 核心逻辑（生命至上铁律）：
 * - 1分钟确认：火警确认时间 ≤ 60秒
 * - 3分钟处置：到场处置时间 ≤ 180秒
 * - 疏散优先：疏散指令必须先于灭火指令下发
 * - 未优先疏散 → 演练直接判0分
 */
import { prisma } from "@/lib/prisma";

interface VerifyParams {
  drillId?: number;
  verifyType: string;       // 演练验证/实战验证
  confirmTime: number;      // 确认用时(秒)
  responseTime: number;     // 处置用时(秒)
  evacuationFirst: boolean; // 疏散是否优先
}

interface VerifyResult {
  passed: boolean;
  confirmOk: boolean;
  responseOk: boolean;
  evacuationOk: boolean;
  failReasons: string[];
  score: number;  // 0-100
}

/**
 * 执行应急验证
 */
export function evaluateEmergency(params: VerifyParams): VerifyResult {
  const failReasons: string[] = [];
  
  // 1. 1分钟确认校验
  const confirmOk = params.confirmTime <= 60;
  if (!confirmOk) {
    failReasons.push(`确认用时${params.confirmTime}秒，超过60秒标准`);
  }

  // 2. 3分钟处置校验
  const responseOk = params.responseTime <= 180;
  if (!responseOk) {
    failReasons.push(`处置用时${params.responseTime}秒，超过180秒标准`);
  }

  // 3. 疏散优先校验（生命至上铁律 - 一票否决）
  const evacuationOk = params.evacuationFirst;
  if (!evacuationOk) {
    failReasons.push("⚠️ 疏散指令未优先下发！违反生命至上铁律，演练判0分");
  }

  // 4. 综合判定
  const passed = confirmOk && responseOk && evacuationOk;
  
  // 5. 评分（疏散优先一票否决）
  let score = 0;
  if (evacuationOk) {
    score = 100;
    if (!confirmOk) score -= 30;
    if (!responseOk) score -= 30;
    score = Math.max(0, score);
  }
  // 疏散不优先 → 0分

  return { passed, confirmOk, responseOk, evacuationOk, failReasons, score };
}

/**
 * 创建应急验证记录
 */
export async function createEmergencyVerify(params: VerifyParams) {
  const result = evaluateEmergency(params);
  
  const record = await prisma.emergencyVerify.create({
    data: {
      drillId: params.drillId || null,
      verifyDate: new Date(),
      verifyType: params.verifyType,
      confirmTime: params.confirmTime,
      responseTime: params.responseTime,
      evacuationFirst: params.evacuationFirst,
      passed: result.passed,
      failReason: result.failReasons.length > 0 ? result.failReasons.join("；") : null,
    }
  });

  // 如果关联演练，更新演练评价
  if (params.drillId && !result.passed) {
    await prisma.drillRecord.update({
      where: { id: params.drillId },
      data: { evalResult: "不合格", improvement: result.failReasons.join("；") }
    });
  }

  return { record, result };
}

/**
 * 获取应急验证统计
 */
export async function getEmergencyStats() {
  const total = await prisma.emergencyVerify.count();
  const passed = await prisma.emergencyVerify.count({ where: { passed: true } });
  const evacuationViolations = await prisma.emergencyVerify.count({ 
    where: { evacuationFirst: false } 
  });
  const avgConfirmTime = await prisma.emergencyVerify.aggregate({
    _avg: { confirmTime: true }
  });
  const avgResponseTime = await prisma.emergencyVerify.aggregate({
    _avg: { responseTime: true }
  });

  return {
    total,
    passed,
    passRate: total ? Math.round(passed / total * 100) : 0,
    evacuationViolations,
    avgConfirmTime: avgConfirmTime._avg.confirmTime || 0,
    avgResponseTime: avgResponseTime._avg.responseTime || 0,
  };
}
