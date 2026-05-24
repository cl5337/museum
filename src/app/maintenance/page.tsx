"use client";
import { useState, useEffect } from "react";

const TABLE_CONFIG = {
  unitInfo: {
    title: "单位信息管理",
    api: "/api/unit-info",
    columns: ["单位名称", "类别", "地址", "法人", "消防主管", "等级"],
    fields: ["unitName", "unitCategory", "unitAddress", "legalPerson", "fireOfficer", "fireLevel"],
    types: { unitName: "text", unitCategory: "text", unitAddress: "text", legalPerson: "text", fireOfficer: "text", fireLevel: "select", contactPhone: "tel" },
    required: ["unitName", "unitCategory", "unitAddress"],
  },
  department: {
    title: "组织架构管理",
    api: "/api/departments",
    columns: ["部门编码", "部门名称", "上级部门"],
    fields: ["code", "name", "parentId"],
    types: { code: "text", name: "text", parentId: "number" },
    required: ["code", "name"],
  },
  personnel: {
    title: "人员信息管理",
    api: "/api/personnel",
    columns: ["姓名", "部门", "职位", "类型", "专职"],
    fields: ["name", "departmentId", "position", "personType", "isFullTime"],
    types: { name: "text", departmentId: "number", position: "text", personType: "text", isFullTime: "boolean" },
    required: ["name"],
  },
  dailyPatrolItem: {
    title: "日常巡查项目管理",
    api: "/api/daily-patrol-items",
    columns: ["重点部位", "类别", "检查内容", "检查标准"],
    fields: ["keyAreaId", "category", "content", "standard"],
    types: { keyAreaId: "number", category: "text", content: "textarea", standard: "text" },
    required: ["keyAreaId", "content"],
  },
  monthlyInspection: {
    title: "月度检查记录管理",
    api: "/api/monthly-inspections",
    columns: ["年月", "检查项", "结果", "检查人", "检查日期", "整改状态"],
    fields: ["yearMonth", "checkItemId", "result", "inspector", "inspectDate", "rectifyStatus"],
    types: { yearMonth: "text", checkItemId: "number", result: "select", inspector: "text", inspectDate: "date", rectifyStatus: "select" },
    required: ["yearMonth", "checkItemId", "result"],
  },
};

function Modal({ isOpen, onClose, title, fields, types, required, onSubmit, initialData = {} }: any) {
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="text-white hover:bg-blue-700 px-3 py-1 rounded">关闭</button>
        </div>
        <div className="p-6 space-y-4">
          {fields.map((field: string) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field}
                {required.includes(field) && <span className="text-red-500 ml-1">*</span>}
              </label>
              {types[field] === "textarea" ? (
                <textarea
                  value={formData[field] || ""}
                  onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                  rows={3}
                />
              ) : types[field] === "select" ? (
                <select
                  value={formData[field] || ""}
                  onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                >
                  <option value="">请选择</option>
                  {field === "result" && (
                    <>
                      <option value="合格">合格</option>
                      <option value="不合格">不合格</option>
                    </>
                  )}
                  {field === "rectifyStatus" && (
                    <>
                      <option value="待整改">待整改</option>
                      <option value="整改中">整改中</option>
                      <option value="已整改">已整改</option>
                    </>
                  )}
                  {field === "fireLevel" && (
                    <>
                      <option value="一级">一级</option>
                      <option value="二级">二级</option>
                      <option value="三级">三级</option>
                    </>
                  )}
                </select>
              ) : types[field] === "boolean" ? (
                <input
                  type="checkbox"
                  checked={formData[field] || false}
                  onChange={(e) => setFormData({ ...formData, [field]: e.target.checked })}
                  className="w-4 h-4"
                />
              ) : (
                <input
                  type={types[field] || "text"}
                  value={formData[field] || ""}
                  onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                  className="w-full border rounded px-3 py-2 text-sm"
                />
              )}
            </div>
          ))}
        </div>
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-100">取消</button>
          <button
            onClick={() => onSubmit(formData)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DataMaintenance() {
  const [selectedTable, setSelectedTable] = useState("unitInfo");
  const [data, setData] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const config = TABLE_CONFIG[selectedTable as keyof typeof TABLE_CONFIG];

  useEffect(() => {
    loadData();
  }, [selectedTable]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch(config.api);
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error("加载数据失败", e);
    }
    setLoading(false);
  };

  const handleCreate = () => {
    setEditData({});
    setIsModalOpen(true);
  };

  const handleEdit = (record: any) => {
    setEditData(record);
    setIsModalOpen(true);
  };

  const handleSubmit = async (formData: any) => {
    try {
      const method = editData.id ? "PUT" : "POST";
      const body = editData.id ? { ...formData, id: editData.id } : formData;
      
      const res = await fetch(config.api, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      
      if (res.ok) {
        setIsModalOpen(false);
        loadData();
      } else {
        alert("保存失败");
      }
    } catch (e) {
      console.error("保存失败", e);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定删除此记录？")) return;
    try {
      await fetch(`${config.api}?id=${id}`, { method: "DELETE" });
      loadData();
    } catch (e) {
      console.error("删除失败", e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">💾 数据维护管理</h1>
          <p className="text-gray-600 mt-1">维护单位信息、组织架构、日常巡查、月度检查等数据</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex gap-4 items-center mb-4">
            <label className="font-medium">选择数据表：</label>
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              className="border rounded px-4 py-2 flex-1"
            >
              {Object.entries(TABLE_CONFIG).map(([key, value]: [string, any]) => (
                <option key={key} value={key}>{value.title}</option>
              ))}
            </select>
            <button onClick={handleCreate} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
              + 新增
            </button>
            <button onClick={loadData} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              刷新
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-bold">{config.title}</h2>
            <p className="text-sm text-gray-500">共 {data.length} 条记录</p>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">加载中...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {config.columns.map((col) => (
                      <th key={col} className="px-4 py-3 text-left text-sm font-medium text-gray-600">{col}</th>
                    ))}
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.map((item, index) => (
                    <tr key={item.id || index} className="hover:bg-gray-50">
                      {config.fields.map((field) => (
                        <td key={field} className="px-4 py-3 text-sm text-gray-700">
                          {item[field]?.toString() || "-"}
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-blue-600 hover:underline text-sm mr-3"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:underline text-sm"
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.length === 0 && (
                <div className="p-8 text-center text-gray-500">暂无数据</div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editData.id ? "编辑" : "新增"}
        fields={config.fields}
        types={config.types}
        required={config.required}
        onSubmit={handleSubmit}
        initialData={editData}
      />
    </div>
  );
}
