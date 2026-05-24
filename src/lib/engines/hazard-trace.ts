/**
 * 隐患溯源归因引擎
 * 
 * 核心逻辑：从月度检查不合格项 → 追溯致灾因子 → 归因到部门/岗位/制度
 * 
 * 溯源链路：
 * 不合格项 → 检查项 → 重点部位/消防设施/部门职责 → 责任部门 → 岗位 → 制度
 */
import { prisma } from "@/lib/prisma";

interface HazardTrace {
  inspectionId: number;
  hazardDesc: string;
  rectifyStatus: string | null;
  // 溯源结果
  targetType: string;       // key_area / fire_facility / dept_responsibility
  targetName: string;
  departmentName: string;
  positionName: string;
  relatedRegulation: string;
  relatedProcedure: string;
  // 归因
  attribution: string;      // 归因结论
  rootCause: string;        // 根因
}

/**
 * 对所有未整改的不合格项进行溯源归因
 */
export async function traceAllHazards(): Promise<HazardTrace[]> {
  const unqualified = await prisma.monthlyInspection.findMany({
    where: { result: "不合格" }
  });

  const traces: HazardTrace[] = [];

  for (const item of unqualified) {
    const trace = await traceSingleHazard(item.id, item.hazardDesc, item.rectifyStatus);
    if (trace) traces.push(trace);
  }

  return traces;
}

async function traceSingleHazard(
  inspectionId: number,
  hazardDesc: string | null,
  rectifyStatus: string | null
): Promise<HazardTrace | null> {
  // 1. 找到对应的检查项
  const inspection = await prisma.monthlyInspection.findUnique({
    where: { id: inspectionId }
  });
  if (!inspection) return null;

  const checkItem = await prisma.monthlyCheckItem.findUnique({
    where: { id: inspection.checkItemId }
  });
  if (!checkItem) return null;

  // 2. 根据targetType溯源
  let targetType = checkItem.targetType;
  let targetName = "";
  let departmentName = "";
  let positionName = "";
  let relatedRegulation = "";
  let relatedProcedure = "";

  if (targetType === "key_area") {
    const area = await prisma.keyArea.findUnique({ where: { id: checkItem.targetId }, include: { responsibleDept: true } });
    if (area) {
      targetName = area.name;
      departmentName = area.responsibleDept?.name || "";
      // 找管理要求规程对应的制度
      const mgmtProc = await prisma.procedure.findUnique({ where: { id: area.mgmtReqProcId }, include: { regulation: true } });
      relatedProcedure = mgmtProc?.name || "";
      relatedRegulation = mgmtProc?.regulation?.name || "";
      // 找部门职责对应的岗位
      const resp = await prisma.deptResponsibility.findFirst({ where: { departmentId: area.responsibleDeptId } });
      positionName = resp?.positionName || "";
    }
  } else if (targetType === "fire_facility") {
    const fac = await prisma.fireFacility.findUnique({ where: { id: checkItem.targetId } });
    if (fac) {
      targetName = fac.name;
      departmentName = "安全保卫部"; // 消防设施归口安全保卫部
      relatedProcedure = "消防设施巡查维保技术规程";
      relatedRegulation = "消防设施、器材维护管理制度";
      positionName = "安全保卫部主任";
    }
  } else if (targetType === "dept_responsibility") {
    const resp = await prisma.deptResponsibility.findUnique({ where: { id: checkItem.targetId }, include: { department: true } });
    if (resp) {
      targetName = resp.content;
      departmentName = resp.department?.name || "";
      positionName = resp.positionName || "";
      relatedRegulation = "消防安全岗位责任制";
    }
  }

  // 3. 归因分析
  const attribution = generateAttribution(targetType, hazardDesc, rectifyStatus);
  const rootCause = generateRootCause(targetType, hazardDesc);

  return {
    inspectionId,
    hazardDesc: hazardDesc || "",
    rectifyStatus,
    targetType,
    targetName,
    departmentName,
    positionName,
    relatedRegulation,
    relatedProcedure,
    attribution,
    rootCause,
  };
}

function generateAttribution(targetType: string, hazardDesc: string | null, rectifyStatus: string | null): string {
  if (rectifyStatus === "已整改") return "已整改闭环";
  if (rectifyStatus === "整改中") return "整改进行中，需跟踪";
  
  switch (targetType) {
    case "key_area":
      return "重点部位管理缺失，需加强巡查频次和规程执行";
    case "fire_facility":
      return "消防设施维护不到位，需强化维保规程执行和一用一备校验";
    case "dept_responsibility":
      return "部门职责履行不到位，需强化岗位责任意识和制度执行";
    default:
      return "管理漏洞，需排查归因";
  }
}

function generateRootCause(targetType: string, hazardDesc: string | null): string {
  switch (targetType) {
    case "key_area":
      return "重点部位巡查规程未严格执行，可能存在巡查走过场、记录不实等问题";
    case "fire_facility":
      return "消防设施维保制度执行不力，可能存在维保周期超期、备品备件不足等问题";
    case "dept_responsibility":
      return "岗位消防安全责任未压实，可能存在职责不清、培训不足等问题";
    default:
      return "根因待查";
  }
}

/**
 * 生成隐患溯源报告摘要
 */
export async function getHazardTraceSummary() {
  const traces = await traceAllHazards();
  
  const byDept: Record<string, number> = {};
  const byType: Record<string, number> = {};
  const byCause: Record<string, number> = {};
  let unrectified = 0;

  for (const t of traces) {
    byDept[t.departmentName] = (byDept[t.departmentName] || 0) + 1;
    byType[t.targetType] = (byType[t.targetType] || 0) + 1;
    byCause[t.rootCause] = (byCause[t.rootCause] || 0) + 1;
    if (t.rectifyStatus !== "已整改") unrectified++;
  }

  return {
    totalHazards: traces.length,
    unrectified,
    byDept,
    byType,
    byCause,
    topRiskDept: Object.entries(byDept).sort((a, b) => b[1] - a[1])[0]?.[0] || "-",
    traces,
  };
}
