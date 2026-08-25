import fs from "fs"
import pdfParse from "pdf-parse"

const extractText = async (filePath) => {
    const buffer = fs.readFileSync(filePath)
    const result = await pdfParse(buffer)
    return result.text
}

export default extractText
