import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export class FileService {
  async extractTextFromPDF(buffer: Buffer): Promise<string> {
    try {
      const data = await pdf(buffer);
      return data.text;
    } catch (error) {
      console.error('PDF extraction error:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }

  async extractTextFromDOCX(buffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } catch (error) {
      console.error('DOCX extraction error:', error);
      throw new Error('Failed to extract text from DOCX');
    }
  }

  async extractTextFromFile(buffer: Buffer, filename: string): Promise<string> {
    const ext = filename.toLowerCase().split('.').pop();

    switch (ext) {
      case 'pdf':
        return this.extractTextFromPDF(buffer);
      case 'docx':
      case 'doc':
        return this.extractTextFromDOCX(buffer);
      case 'txt':
        return buffer.toString('utf-8');
      default:
        throw new Error(`Unsupported file type: ${ext}`);
    }
  }
}

export default new FileService();
