/**
 * 年度评估计算引擎
 * 
 * 结构：管理模块（一级目录）→ 制度履行评价（二级）
 * 权重：M01体系建设30% / M02火灾预防40% / M03应急准备30%
 * 评分：每模块100分，制度均分，模块得分率×权重=加权得分
 * 评级：≥90优秀 / ≥80良好 / ≥60合格 / <60不合格
 */
import { prisma } from "@/lib/prisma";

interface AssessmentResult {
  assessYear: string;
  modules: ModuleResult[];
  totalScore: number;
  rating: string;
}

interface ModuleResult {
  moduleId: number;
  moduleName: string;
  moduleCode: string;
  weight: number;
  regulationItems: RegItemResult[];
  moduleScore: number;       // 0-100
  weightedScore: number;     // moduleScore × weight
}

interface RegItemResult {
  regulationId: number;
  regulationName: string;
  fullScore: number;
  score: number;
  scoreRate: number;         // score/fullScore
  evalMethod: string | null;
  remarks: string | null;
}

/**
 * 计算指定年度的评估结果
 */
export async function calculateAnnualAssessment(assessYear: string): Promise<AssessmentResult> {
  const modules = await prisma.managementModule.findMany({ orderBy: { sortOrder: "asc" } });
  const regulations = await prisma.regulation.findMany({ orderBy: { code: "asc" } });
  
  const moduleResults: ModuleResult[] = [];
  let totalWeighted = 0;

  for (const mod of modules) {
    const modRegs = regulations.filter(r => r.moduleId === mod.id);
    
    // 获取该模块的评估记录
    let assessment = await prisma.annualAssessment.findFirst({
      where: { assessYear, moduleId: mod.id }
    });

    if (!assessment) {
      // 自动创建
      assessment = await prisma.annualAssessment.create({
        data: { assessYear, moduleId: mod.id, moduleScore: 0, moduleWeight: mod.weight, status: "草稿" }
      });
    }

    // 获取制度评估项
    const items = await prisma.assessmentRegulationItem.findMany({
      where: { assessmentId: assessment.id },
      include: { regulation: true }
    });

    // 如果没有评估项，自动创建
    if (items.length === 0) {
      const fullScore = Math.round(100 / modRegs.length * 100) / 100;
      for (const reg of modRegs) {
        await prisma.assessmentRegulationItem.create({
          data: { assessmentId: assessment.id, regulationId: reg.id, fullScore, score: 0 }
        });
      }
    }

    // 计算模块得分
    const regItems: RegItemResult[] = items.map(item => ({
      regulationId: item.regulationId,
      regulationName: item.regulation?.name || "",
      fullScore: item.fullScore,
      score: item.score,
      scoreRate: item.fullScore > 0 ? item.score / item.fullScore : 0,
      evalMethod: item.evalMethod,
      remarks: item.remarks,
    }));

    // 模块得分 = 各制度得分率的平均值 × 100
    const avgRate = regItems.length > 0 
      ? regItems.reduce((sum, r) => sum + r.scoreRate, 0) / regItems.length 
      : 0;
    const moduleScore = Math.round(avgRate * 10000) / 100;
    const weightedScore = Math.round(moduleScore * mod.weight * 100) / 100;
    totalWeighted += weightedScore;

    // 更新数据库
    await prisma.annualAssessment.update({
      where: { id: assessment.id },
      data: { moduleScore, moduleWeight: mod.weight, weightedScore }
    });

    moduleResults.push({
      moduleId: mod.id,
      moduleName: mod.name,
      moduleCode: mod.code,
      weight: mod.weight,
      regulationItems: regItems,
      moduleScore,
      weightedScore,
    });
  }

  const totalScore = Math.round(totalWeighted * 100) / 100;
  const rating = totalScore >= 90 ? "优秀" : totalScore >= 80 ? "良好" : totalScore >= 60 ? "合格" : "不合格";

  // 更新所有评估记录的总分和评级
  const allAssess = await prisma.annualAssessment.findMany({ where: { assessYear } });
  for (const a of allAssess) {
    await prisma.annualAssessment.update({
      where: { id: a.id },
      data: { totalScore, rating }
    });
  }

  return { assessYear, modules: moduleResults, totalScore, rating };
}

