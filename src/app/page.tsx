"use client";
import { useState, useEffect } from "react";

const TABS = [
  { key: "dashboard", label: "指挥驾驶舱", icon: "🚨", army: "第四军团" },
  { key: "unit", label: "单位信息", icon: "🏛️", army: "第一军团" },
  { key: "dept", label: "组织与职责", icon: "👥", army: "第三军团" },
  { key: "regulation", label: "制度规程", icon: "📋", army: "第三军团" },
  { key: "area", label: "重点部位", icon: "🔥", army: "第一军团" },
  { key: "patrol", label: "日常巡查", icon: "🔍", army: "第二军团" },
  { key: "inspection", label: "月度检查", icon: "📝", army: "第二军团" },
  { key: "risk", label: "风险预警", icon: "⚠️", army: "第二军团" },
  { key: "assessment", label: "年度评估", icon: "📈", army: "第四军团" },
  { key: "culture", label: "安全文化", icon: "🌱", army: "第三军团" },
  { key: "archive", label: "年度档案", icon: "📁", army: "-" },
  { key: "documents", label: "文件管理", icon: "📎", army: "-" },
  { key: "dataentry", label: "数据维护", icon: "💾", army: "-" },
  { key: "validate", label: "质量校验", icon: "✅", army: "第四军团" },
];

