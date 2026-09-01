import fs from "fs";
import { PDFParse } from "pdf-parse";

const extractText = async (fileBufferOrPath) => {
  const buffer = Buffer.isBuffer(fileBufferOrPath)
    ? fileBufferOrPath
    : fs.readFileSync(fileBufferOrPath);

  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    if (typeof parser.destroy === "function") {
      await parser.destroy();
    }
  }
};

export default extractText;