/**
 * 获取安全文化趋势数据
 */
export async function getCultureTrend() {
  const indices = await prisma.cultureIndex.findMany({
    orderBy: { yearMonth: "asc" }
  });

  const periods = indices.map(i => i.yearMonth);
  const activeReportRates = indices.map(i => Math.round(i.activeReportRate * 100));
  const nonSecSelfCheckRates = indices.map(i => Math.round(i.nonSecSelfCheckRate * 100));
  const violationDeclineRates = indices.map(i => Math.round(i.violationDeclineRate * 100));
  const compositeIndices = indices.map(i => Math.round(i.compositeIndex * 100));

  // 计算趋势
  let trend = "稳定";
  if (indices.length >= 2) {
    const latest = indices[indices.length - 1].compositeIndex;
    const prev = indices[indices.length - 2].compositeIndex;
    if (latest > prev + 0.05) trend = "显著上升";
    else if (latest > prev) trend = "上升";
    else if (latest < prev - 0.05) trend = "下降";
  }

  return {
    periods,
    activeReportRates,
    nonSecSelfCheckRates,
    violationDeclineRates,
    compositeIndices,
    trend,
    latest: indices.length > 0 ? indices[indices.length - 1] : null,
    totalPeriods: indices.length,
  };
}

/**
 * 获取驾驶舱全链路数据（物理设施→管理文化）
 */
export async function getDashboardFullChain() {
  // 物理底座：五大功能体系
  const facilities = await prisma.fireFacility.findMany();
  const systems = ["疏散安全", "探测报警", "自动灭火", "防火分隔", "消防供电"];
  const functionalSystems = systems.map(name => {
    const items = facilities.filter(f => f.functionalSystem === name);
    const allNormal = items.length > 0 && items.every(f => f.status === "正常");
    const backupOk = items.filter(f => f.hasBackup && f.backupStatus === "正常").length;
    const backupTotal = items.filter(f => f.hasBackup).length;
    return { name, status: allNormal, itemCount: items.length, backupOk, backupTotal };
  });

  // 风险层：耦合状态
  const activeWarnings = await prisma.riskCoupling.count({ where: { status: "预警中" } });
  const hazardCount = await prisma.hazardFactor.count({ where: { riskLevel: "高" } });

  // 检查层：合格率/整改率
  const inspections = await prisma.monthlyInspection.findMany();
  const passRate = inspections.length > 0 
    ? Math.round(inspections.filter(i => i.result === "合格").length / inspections.length * 100) 
    : 0;
  const hazards = inspections.filter(i => i.result === "不合格");
  const rectifyRate = hazards.length > 0 
    ? Math.round(hazards.filter(i => i.rectifyStatus === "已整改").length / hazards.length * 100) 
    : 100;

  // 评估层：年度评级
  const latestAssess = await prisma.annualAssessment.findFirst({ orderBy: { id: "desc" } });

  // 文化层：综合指数
  const latestCulture = await prisma.cultureIndex.findFirst({ orderBy: { yearMonth: "desc" } });

  return {
    physicalBase: { functionalSystems, totalFacilities: facilities.length },
    riskLayer: { activeWarnings, highRiskFactors: hazardCount },
    inspectionLayer: { passRate, rectifyRate, totalInspections: inspections.length },
    assessmentLayer: { totalScore: latestAssess?.totalScore || 0, rating: latestAssess?.rating || "-" },
    cultureLayer: { compositeIndex: latestCulture ? Math.round(latestCulture.compositeIndex * 100) : 0, trend: latestCulture?.trend || "-" },
  };
}