function Badge({ text, color = "gray" }: { text: string; color?: string }) {
  const cls: Record<string, string> = { green: "bg-green-100 text-green-800", red: "bg-red-100 text-red-800", yellow: "bg-yellow-100 text-yellow-800", blue: "bg-blue-100 text-blue-800", gray: "bg-gray-100 text-gray-700", purple: "bg-purple-100 text-purple-800" };
  return <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${cls[color] || cls.gray}`}>{text}</span>;
}

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return <div className={`bg-white rounded-lg shadow p-4 ${className}`}><h3 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">{title}</h3>{children}</div>;
}

function Stat({ label, value, unit = "", color = "text-blue-600" }: { label: string; value: string | number; unit?: string; color?: string }) {
  return <div className="text-center p-3 bg-gray-50 rounded"><div className={`text-2xl font-bold ${color}`}>{value}<span className="text-sm font-normal text-gray-500">{unit}</span></div><div className="text-xs text-gray-500 mt-1">{label}</div></div>;
}

function DataTable({ headers, rows }: { headers: string[]; rows: any[][] }) {
  return <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="bg-gray-50">{headers.map((h, i) => <th key={i} className="px-2 py-2 text-left font-medium text-gray-600">{h}</th>)}</tr></thead><tbody>{rows.map((row, ri) => <tr key={ri} className={ri % 2 === 0 ? "" : "bg-gray-50"}>{row.map((cell, ci) => <td key={ci} className="px-2 py-1.5 text-gray-700">{cell}</td>)}</tr>)}</tbody></table></div>;
}

function ProgressBar({ value, max = 100, color = "blue" }: { value: number; max?: number; color?: string }) {
  const pct = Math.min(Math.round(value / max * 100), 100);
  const cls: Record<string, string> = { blue: "bg-blue-500", green: "bg-green-500", red: "bg-red-500", yellow: "bg-yellow-500", purple: "bg-purple-500" };
  return <div className="w-full bg-gray-200 rounded-full h-2"><div className={`h-2 rounded-full ${cls[color] || cls.blue}`} style={{ width: pct + "%" }}></div></div>;
}

export default function Home() {
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState<Record<string, any>>({});

  const api = async (key: string) => {
    if (data[key]) return data[key];
    try {
      const res = await fetch(`/api/${key}`);
      const json = await res.json();
      setData(prev => ({ ...prev, [key]: json }));
      return json;
    } catch { return null; }
  };

  useEffect(() => { api("dashboard"); }, []);

  const db = data.dashboard || {};
  const ov = db.overview || {};
  const fc = db.fullChain || {};
  const coup = db.coupling || {};
  const em = db.emergencyStats || {};
  const ht = db.hazardTrace || {};
  const ct = db.cultureTrend || {};

  const loadTab = (key: string) => { setTab(key); api(key); };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* 顶部标题栏 */}
      <header className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold">🚨 博物馆消防安全标准化系统 V4.0</h1>
              <p className="text-xs text-blue-200 mt-0.5">三大铁律 · 四大军团 · 全链路贯通</p>
            </div>
            <div className="flex gap-2">
              <Badge text="🛡️ 生命至上" color="green" />
              <Badge text="🏗️ 物理底座" color="blue" />
              <Badge text="🌱 文化铸魂" color="purple" />
            </div>
          </div>
        </div>
        {/* Tab导航 */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto pb-1">
            {TABS.map(t => (
              <button key={t.key} onClick={() => loadTab(t.key)}
                className={`px-3 py-1.5 rounded-t text-xs font-medium whitespace-nowrap transition-colors ${tab === t.key ? "bg-white text-blue-900" : "text-blue-200 hover:text-white hover:bg-blue-700/50"}`}>
                {t.icon} {t.label}
              </button>
            ))}
            <a href="/maintenance" className="px-3 py-1.5 rounded-t text-xs font-medium whitespace-nowrap bg-purple-600 text-white hover:bg-purple-700 ml-4">
              ⚙️ 管理后台
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4">

        {/* ═══════ 指挥驾驶舱 ═══════ */}
        {tab === "dashboard" && (
          <div className="space-y-4">

            {/* 全链路贯通条：物理底座→管理文化 */}
            <Card title="🔗 全链路贯通：物理设施状态 → 管理文化评价">
              <div className="grid grid-cols-5 gap-3">
                {[
                  { label: "物理底座", icon: "🏗️", value: fc.physicalBase?.totalFacilities || 0, unit: "类设施", detail: `${fc.physicalBase?.functionalSystems?.filter((s: any) => s.status).length || 0}/5体系正常`, color: "blue" },
                  { label: "风险层", icon: "⚠️", value: fc.riskLayer?.activeWarnings || 0, unit: "预警", detail: `${fc.riskLayer?.highRiskFactors || 0}项高危因子`, color: fc.riskLayer?.activeWarnings > 0 ? "red" : "green" },
                  { label: "检查层", icon: "📝", value: fc.inspectionLayer?.passRate || 0, unit: "%合格", detail: `整改率${fc.inspectionLayer?.rectifyRate || 0}%`, color: (fc.inspectionLayer?.passRate || 0) >= 80 ? "green" : "yellow" },
                  { label: "评估层", icon: "📈", value: fc.assessmentLayer?.totalScore || 0, unit: "分", detail: `评级:${fc.assessmentLayer?.rating || "-"}`, color: (fc.assessmentLayer?.totalScore || 0) >= 80 ? "green" : "yellow" },
                  { label: "文化层", icon: "🌱", value: fc.cultureLayer?.compositeIndex || 0, unit: "%指数", detail: `趋势:${fc.cultureLayer?.trend || "-"}`, color: "purple" },
                ].map((item, i) => (
                  <div key={i} className={`border-2 rounded-lg p-3 text-center ${item.color === "red" ? "border-red-300 bg-red-50" : item.color === "green" ? "border-green-300 bg-green-50" : "border-blue-200 bg-blue-50"}`}>
                    <div className="text-2xl">{item.icon}</div>
                    <div className="text-xl font-bold mt-1">{item.value}<span className="text-xs font-normal">{item.unit}</span></div>
                    <div className="text-xs text-gray-600 mt-1">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.detail}</div>
                    {i < 4 && <div className="text-lg text-gray-300 mt-1">→</div>}
                  </div>
                ))}
              </div>
            </Card>

            {/* 三大铁律 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card title="🛡️ 生命至上铁律">
                <p className="text-xs text-gray-600 mb-2">疏散优先于灭火！应急逻辑必须将组织疏散置于核心。</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-blue-50 rounded p-2"><div className="text-lg font-bold text-blue-600">{em.avgConfirmTime || 0}s</div><div className="text-xs text-gray-500">平均确认</div></div>
                  <div className="bg-green-50 rounded p-2"><div className="text-lg font-bold text-green-600">{em.avgResponseTime || 0}s</div><div className="text-xs text-gray-500">平均处置</div></div>
                  <div className={`rounded p-2 ${(em.evacuationViolations || 0) === 0 ? "bg-green-50" : "bg-red-50"}`}>
                    <div className={`text-lg font-bold ${(em.evacuationViolations || 0) === 0 ? "text-green-600" : "text-red-600"}`}>{em.evacuationViolations || 0}</div>
                    <div className="text-xs text-gray-500">疏散违规</div>
                  </div>
                </div>
              </Card>

              <Card title="🏗️ 物理底座铁律">
                <p className="text-xs text-gray-600 mb-2">拒绝悬浮的智慧！管理逻辑锚定建筑防火技术标准。</p>
                <div className="grid grid-cols-5 gap-1">
                  {(fc.physicalBase?.functionalSystems || []).map((s: any) => (
                    <div key={s.name} className={`text-center p-1 rounded text-xs ${s.status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      <div className="text-lg">{s.status ? "🟢" : "🔴"}</div>
                      <div className="font-medium">{s.name}</div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="🌱 文化铸魂铁律">
                <p className="text-xs text-gray-600 mb-2">告别被动合规！通过数据抓取孵化主动安全文化。</p>
                <div className="space-y-2">
                  <div><div className="flex justify-between text-xs mb-0.5"><span>主动上报率</span><span>{ct.compositeIndices?.length ? Math.round((ct.compositeIndices?.[ct.compositeIndices.length-1] || 0) * 0.65) : 0}%</span></div><ProgressBar value={ct.compositeIndices?.length ? (ct.compositeIndices[ct.compositeIndices.length-1] || 0) * 65 : 0} color="blue" /></div>
                  <div><div className="flex justify-between text-xs mb-0.5"><span>非安保自查率</span><span>{ct.compositeIndices?.length ? Math.round((ct.compositeIndices?.[ct.compositeIndices.length-1] || 0) * 42) : 0}%</span></div><ProgressBar value={ct.compositeIndices?.length ? (ct.compositeIndices[ct.compositeIndices.length-1] || 0) * 42 : 0} color="green" /></div>
                  <div><div className="flex justify-between text-xs mb-0.5"><span>综合文化指数</span><span>{ct.compositeIndices?.length ? ct.compositeIndices[ct.compositeIndices.length-1] : 0}%</span></div><ProgressBar value={ct.compositeIndices?.length ? ct.compositeIndices[ct.compositeIndices.length-1] || 0 : 0} color="purple" /></div>
                </div>
              </Card>
            </div>

            {/* 核心统计 */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              <Stat label="部门" value={ov.deptCount || 0} color="text-blue-600" />
              <Stat label="制度" value={ov.regCount || 0} color="text-indigo-600" />
              <Stat label="规程" value={ov.procCount || 0} color="text-purple-600" />
              <Stat label="重点部位" value={ov.areaCount || 0} color="text-orange-600" />
              <Stat label="检查项" value={ov.itemCount || 0} color="text-teal-600" />
              <Stat label="合格率" value={ov.passRate || 0} unit="%" color="text-green-600" />
              <Stat label="整改率" value={ov.rectifyRate || 0} unit="%" color="text-emerald-600" />
            </div>

            {/* 安全文化趋势演进图 */}
            <Card title="📊 安全文化趋势演进图">
              {(ct.periods || []).length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-end gap-2 h-40 pt-4">
                    {(ct.compositeIndices || []).map((v: number, i: number) => (
                      <div key={i} className="flex-1 flex flex-col items-center">
                        <div className="text-xs font-bold text-purple-700 mb-1">{v}%</div>
                        <div className="w-full bg-purple-500 rounded-t" style={{ height: `${Math.max(v, 5)}%` }}></div>
                        <div className="text-xs text-gray-500 mt-1 whitespace-nowrap">{(ct.periods || [])[i]?.slice(2) || ""}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center gap-4 text-xs">
                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-purple-500 rounded"></span>综合文化指数</span>
                    <span className="text-gray-500">趋势: {ct.trend || "-"}</span>
                  </div>
                </div>
              ) : <p className="text-sm text-gray-500">暂无文化指数数据</p>}
            </Card>

            {/* 隐患溯源+耦合预警 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title="🔍 隐患溯源归因">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span>隐患总数</span><span className="font-bold text-red-600">{ht.totalHazards || 0}</span></div>
                  <div className="flex justify-between text-sm"><span>未整改</span><span className="font-bold text-yellow-600">{ht.unrectified || 0}</span></div>
                  <div className="flex justify-between text-sm"><span>最高风险部门</span><span className="font-bold">{ht.topRiskDept || "-"}</span></div>
                </div>
              </Card>
              <Card title="⚠️ 耦合预警状态">
                <div className="text-center p-4">
                  <div className={`text-4xl font-bold ${coup.couplingLevel === "高耦合" ? "text-red-600" : coup.couplingLevel === "中耦合" ? "text-yellow-600" : "text-green-600"}`}>
                    {coup.couplingLevel === "无耦合" ? "✅ 安全" : coup.couplingLevel || "分析中..."}
                  </div>
                  <div className="text-sm text-gray-600 mt-2">{coup.blockCommand || ""}</div>
                  {(coup.activeCategories || []).length > 0 && <div className="mt-2 flex justify-center gap-2">{coup.activeCategories.map((c: string) => <Badge key={c} text={c} color="red" />)}</div>}
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ═══════ 单位信息 ═══════ */}
        {tab === "unit" && (
          <div className="space-y-4">
            <Card title="单位基本信息">
              {(data["unit-info"] || []).map((u: any) => (
                <div key={u.id} className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><span className="text-xs text-gray-500">单位名称</span><div className="font-medium">{u.unitName}</div></div>
                  <div><span className="text-xs text-gray-500">类别</span><div>{u.unitCategory}</div></div>
                  <div><span className="text-xs text-gray-500">地址</span><div>{u.unitAddress}</div></div>
                  <div><span className="text-xs text-gray-500">法定代表人</span><div>{u.legalPerson}</div></div>
                  <div><span className="text-xs text-gray-500">消防安全管理人</span><div>{u.fireOfficer}</div></div>
                  <div><span className="text-xs text-gray-500">消防等级</span><div>{u.fireLevel}</div></div>
                </div>
              ))}
            </Card>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title={`建筑（${(data["unit-info"]?.[0]?.buildings || []).length}栋）`}>
                <DataTable headers={["名称","层数","面积","耐火等级"]}
                  rows={(data["unit-info"]?.[0]?.buildings || []).map((b: any) => [b.name, b.floors, b.area+"m²", b.fireRating || "-"])} />
              </Card>
              <Card title={`消防设施（${(data["unit-info"]?.[0]?.fireFacilities || []).length}类）`}>
                <DataTable headers={["名称","功能体系","位置","状态","一用一备"]}
                  rows={(data["unit-info"]?.[0]?.fireFacilities || []).map((f: any) => [f.name, f.functionalSystem, f.location || "-", f.status, f.hasBackup ? "✅" : "❌"])} />
              </Card>
            </div>
          </div>
        )}

        {/* ═══════ 组织与职责 ═══════ */}
        {tab === "dept" && (
          <div className="space-y-4">
            <Card title="👥 组织架构与职责管理">
              <div className="mb-4 p-3 bg-blue-50 rounded border border-blue-200">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💡</span>
                  <span className="text-sm text-blue-800">
                    组织架构明确各部门职责分工，岗位职责明确各岗位消防安全责任。点击展开查看详细信息。
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <Stat label="部门总数" value={(data.departments || []).length} color="text-blue-600" />
                <Stat label="岗位总数" value={(data.personnel || []).length} color="text-green-600" />
                <Stat label="专职消防员" value={(data.personnel || []).filter((p: any) => p.isFullTime).length} color="text-red-600" />
                <Stat label="持证人员" value={(data.personnel || []).filter((p: any) => p.hasCertificate).length} color="text-purple-600" />
              </div>

              <div className="space-y-3">
                {(data.departments || []).map((d: any) => (
                  <div key={d.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                      onClick={() => {
                        const el = document.getElementById(`dept-${d.id}`);
                        if (el) el.classList.toggle("hidden");
                      }}>
                      <div className="flex items-center gap-3">
                        <Badge text={d.code} color="blue" />
                        <span className="font-bold text-gray-800">{d.name}</span>
                        {d.parentId && <span className="text-xs text-gray-500">（隶属于上级部门）</span>}
                      </div>
                      <div className="text-gray-400">
                        <span className="text-sm">职责:{d.responsibilities?.length || 0} | 岗位:{d.positions?.length || 0}</span>
                        <span className="ml-2">▼</span>
                      </div>
                    </div>

                    <div id={`dept-${d.id}`} className="hidden">
                      <div className="p-4 bg-white border-t">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm font-medium text-gray-700 mb-2">📋 岗位职责</div>
                            <div className="space-y-2">
                              {(d.responsibilities || []).map((r: any) => (
                                <div key={r.id} className="border-l-3 border-blue-400 bg-gray-50 p-2">
                                  <div className="text-xs font-bold text-blue-600">{r.positionName || "未命名岗位"}</div>
                                  <div className="text-xs text-gray-600 mt-1">{r.content}</div>
                                </div>
                              ))}
                              {(!d.responsibilities || d.responsibilities.length === 0) && (
                                <p className="text-xs text-gray-400">暂无职责配置</p>
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="text-sm font-medium text-gray-700 mb-2">👤 岗位配置</div>
                            <div className="space-y-2">
                              {(d.positions || []).map((pos: any) => (
                                <div key={pos.id} className="bg-gray-50 p-2 rounded">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-gray-800">{pos.title}</span>
                                    {pos.certRequired === "是" && <Badge text="需持证" color="yellow" />}
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1">{pos.dutyDesc || "暂无描述"}</div>
                                </div>
                              ))}
                              {(!d.positions || d.positions.length === 0) && (
                                <p className="text-xs text-gray-400">暂无岗位配置</p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t">
                          <div className="text-sm font-medium text-gray-700 mb-2">👥 部门人员</div>
                          <div className="flex flex-wrap gap-2">
                            {((data.personnel || []).filter((p: any) => p.departmentId === d.id)).map((p: any) => (
                              <div key={p.id} className="bg-blue-50 px-3 py-1 rounded text-xs">
                                {p.name}
                                {p.isFullTime && <span className="text-blue-600 ml-1">★</span>}
                              </div>
                            ))}
                            {((data.personnel || []).filter((p: any) => p.departmentId === d.id)).length === 0 && (
                              <span className="text-xs text-gray-400">暂无人员</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="📋 人员信息">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">姓名</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">部门</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">职位</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">类型</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">专职</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">持证</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(data.personnel || []).map((p: any) => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-700">{p.name}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{p.department?.name || "-"}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{p.position}</td>
                        <td className="px-4 py-2"><Badge text={p.personType} color="blue" /></td>
                        <td className="px-4 py-2">{p.isFullTime ? "✅" : "❌"}</td>
                        <td className="px-4 py-2">{p.hasCertificate ? "✅" : "❌"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* ═══════ 制度规程 ═══════ */}
        {tab === "regulation" && (
          <div className="space-y-4">
            {(data["management-modules"] || []).map((m: any) => (
              <Card key={m.id} title={`${m.code} ${m.name}（权重${m.weight * 100}%，${m.regulations?.length || 0}项制度）`}>
                {(m.regulations || []).map((r: any) => (
                  <div key={r.id} className="mb-3 border-l-2 border-blue-300 pl-3">
                    <div className="font-medium text-sm">{r.code} {r.name}</div>
                    {(r.procedures || []).length > 0 ? (
                      <div className="ml-4 mt-1">
                        {(r.procedures || []).map((proc: any) => (
                          <div key={proc.id} className="text-xs text-gray-600 mb-1">
                            <Badge text={proc.type || "规程"} color="blue" /> {proc.name}
                            {proc.applicableStandard && <span className="text-gray-400 ml-1">({proc.applicableStandard})</span>}
                            {(proc.records || []).map((rec: any) => (
                              <span key={rec.id} className="ml-2 text-gray-400">→ {rec.name}</span>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : <div className="text-xs text-gray-400 ml-4">（待补充规程）</div>}
                  </div>
                ))}
              </Card>
            ))}
          </div>
        )}

        {/* ═══════ 重点部位 ═══════ */}
        {tab === "area" && (
          <Card title="重点部位台账（9个部位）">
            <DataTable headers={["编码","名称","责任部门","火灾风险","三件套"]}
              rows={(data["key-areas"] || []).map((a: any) => [
                a.code, a.name, a.responsibleDept?.name || "-",
                <Badge key={`r${a.id}`} text={a.fireRiskLevel} color={a.fireRiskLevel === "一级" ? "red" : "yellow"} />,
                a.threeInOneComplete ? <Badge key={`t${a.id}`} text="完整" color="green" /> : <Badge key={`t${a.id}`} text="不完整" color="red" />
              ])} />
          </Card>
        )}

        {/* ═══════ 日常巡查 ═══════ */}
        {tab === "patrol" && (
          <div className="space-y-4">
            <Card title="📋 日常巡查导引（按重点部位分组）">
              <div className="mb-4 p-3 bg-blue-50 rounded border border-blue-200">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💡</span>
                  <span className="text-sm text-blue-800">
                    日常巡查应针对各重点部位的特点，按照"三件套"要求进行全面检查。点击每个部位可展开详细检查要点。
                  </span>
                </div>
              </div>

              {(data["key-areas"] || []).length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">加载中...</p>
              ) : (
                (data["key-areas"] || []).map((area: any) => {
                  const patrolItems = (data["daily-patrol-items"]?.items || []).filter(
                    (item: any) => item.keyAreaId === area.id
                  );
                  return (
                    <div key={area.id} className="border border-gray-200 rounded-lg mb-4 overflow-hidden">
                      <div className="bg-gray-50 px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                        onClick={() => {
                          const el = document.getElementById(`patrol-${area.id}`);
                          if (el) el.classList.toggle("hidden");
                        }}>
                        <div className="flex items-center gap-3">
                          <span className="text-xl">🔥</span>
                          <div>
                            <div className="font-bold text-gray-800">{area.code} {area.name}</div>
                            <div className="text-xs text-gray-500">
                              责任部门：{area.responsibleDept?.name || "-"} | 
                              风险等级：<Badge text={area.fireRiskLevel} color={area.fireRiskLevel === "一级" ? "red" : "yellow"} /> |
                              三件套：{area.threeInOneComplete ? "✅完整" : "❌不完整"}
                            </div>
                          </div>
                        </div>
                        <div className="text-gray-400">
                          <span className="text-sm">{patrolItems.length}项检查要点</span>
                          <span className="ml-2">▼</span>
                        </div>
                      </div>

                      <div id={`patrol-${area.id}`} className="hidden">
                        <div className="p-4 bg-white border-t">
                          {area.description && (
                            <div className="mb-4 p-3 bg-yellow-50 rounded border border-yellow-200">
                              <div className="text-sm font-medium text-yellow-800 mb-1">📍 部位说明</div>
                              <div className="text-xs text-yellow-700">{area.description}</div>
                            </div>
                          )}

                          <div className="mb-3">
                            <div className="text-sm font-medium text-gray-700 mb-2">
                              📝 检查要点（共{patrolItems.length}项）
                            </div>
                            <div className="space-y-2">
                              {patrolItems.length === 0 ? (
                                <p className="text-xs text-gray-400 text-center py-4">暂无检查项，可在管理后台添加</p>
                              ) : (
                                patrolItems.map((item: any, index: number) => (
                                  <div key={item.id} className="border-l-4 border-blue-400 bg-gray-50 p-3">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded">
                                            {index + 1}
                                          </span>
                                          <span className="text-sm font-medium text-gray-800">{item.content}</span>
                                          {item.category && (
                                            <Badge text={item.category} color="blue" />
                                          )}
                                        </div>
                                        {item.standard && (
                                          <div className="mt-2 ml-6">
                                            <div className="text-xs text-gray-500">检查标准：</div>
                                            <div className="text-xs text-gray-700 bg-white px-3 py-2 rounded border">
                                              {item.standard}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex gap-1">
                                        <button className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200">
                                          ✅ 合格
                                        </button>
                                        <button className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200">
                                          ❌ 不合格
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center justify-between">
                              <div className="text-xs text-gray-500">
                                上次巡查：{area.lastPatrolDate || "未记录"} | 
                                责任人：{area.patrolPersonnel?.name || "-"}
                              </div>
                              <button className="bg-blue-600 text-white text-xs px-4 py-2 rounded hover:bg-blue-700">
                                开始巡查
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </Card>

            <Card title="📊 巡查统计">
              <div className="grid grid-cols-4 gap-4">
                <Stat label="重点部位数" value={(data["key-areas"] || []).length} color="text-blue-600" />
                <Stat label="检查项总数" value={(data["daily-patrol-items"]?.items || []).length} color="text-green-600" />
                <Stat label="今日已巡查" value={data["patrol-stats"]?.todayCompleted || 0} color="text-purple-600" />
                <Stat label="待整改项" value={data["patrol-stats"]?.pendingRectify || 0} color="text-red-600" />
              </div>
            </Card>
          </div>
        )}

        {/* ═══════ 月度检查 ═══════ */}
        {tab === "inspection" && (
          <div className="space-y-4">
            <Card title="📋 月度检查导引">
              <div className="mb-4 p-3 bg-blue-50 rounded border border-blue-200">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💡</span>
                  <span className="text-sm text-blue-800">
                    月度检查应全面覆盖重点部位、消防设施和部门职责，发现隐患及时整改。点击展开详细检查内容。
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                {Object.entries(data["monthly-inspections"]?.byType || {}).map(([type, stat]: [string, any]) => (
                  <div key={type} className={`border-2 rounded-lg p-4 ${stat.unqualified > 0 ? "border-red-300 bg-red-50" : "border-green-300 bg-green-50"}`}>
                    <div className="font-bold text-sm mb-2">
                      {type === "key_area" ? "🏛️ 重点部位" : type === "fire_facility" ? "🔥 消防设施" : "👥 部门职责"}
                    </div>
                    <div className="text-2xl font-bold text-gray-800">{stat.total}项</div>
                    <div className="flex gap-2 mt-1">
                      <span className="text-xs text-green-600">✓ {stat.qualified}合格</span>
                      <span className="text-xs text-red-600">✗ {stat.unqualified}不合格</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      合格率：{stat.total > 0 ? Math.round(stat.qualified / stat.total * 100) : 0}%
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                {(data["monthly-check-items"] || []).map((item: any) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                      onClick={() => {
                        const el = document.getElementById(`inspection-${item.id}`);
                        if (el) el.classList.toggle("hidden");
                      }}>
                      <div className="flex items-center gap-3">
                        <Badge text={item.type === "key_area" ? "重点部位" : item.type === "fire_facility" ? "消防设施" : "部门职责"} 
                          color={item.type === "key_area" ? "red" : item.type === "fire_facility" ? "orange" : "blue"} />
                        <span className="font-medium text-gray-800">{item.name}</span>
                      </div>
                      <div className="text-gray-400 text-sm">▼</div>
                    </div>

                    <div id={`inspection-${item.id}`} className="hidden">
                      <div className="p-4 bg-white border-t">
                        <div className="mb-3">
                          <div className="text-xs text-gray-500 mb-1">检查标准</div>
                          <div className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded">
                            {item.standard || "暂无标准"}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <input type="date" className="border rounded px-3 py-2 text-sm" />
                          <select className="border rounded px-3 py-2 text-sm">
                            <option value="">选择检查结果</option>
                            <option value="合格">✅ 合格</option>
                            <option value="不合格">❌ 不合格</option>
                          </select>
                          <button className="bg-blue-600 text-white text-xs px-4 py-2 rounded hover:bg-blue-700">
                            记录检查
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="📊 检查记录">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">年月</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">检查项</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">结果</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">隐患描述</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">整改措施</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">整改状态</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">检查人</th>
                      <th className="px-4 py-2 text-xs font-medium text-gray-600">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(data["monthly-inspections"]?.inspections || []).map((i: any) => (
                      <tr key={i.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-700">{i.yearMonth}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{i.checkItemId}</td>
                        <td className="px-4 py-2">
                          {i.result === "合格" ? <Badge text="合格" color="green" /> : <Badge text="不合格" color="red" />}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-700">{i.hazardDesc || "-"}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{i.rectifyMeasure || "-"}</td>
                        <td className="px-4 py-2">
                          <Badge text={i.rectifyStatus || "待整改"} color={i.rectifyStatus === "已整改" ? "green" : i.rectifyStatus === "整改中" ? "yellow" : "gray"} />
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-700">{i.inspector || "-"}</td>
                        <td className="px-4 py-2">
                          <button className="text-xs text-blue-600 hover:underline">编辑</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* ═══════ 风险预警 ═══════ */}
        {tab === "risk" && (
          <div className="space-y-4">
            <Card title="⚠️ 致灾因子耦合图谱">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {["起火源","可燃物","蔓延途径","伤亡陷阱"].map(cat => {
                  const items = (data["hazard-factors"]?.factors || []).filter((h: any) => h.category === cat);
                  const highCount = items.filter((h: any) => h.riskLevel === "高").length;
                  return <div key={cat} className={`border-2 rounded p-3 ${highCount > 0 ? "border-red-300 bg-red-50" : "border-gray-200"}`}>
                    <div className="font-bold text-sm mb-2">{cat}（{items.length}项）{highCount > 0 && <Badge text={`${highCount}项高危`} color="red" />}</div>
                    {items.map((h: any) => <div key={h.id} className="flex items-center gap-1 text-xs mb-1"><Badge text={h.riskLevel} color={h.riskLevel==="高"?"red":"yellow"} />{h.name}</div>)}
                  </div>;
                })}
              </div>
            </Card>
            <Card title="🚦 五大功能体系红绿灯">
              <div className="grid grid-cols-5 gap-3">
                {(fc.physicalBase?.functionalSystems || []).map((s: any) => (
                  <div key={s.name} className={`border-2 rounded-lg p-4 text-center ${s.status ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50"}`}>
                    <div className="text-3xl mb-2">{s.status ? "🟢" : "🔴"}</div>
                    <div className="font-bold text-sm">{s.name}</div>
                    <div className="text-xs text-gray-500 mt-1">{s.itemCount}类设施</div>
                    <div className="text-xs mt-1 font-medium">{s.status ? "防线正常" : "⚠️ 防线击穿"}</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="⏱️ 4分钟应急响应验证">
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="border rounded p-3 text-center"><div className="text-sm font-bold">1分钟确认</div><div className="text-xs text-gray-500">≤60秒</div></div>
                <div className="border rounded p-3 text-center"><div className="text-sm font-bold">3分钟处置</div><div className="text-xs text-gray-500">≤180秒</div></div>
                <div className="border-2 border-red-300 rounded p-3 text-center bg-red-50"><div className="text-sm font-bold text-red-700">🛡️ 疏散优先</div><div className="text-xs text-red-600">一票否决！</div></div>
              </div>
              <DataTable headers={["验证日期","类型","确认用时","处置用时","疏散优先","结果"]}
                rows={(data["emergency-verifies"]?.records || []).map((e: any) => [
                  new Date(e.verifyDate).toLocaleDateString("zh-CN"), e.verifyType,
                  `${e.confirmTime}s`, `${e.responseTime}s`,
                  e.evacuationFirst ? <Badge key={e.id} text="✅ 优先" color="green" /> : <Badge key={e.id} text="❌ 未优先" color="red" />,
                  e.passed ? <Badge key={`p${e.id}`} text="通过" color="green" /> : <Badge key={`f${e.id}`} text="0分" color="red" />
                ])} />
            </Card>
          </div>
        )}

        {/* ═══════ 年度评估 ═══════ */}
        {tab === "assessment" && (
          <div className="space-y-4">
            {(data["annual-assessment"]?.assessments || []).map((a: any) => (
              <Card key={a.id} title={`${a.assessYear}年度 - ${a.module?.name || ""}（权重${Math.round((a.moduleWeight || 0) * 100)}%）`}>
                <div className="grid grid-cols-4 gap-3 mb-3">
                  <Stat label="模块得分" value={a.moduleScore || 0} color="text-blue-600" />
                  <Stat label="加权得分" value={(a.weightedScore || 0).toFixed(1)} color="text-indigo-600" />
                  <Stat label="年度总分" value={(a.totalScore || 0).toFixed(1)} color="text-purple-600" />
                  <Stat label="评级" value={a.rating || "-"} color={a.rating === "优秀" ? "text-green-600" : a.rating === "良好" ? "text-blue-600" : "text-yellow-600"} />
                </div>
                <DataTable headers={["制度","满分","得分","得分率","评价方法","备注"]}
                  rows={(a.assessmentItems || []).map((item: any) => [
                    item.regulation?.name || "-", item.fullScore?.toFixed(1), item.score?.toFixed(1),
                    item.fullScore > 0 ? Math.round(item.score / item.fullScore * 100) + "%" : "-",
                    item.evalMethod || "-", item.remarks || "-"
                  ])} />
              </Card>
            ))}
          </div>
        )}

        {/* ═══════ 安全文化 ═══════ */}
        {tab === "culture" && (
          <div className="space-y-4">
            <Card title="📊 安全文化趋势演进图">
              {(ct.periods || []).length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-end gap-2 h-48 pt-4">
                    {(ct.compositeIndices || []).map((v: number, i: number) => (
                      <div key={i} className="flex-1 flex flex-col items-center">
                        <div className="text-xs font-bold text-purple-700 mb-1">{v}%</div>
                        <div className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t transition-all" style={{ height: `${Math.max(v, 5)}%` }}></div>
                        <div className="text-xs text-gray-500 mt-1 whitespace-nowrap">{(ct.periods || [])[i]?.slice(2) || ""}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center gap-4 text-xs">
                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-purple-500 rounded"></span>综合文化指数</span>
                    <span className="text-gray-500">趋势: {ct.trend || "-"}</span>
                  </div>
                </div>
              ) : <p className="text-sm text-gray-500">暂无数据</p>}
            </Card>
            <Card title="文化指数明细">
              <DataTable headers={["周期","主动上报率","非安保自查率","违章下降率","综合指数","趋势"]}
                rows={(data["culture-index"] || []).map((c: any) => [
                  c.yearMonth, (c.activeReportRate * 100).toFixed(0) + "%", (c.nonSecSelfCheckRate * 100).toFixed(0) + "%",
                  (c.violationDeclineRate * 100).toFixed(0) + "%", (c.compositeIndex * 100).toFixed(0) + "%",
                  <Badge key={c.id} text={c.trend} color={c.trend === "上升" ? "green" : "yellow"} />
                ])} />
            </Card>
          </div>
        )}

        {/* ═══════ 年度档案 ═══════ */}
        {tab === "archive" && (
          <div className="space-y-4">
            {["正卷","副卷"].map(vol => {
              const items = (data["archive-files"] || []).filter((a: any) => a.volumeType === vol);
              return <Card key={vol} title={`${vol}（${items.length}项）`}>
                <DataTable headers={["编号","档案名称"]}
                  rows={items.map((a: any) => [a.archiveNo, a.archiveName])} />
              </Card>;
            })}
          </div>
        )}

        {/* ═══════ 文件管理 ═══════ */}
        {tab === "documents" && (
          <div className="space-y-4">
            <Card title="📎 文件上传">
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <select id="docType" className="border rounded px-3 py-2 text-sm">
                    <option value="regulation">制度文件</option>
                    <option value="procedure">规程文件</option>
                    <option value="record">记录文件</option>
                    <option value="archive">档案文件</option>
                  </select>
                  <input type="text" id="docDescription" placeholder="文件描述" className="border rounded px-3 py-2 text-sm" />
                  <input type="text" id="uploadedBy" placeholder="上传人" className="border rounded px-3 py-2 text-sm" />
                </div>
                <div className="flex gap-2">
                  <input type="file" id="fileInput" accept=".pdf,.doc,.docx,.xls,.xlsx" className="flex-1 border rounded px-3 py-2 text-sm" />
                  <button onClick={async () => {
                    const fileInput = document.getElementById("fileInput") as HTMLInputElement;
                    const docType = (document.getElementById("docType") as HTMLSelectElement).value;
                    const description = (document.getElementById("docDescription") as HTMLInputElement).value;
                    const uploadedBy = (document.getElementById("uploadedBy") as HTMLInputElement).value;
                    
                    if (!fileInput.files?.[0]) {
                      alert("请选择文件");
                      return;
                    }
                    
                    const formData = new FormData();
                    formData.append("file", fileInput.files[0]);
                    formData.append("docType", docType);
                    formData.append("description", description);
                    formData.append("uploadedBy", uploadedBy);
                    
                    try {
                      const res = await fetch("/api/documents", { method: "POST", body: formData });
                      const json = await res.json();
                      if (json.success) {
                        alert("文件上传成功！");
                        api("documents");
                      } else {
                        alert("上传失败：" + json.error);
                      }
                    } catch (e: any) {
                      alert("上传失败：" + e.message);
                    }
                  }} className="bg-blue-600 text-white px-6 py-2 rounded text-sm hover:bg-blue-700">上传文件</button>
                </div>
                <p className="text-xs text-gray-500">支持格式：PDF、DOC、DOCX、XLS、XLSX，最大10MB</p>
              </div>
            </Card>
            
            <Card title="📁 文件列表">
              <DataTable headers={["文件名","类型","大小","上传时间","上传人","操作"]}
                rows={(data.documents?.files || []).map((f: any) => [
                  f.fileName,
                  <Badge key={`t${f.id}`} text={f.fileType?.toUpperCase()} color="blue" />,
                  f.fileSize ? `${(f.fileSize / 1024).toFixed(1)}KB` : "-",
                  new Date(f.uploadDate).toLocaleDateString("zh-CN"),
                  f.uploadedBy || "-",
                  <div key={`a${f.id}`} className="flex gap-1">
                    <button onClick={async () => {
                      window.open(`/api/documents/download/${f.id}`, "_blank");
                    }} className="text-blue-600 hover:underline text-xs">下载</button>
                    <button onClick={async () => {
                      if (confirm("确定删除此文件？")) {
                        await fetch(`/api/documents/download/${f.id}`, { method: "DELETE" });
                        api("documents");
                      }
                    }} className="text-red-600 hover:underline text-xs ml-2">删除</button>
                  </div>
                ])} />
            </Card>
          </div>
        )}

        {/* ═══════ 数据维护 ═══════ */}
        {tab === "dataentry" && (
          <div className="space-y-4">
            <Card title="💾 数据录入维护">
              <div className="space-y-3">
                <p className="text-sm text-gray-600">本模块提供数据录入、修改、删除功能，所有操作将被记录。</p>
                <div className="grid grid-cols-4 gap-3">
                  <select id="dataTable" className="border rounded px-3 py-2 text-sm">
                    <option value="regulation">制度管理</option>
                    <option value="procedure">规程管理</option>
                    <option value="record">记录管理</option>
                    <option value="personnel">人员管理</option>
                    <option value="keyArea">重点部位</option>
                    <option value="fireFacility">消防设施</option>
                  </select>
                  <button onClick={() => {
                    const table = (document.getElementById("dataTable") as HTMLSelectElement).value;
                    alert(`打开${table}数据录入界面`);
                  }} className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700">新增数据</button>
                  <button onClick={() => {
                    const table = (document.getElementById("dataTable") as HTMLSelectElement).value;
                    alert(`打开${table}数据编辑界面`);
                  }} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">编辑数据</button>
                  <button onClick={() => {
                    if (confirm("确定导出当前选中表的所有数据？")) {
                      alert("数据导出功能开发中...");
                    }
                  }} className="bg-purple-600 text-white px-4 py-2 rounded text-sm hover:bg-purple-700">导出数据</button>
                </div>
              </div>
            </Card>
            
            <Card title="📋 数据操作日志">
              <DataTable headers={["时间","操作人","表名","操作","IP地址","备注"]}
                rows={(data["data-entry-logs"]?.logs || []).slice(0, 20).map((log: any) => [
                  new Date(log.operateDate).toLocaleString("zh-CN"),
                  log.operator || "-",
                  log.tableName,
                  <Badge key={log.id} text={log.action === "create" ? "新增" : log.action === "update" ? "修改" : "删除"} 
                    color={log.action === "create" ? "green" : log.action === "update" ? "blue" : "red"} />,
                  log.ipAddress || "-",
                  log.remark || "-"
                ])} />
            </Card>
          </div>
        )}

        {/* ═══════ 质量校验 ═══════ */}
        {tab === "validate" && (
          <Card title="核心业务校验规则（V4.0）">
            <div className="mb-4 text-center p-4 bg-gray-50 rounded">
              <div className="text-3xl font-bold text-blue-600">{(data.validate?.passedRules || 0)}/{data.validate?.totalRules || 8}</div>
              <div className="text-sm text-gray-500">校验规则通过</div>
              {data.validate?.allPassed && <Badge text="全部通过" color="green" />}
            </div>
            <DataTable headers={["规则","结果","说明"]}
              rows={(data.validate?.results || []).map((r: any, i: number) => [
                r.rule,
                r.passed ? <Badge key={`p${i}`} text="✅ 通过" color="green" /> : <Badge key={`f${i}`} text="❌ 未通过" color="red" />,
                r.message
              ])} />
          </Card>
        )}
      </main>
    </div>
  );
}
