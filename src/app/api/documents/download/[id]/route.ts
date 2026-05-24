import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readFile, stat } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fileId = parseInt(id);

    if (isNaN(fileId)) {
      return NextResponse.json({ error: "无效的文件ID" }, { status: 400 });
    }

    const documentFile = await prisma.documentFile.findUnique({
      where: { id: fileId },
    });

    if (!documentFile) {
      return NextResponse.json({ error: "文件不存在" }, { status: 404 });
    }

    if (documentFile.status !== "active") {
      return NextResponse.json({ error: "文件已删除或归档" }, { status: 410 });
    }

    const filePath = path.join(UPLOAD_DIR, documentFile.storedName);

    if (!existsSync(filePath)) {
      return NextResponse.json({ error: "文件不存在于服务器" }, { status: 404 });
    }

    await prisma.documentFile.update({
      where: { id: fileId },
      data: { downloadCount: { increment: 1 } },
    });

    const fileBuffer = await readFile(filePath);

    const contentType = documentFile.mimeType || "application/octet-stream";
    const headers = new Headers();
    headers.set("Content-Type", contentType);
    headers.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(documentFile.fileName)}`);
    headers.set("Content-Length", documentFile.fileSize.toString());

    return new NextResponse(fileBuffer, {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error("文件下载错误:", error);
    return NextResponse.json({ error: error.message || "文件下载失败" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fileId = parseInt(id);

    if (isNaN(fileId)) {
      return NextResponse.json({ error: "无效的文件ID" }, { status: 400 });
    }

    const documentFile = await prisma.documentFile.update({
      where: { id: fileId },
      data: { status: "deleted" },
    });

    return NextResponse.json({
      success: true,
      message: "文件已删除",
    });
  } catch (error: any) {
    console.error("文件删除错误:", error);
    return NextResponse.json({ error: error.message || "文件删除失败" }, { status: 500 });
  }
}
