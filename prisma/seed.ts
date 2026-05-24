import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 V4.0 种子数据初始化...");

  // 1. 单位
  const unit = await prisma.unitInfo.create({ data: { unitName: "河北博物院", unitCategory: "博物馆", unitAddress: "河北省石家庄市长安区东大街4号", legalPerson: "院长", fireOfficer: "主管安全副院长", fireLevel: "一级" } });

  // 2. 部门
  const dNames = ["院领导","安全保卫部","综合部","党群工作部","文物典藏部","陈列展览部","学术研究部","艺术设计部","社会教育部","开放服务部","信息技术部","后勤保障部"];
  const depts: any[] = [];
  for (let i = 0; i < dNames.length; i++) depts.push(await prisma.department.create({ data: { code: `D${String(i+1).padStart(2,'0')}`, name: dNames[i] } }));

  // 3. 部门职责
  const resps = [
    [1,"消防安全责任人（院长）全面负责消防安全工作","院长"],[1,"消防安全管理人（主管安全副院长）组织实施","主管安全副院长"],
    [2,"消防工作归口管理部门，全制度归口管理与组织实施","安全保卫部主任"],
    [3,"公文传阅、舆情监测、突发事件信息报送","综合部主任"],[3,"配合安全保卫部做好消防安全工作","综合部主任"],
    [4,"消防履职与干部任用挂钩","党群工作部主任"],[4,"消防知识纳入干部培训","党群工作部主任"],
    [5,"文物库房/修复室重点部位管理","文物典藏部主任"],[5,"文物紧急防护与转移","文物典藏部主任"],
    [6,"交流展览评估、布撤展管理","陈列展览部主任"],[6,"临展应急预案","陈列展览部主任"],
    [7,"易燃易爆危险品管理","学术研究部主任"],[7,"重点部位火灾风险管控","学术研究部主任"],
    [8,"文创商店消防安全管理","艺术设计部主任"],[8,"外租外包消防安全责任书","艺术设计部主任"],
    [9,"观众安全提示与秩序维护","社会教育部主任"],[9,"志愿者安全培训与考核","社会教育部主任"],
    [10,"配电室/空调机房日常巡检","开放服务部主任"],[10,"开放区域安全巡查","开放服务部主任"],
    [11,"消防控制室值班管理","信息技术部主任"],[11,"消防设施监控系统维护","信息技术部主任"],
    [12,"消防水源/供电保障","后勤保障部主任"],[12,"消防车通道管理、施工动火审批","后勤保障部主任"],
  ];
  for (let i = 0; i < resps.length; i++) await prisma.deptResponsibility.create({ data: { departmentId: resps[i][0] as number, content: resps[i][1] as string, positionName: resps[i][2] as string, sortOrder: i } });

  // 4. 岗位
  const positions = [
    [1,"院长","消防安全责任人","是"],[1,"主管安全副院长","消防安全管理人","是"],
    [2,"安全保卫部主任","专兼职消防管理人员","是"],[2,"消防控制室值班员","消防控制室操作员","是"],
    [2,"志愿消防队员","志愿消防队员","否"],[9,"志愿消防队员","志愿消防队员","否"],
    [10,"电工","重点工种人员","是"],[10,"维修工","重点工种人员","是"],
  ];
  for (const p of positions) await prisma.position.create({ data: { departmentId: p[0] as number, title: p[1] as string, dutyDesc: p[2] as string, certRequired: p[3] as string } });

  // 5. 建筑
  for (const b of [{name:"主馆",floors:3,area:50000,fr:"一级",y:2014},{name:"文物库房楼",floors:4,area:8000,fr:"一级",y:2016},{name:"设备附属楼",floors:2,area:3000,fr:"二级",y:2018}])
    await prisma.building.create({ data: { unitId: 1, name: b.name, floors: b.floors, area: b.area, fireRating: b.fr, yearBuilt: b.y } });

  // 6. 消防设施（五大功能体系）
  const facs = [
    {name:"安全出口及疏散通道",fs:"疏散安全",loc:"全馆",bk:true,bs:"正常"},
    {name:"应急照明及疏散标志",fs:"疏散安全",loc:"全馆",bk:true,bs:"正常"},
    {name:"防排烟系统",fs:"疏散安全",loc:"各楼层",bk:false,bs:null},
    {name:"火灾自动报警系统",fs:"探测报警",loc:"全馆",bk:true,bs:"正常"},
    {name:"自动喷水灭火系统",fs:"自动灭火",loc:"全馆",bk:true,bs:"正常"},
    {name:"气体灭火系统",fs:"自动灭火",loc:"库房/机房",bk:false,bs:null},
    {name:"防火卷帘及防火门",fs:"防火分隔",loc:"各防火分区",bk:false,bs:null},
    {name:"消防供电系统",fs:"消防供电",loc:"配电室",bk:true,bs:"正常"},
  ];
  for (const f of facs) await prisma.fireFacility.create({ data: { unitId: 1, name: f.name, functionalSystem: f.fs, location: f.loc, status: "正常", hasBackup: f.bk, backupStatus: f.bs } });

  // 7. 人员
  const pers = [
    {name:"院长",deptId:1,pos:"院长",pt:"消防安全责任人",ft:true,tc:true,ct:"消防安全培训合格证",cn:"XF-2023-001"},
    {name:"分管副院长",deptId:1,pos:"主管安全副院长",pt:"消防安全管理人",ft:true,tc:true,ct:"注册消防工程师",cn:"XFGC-2022-HEB-003"},
    {name:"主任",deptId:2,pos:"安全保卫部主任",pt:"专兼职消防管理人员",ft:true,tc:true,ct:"建构筑物消防员",cn:"JGZW-2021-008"},
    {name:"值班员",deptId:2,pos:"消防控制室值班员",pt:"消防控制室操作员",ft:true,tc:true,ct:"建构筑物消防员",cn:"JGZW-2023-015"},
    {name:"队长",deptId:2,pos:"志愿消防队员",pt:"志愿消防队员",ft:false,tc:true,ct:"",cn:""},
    {name:"队员",deptId:9,pos:"志愿消防队员",pt:"志愿消防队员",ft:false,tc:true,ct:"",cn:""},
    {name:"电工",deptId:10,pos:"电工",pt:"重点工种人员",ft:true,tc:true,ct:"特种作业操作证",cn:""},
    {name:"设备工程师",deptId:10,pos:"维修工",pt:"重点工种人员",ft:true,tc:true,ct:"特种作业操作证",cn:""},
  ];
  const persCreated: any[] = [];
  for (const p of pers) persCreated.push(await prisma.personnel.create({ data: { unitId: 1, departmentId: p.deptId, name: p.name, position: p.pos, personType: p.pt, isFullTime: p.ft, fireTrainingCompleted: p.tc, certType: p.ct, certNo: p.cn } }));

  // 8. 管理模块
  const m1 = await prisma.managementModule.create({ data: { code: "M01", name: "体系建设", weight: 0.3, sortOrder: 1 } });
  const m2 = await prisma.managementModule.create({ data: { code: "M02", name: "火灾预防", weight: 0.4, sortOrder: 2 } });
  const m3 = await prisma.managementModule.create({ data: { code: "M03", name: "应急准备", weight: 0.3, sortOrder: 3 } });

  // 9. 制度（19项，R01-R19连续编码）
  const regs = [
    [m1.id,"R01","消防安全岗位责任制"],[m1.id,"R02","消防安全工作考评和奖惩制度"],[m1.id,"R03","消防宣传教育培训制度"],
    [m1.id,"R04","消防安全四个能力建设制度"],[m1.id,"R05","消防档案管理制度"],[m1.id,"R06","微型消防站建设管理制度"],
    [m2.id,"R07","每日防火巡查制度"],[m2.id,"R08","每月防火检查制度"],[m2.id,"R09","安全疏散设施管理制度"],
    [m2.id,"R10","消防设施器材维护管理制度"],[m2.id,"R11","火灾隐患整改制度"],[m2.id,"R12","用火用电安全管理制度"],
    [m2.id,"R13","易燃易爆危险品和场所防爆制度"],[m2.id,"R14","燃气和电气设备检查和管理制度"],
    [m2.id,"R15","消防安全重点部位管理制度"],[m2.id,"R16","电气设备检查和管理制度"],
    [m3.id,"R17","灭火和应急疏散预案演练制度"],[m3.id,"R18","消防控制室管理制度"],[m3.id,"R19","志愿消防队组织管理制度"],
  ];
  const regsCreated: any[] = [];
  for (const r of regs) regsCreated.push(await prisma.regulation.create({ data: { moduleId: r[0] as number, code: r[1] as string, name: r[2] as string, currentVersion: "1.0", status: "生效" } }));

  // 10. 规程
  const procDefs: any[] = [];
  let pc = 0;
  const addProc = (regId: number, name: string, type: string, std: string = "") => { pc++; procDefs.push({ regulationId: regId, code: `P${String(pc).padStart(3,'0')}`, name, type, applicableStandard: std, status: "生效" }); };
  // R07 每日防火巡查
  addProc(regsCreated[6].id, "每日防火巡查规程", "巡查");
  // R08 每月防火检查
  addProc(regsCreated[7].id, "每月防火检查规程", "检查");
  // R10 消防设施器材维护（3条，不区分自管/外包）
  addProc(regsCreated[9].id, "消防设施巡查维保技术规程", "维保", "GB25201");
  addProc(regsCreated[9].id, "消防设施操作规程", "操作");
  addProc(regsCreated[9].id, "建筑消防设施检测技术规程", "检测", "XF503");
  // R15 重点部位管理要求（9条）
  const areaNames = ["文物库房","陈列展厅","消防控制室","消防设备间","配电室","设备机房","文物修复室","档案室","外包经营场所"];
  for (const a of areaNames) addProc(regsCreated[14].id, `${a}消防安全管理要求`, "管理");
  // R15 重点部位巡查规程（8条，不含外包）
  for (let i = 0; i < 8; i++) addProc(regsCreated[14].id, `${areaNames[i]}重点部位巡查规程`, "巡查");
  // R17 应急处置规程（8条）
  for (let i = 0; i < 8; i++) addProc(regsCreated[16].id, `${areaNames[i]}应急处置规程`, "应急");
  // R18 消防控制室
  addProc(regsCreated[17].id, "消防控制室管理及应急程序", "管理", "GB25506");
  // R02 年度考评
  addProc(regsCreated[1].id, "年度消防工作考评方法", "评估");
  for (const p of procDefs) await prisma.procedure.create({ data: p });

  // 11. 记录
  // 11. 记录（通过procedure code关联）
  const procAll = await prisma.procedure.findMany();
  const findProc = (name: string) => procAll.find(p => p.name.includes(name))?.id || procAll[0].id;
  const recItems = [
    [findProc("维保技术"), "消防设施维保巡查记录"],
    [findProc("维保技术"), "消防设施故障维修记录"],
    [findProc("维保技术"), "消防设施年度维保报告"],
    [findProc("操作规程"), "消防设施每日巡检记录表"],
    [findProc("检测技术"), "建筑消防设施检测报告"],
    [findProc("每日防火巡查规程"), "每日防火巡查记录表"],
    [findProc("每月防火检查规程"), "每月防火检查记录表"],
    [findProc("年度消防工作考评"), "年度消防工作考评表"],
    [regsCreated[1].id, "消防奖惩情况记录"],
    [regsCreated[10].id, "火灾隐患登记"],
    [regsCreated[10].id, "火灾隐患整改通知书"],
    [findProc("控制室管理及应急"), "消防控制室日值班记录表"],
    [regsCreated[13].id, "电气燃气检测维修记录"],
    [regsCreated[13].id, "电气安装使用检查记录表"],
    [regsCreated[11].id, "动火审批单"],
    [regsCreated[11].id, "消防安全清场记录"],
    [regsCreated[2].id, "员工消防知识技能培训记录"],
    [regsCreated[16].id, "灭火和应急疏散预案演练记录"],
  ];
  for (let i = 0; i < recItems.length; i++) {
    await prisma.record.create({ data: { procedureId: recItems[i][0] as number, code: `REC${String(i+1).padStart(3,'0')}`, name: recItems[i][1] as string, currentVersion: "1.0", status: "生效" } });
  }

  // 12. 重点部位（KA01-KA09）
  // 14. 重点部位（三件套关联procedure）
  const findProcByName = (name: string) => procAll.find(p => p.name.includes(name))?.id || procAll[0].id;
  const areaDefs = [
    {code:"KA01",name:"文物库房",deptId:5,risk:"一级",mgmt:"文物库房",patrol:"文物库房",emerg:"文物库房"},
    {code:"KA02",name:"陈列展厅",deptId:6,risk:"一级",mgmt:"陈列展厅",patrol:"陈列展厅",emerg:"陈列展厅"},
    {code:"KA03",name:"消防控制室",deptId:2,risk:"一级",mgmt:"消防控制室",patrol:"消防控制室",emerg:"消防控制室"},
    {code:"KA04",name:"消防设备间",deptId:2,risk:"一级",mgmt:"消防设备间",patrol:"消防设备间",emerg:"消防设备"},
    {code:"KA05",name:"配电室",deptId:10,risk:"二级",mgmt:"配电室",patrol:"配电室",emerg:"配电室"},
    {code:"KA06",name:"设备机房",deptId:10,risk:"二级",mgmt:"设备机房",patrol:"设备机房",emerg:"设备机房"},
    {code:"KA07",name:"文物修复室",deptId:5,risk:"二级",mgmt:"文物修复室",patrol:"文物修复室",emerg:"文物修复室"},
    {code:"KA08",name:"档案室",deptId:3,risk:"二级",mgmt:"档案室",patrol:"档案室",emerg:"档案室"},
    {code:"KA09",name:"外包经营场所",deptId:8,risk:"二级",mgmt:"外包经营场所",patrol:"",emerg:""},
  ];
  const areasCreated: any[] = [];
  for (const a of areaDefs) {
    const mgmtId = findProcByName(a.mgmt+"管理要求") || findProcByName(a.mgmt);
    const patrolId = a.patrol ? (findProcByName(a.patrol+"巡查") || findProcByName(a.patrol)) : mgmtId;
    const emergId = a.emerg ? findProcByName(a.emerg+"应急处置") : null;
    areasCreated.push(await prisma.keyArea.create({ data: { code: a.code, name: a.name, responsibleDeptId: a.deptId, fireRiskLevel: a.risk, mgmtReqProcId: mgmtId, patrolProcId: patrolId, emergencyProcId: emergId, threeInOneComplete: !!(mgmtId && patrolId && emergId) } }));
  }

  // 13. 日常巡查项（每个部位5项示例）
  const patrolCats = ["消防安全管理","消防设施","用电安全","疏散通道","巡查记录"];
  for (const area of areasCreated) {
    for (let j = 0; j < patrolCats.length; j++) {
      await prisma.dailyPatrolItem.create({ data: { keyAreaId: area.id, category: patrolCats[j], content: `${area.name}${patrolCats[j]}检查项${j+1}`, standard: "符合规范要求", sortOrder: j+1 } });
    }
  }

  // 14. 月度检查项（重点部位+消防设施+部门职责三类）
  // 重点部位
  for (const area of areasCreated.slice(0, 8)) {
    await prisma.monthlyCheckItem.create({ data: { targetType: "key_area", targetId: area.id, category: "消防安全管理", content: `${area.name}消防安全制度落实情况`, standard: "制度上墙" } });
    await prisma.monthlyCheckItem.create({ data: { targetType: "key_area", targetId: area.id, category: "消防设施", content: `${area.name}消防设施运行状态`, standard: "正常运行" } });
  }
  // 消防设施
  const facList = await prisma.fireFacility.findMany();
  for (const f of facList) {
    await prisma.monthlyCheckItem.create({ data: { targetType: "fire_facility", targetId: f.id, category: f.functionalSystem, content: `${f.name}运行状态检查`, standard: "功能正常" } });
  }
  // 部门职责
  const respList = await prisma.deptResponsibility.findMany();
  for (const r of respList) {
    await prisma.monthlyCheckItem.create({ data: { targetType: "dept_responsibility", targetId: r.id, category: "职责履行", content: r.content, standard: "落实到位" } });
  }

  // 15. 月度检查记录（示例）
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const checkItems = await prisma.monthlyCheckItem.findMany({ take: 10 });
  for (const ci of checkItems) {
    const pass = Math.random() > 0.2;
    await prisma.monthlyInspection.create({ data: { yearMonth: ym, checkItemId: ci.id, result: pass ? "合格" : "不合格", hazardDesc: pass ? null : "存在隐患需整改", rectifyMeasure: pass ? null : "限期整改", rectifyStatus: pass ? null : "整改中", inspector: "张三", inspectDate: now } });
  }

  // 16. 培训记录
  for (const t of [{pid:3,topic:"消防安全知识培训",type:"定期",dur:4,cont:"消防法规、灭火器使用",res:"合格"},{pid:4,topic:"消防控制室操作培训",type:"专项",dur:8,cont:"控制室设备操作、火警处置",res:"合格"},{pid:7,topic:"用电安全培训",type:"岗前",dur:2,cont:"安全用电规范",res:"合格"},{pid:5,topic:"志愿消防队技能培训",type:"定期",dur:6,cont:"灭火器使用、疏散引导",res:"合格"}])
    await prisma.trainingRecord.create({ data: { unitId: 1, personnelId: t.pid, topic: t.topic, type: t.type, trainDate: now, duration: t.dur, content: t.cont, result: t.res } });

  // 17. 演练记录
  await prisma.drillRecord.create({ data: { unitId: 1, name: "全馆灭火疏散演练", type: "综合演练", drillDate: new Date("2026-01-20"), participants: "全院各部门", content: "灭火疏散全流程演练", evalResult: "合格" } });
  await prisma.drillRecord.create({ data: { unitId: 1, name: "微型消防站拉动演练", type: "专项演练", drillDate: new Date("2026-04-15"), participants: "安全保卫部、微型消防站队员", content: "4分钟应急响应演练", evalResult: "合格" } });

  // 18. 档案文件
  const archiveItems = [
    ["正卷","正卷1","消防安全重点单位申报表"],["正卷","正卷2","单位消防安全管理制度汇编"],["正卷","正卷3","工商营业执照等身份证明文件"],
    ["正卷","正卷4","单位消防安全基本情况材料"],["正卷","正卷5","方位图总平面布局图"],["正卷","正卷6","消防行政许可备案文件"],
    ["正卷","正卷7","消防监督检查记录表"],["正卷","正卷8","消防行政处罚火灾事故调查等"],["正卷","正卷9","消防安全责任人基本情况"],
    ["正卷","正卷10","消防安全管理人基本情况"],["正卷","正卷11","消防设施检测报告"],["正卷","正卷12","火灾隐患整改情况记录"],
    ["正卷","正卷13","防火巡查检查记录"],["正卷","正卷14","消防安全培训记录"],["正卷","正卷15","灭火应急疏散预案演练记录"],
    ["正卷","正卷16","消防奖惩情况记录"],["正卷","正卷17","消防控制室值班记录"],["正卷","正卷18","燃气电气检测记录"],
    ["正卷","正卷19","新改扩建消防审核验收文件"],["正卷","正卷20","消防产品合格证明"],["正卷","正卷21","消防设施维保记录"],
    ["正卷","正卷22","重点部位管理台账"],["正卷","正卷23","志愿消防队人员装备台账"],["正卷","正卷24","微型消防站建设档案"],
    ["正卷","正卷25","消防安全四个能力建设档案"],["正卷","正卷26","消防行政处罚火灾事故登记表"],["正卷","正卷27","历次火灾情况登记表"],
    ["副卷","副卷1","消防安全会议纪要"],["副卷","副卷2","消防工作计划总结"],["副卷","副卷3","消防专项活动方案"],
    ["副卷","副卷4","消防宣传培训资料"],["副卷","副卷5","消防设施操作规程"],["副卷","副卷6","应急处置规程汇编"],
    ["副卷","副卷7","消防安全检查表"],["副卷","副卷8","隐患整改通知书存根"],["副卷","副卷9","消防设施维保合同"],
    ["副卷","副卷10","消防器材配置分布图"],["副卷","副卷11","消防水源分布图"],["副卷","副卷12","消防车通道示意图"],
  ];
  for (const a of archiveItems) await prisma.archiveFile.create({ data: { unitId: 1, volumeType: a[0], archiveNo: a[1], archiveName: a[2] } });

  // 19. 能力评估
  for (const e of [{pid:4,c1:85,c2:90,c3:80,c4:75,ps:92,t:84.95,r:"合格"},{pid:7,c1:78,c2:82,c3:70,c4:68,ps:88,t:77.2,r:"基本合格"},{pid:8,c1:72,c2:75,c3:68,c4:65,ps:80,t:72,r:"基本合格"},{pid:5,c1:90,c2:85,c3:88,c4:82,ps:78,t:86,r:"合格"}])
    await prisma.capabilityEval.create({ data: { personnelId: e.pid, evalDate: now, evalType: "定期", cap1Score: e.c1, cap2Score: e.c2, cap3Score: e.c3, cap4Score: e.c4, positionSkillScore: e.ps, totalScore: e.t, evalResult: e.r } });

  // 20. 安全文化指数
  await prisma.cultureIndex.create({ data: { unitId: 1,  yearMonth: "2026-03", activeReportRate: 0.65, nonSecSelfCheckRate: 0.45, violationDeclineRate: 0.12, compositeIndex: 0.41, trend: "上升" } });

  // 21. 致灾因子
  for (const h of [{cat:"起火源",name:"电气线路老化",level:"高"},{cat:"起火源",name:"违规用火",level:"中"},{cat:"可燃物",name:"文物包装材料",level:"高"},{cat:"可燃物",name:"装修装饰材料",level:"中"},{cat:"蔓延途径",name:"空调风管",level:"高"},{cat:"蔓延途径",name:"连廊通道",level:"中"},{cat:"伤亡陷阱",name:"疏散通道堵塞",level:"高"},{cat:"伤亡陷阱",name:"应急照明失效",level:"中"}])
    await prisma.hazardFactor.create({ data: { category: h.cat, name: h.name, riskLevel: h.level, description: h.name } });

  console.log("🎉 V4.0 种子数据初始化完成！");
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
