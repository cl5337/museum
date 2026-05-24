import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function POST(request: NextRequest) {
  try {
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const docType = formData.get("docType") as string;
    const docId = formData.get("docId") ? parseInt(formData.get("docId") as string) : null;
    const description = formData.get("description") as string;
    const uploadedBy = formData.get("uploadedBy") as string;

    if (!file) {
      return NextResponse.json({ error: "未找到上传文件" }, { status: 400 });
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "不支持的文件类型，仅支持PDF、DOC、DOCX、XLS、XLSX格式" }, { status: 400 });
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: "文件大小不能超过10MB" }, { status: 400 });
    }

    const fileExt = file.name.split(".").pop()?.toLowerCase() || "bin";
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const storedName = `${timestamp}_${randomStr}.${fileExt}`;
    const filePath = path.join(UPLOAD_DIR, storedName);

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    const fileTypeMap: Record<string, string> = {
      "application/pdf": "pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
      "application/msword": "doc",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
      "application/vnd.ms-excel": "xls",
    };

    const documentFile = await prisma.documentFile.create({
      data: {
        docType: docType || "archive",
        docId,
        fileName: file.name,
        storedName,
        filePath: storedName,
        fileType: fileTypeMap[file.type] || fileExt,
        fileSize: file.size,
        mimeType: file.type,
        description,
        uploadedBy,
        uploadDate: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "文件上传成功",
      file: {
        id: documentFile.id,
        fileName: documentFile.fileName,
        fileType: documentFile.fileType,
        fileSize: documentFile.fileSize,
        uploadDate: documentFile.uploadDate,
      },
    });
  } catch (error: any) {
    console.error("文件上传错误:", error);
    return NextResponse.json({ error: error.message || "文件上传失败" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const docType = searchParams.get("docType");
    const docId = searchParams.get("docId");

    const where: any = { status: "active" };
    if (docType) where.docType = docType;
    if (docId) where.docId = parseInt(docId);

    const files = await prisma.documentFile.findMany({
      where,
      orderBy: { uploadDate: "desc" },
    });

    return NextResponse.json({ files });
  } catch (error: any) {
    console.error("获取文件列表错误:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
