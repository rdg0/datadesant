import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Loader2 } from "lucide-react";
import { useState, useCallback } from "react";

interface UploadInterfaceProps {
  onAnalyze: (reviews: string[]) => void;
  isAnalyzing: boolean;
}

export default function UploadInterface({ onAnalyze, isAnalyzing }: UploadInterfaceProps) {
  const [dragActive, setDragActive] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    const textFiles = files.filter(file => 
      file.type === 'text/plain' || file.name.endsWith('.csv') || file.name.endsWith('.txt')
    );
    
    if (textFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...textFiles]);
      console.log(`Uploaded ${textFiles.length} файл(ов)`);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
    console.log(`Selected ${files.length} файл(ов)`);
  };

  const handleAnalyze = () => {
    const reviews = [];
    
    if (textInput.trim()) {
      // Split by line breaks for multiple reviews
      const textReviews = textInput.trim().split('\n').filter(line => line.trim());
      reviews.push(...textReviews);
    }

    if (uploadedFiles.length > 0) {
      // Mock file content reading - in real app would parse CSV/TXT files
      reviews.push(`Файл: ${uploadedFiles[0].name} - Пример отзыва из файла`);
    }

    if (reviews.length > 0) {
      onAnalyze(reviews);
    } else {
      console.log('No reviews to analyze');
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-primary" />
          Загрузка отзывов для анализа
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Drag and drop area */}
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          data-testid="drop-zone"
        >
          <input
            type="file"
            multiple
            accept=".txt,.csv"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            data-testid="input-file-upload"
          />
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-full bg-primary/10 p-3">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">
                Перетащите файлы сюда или нажмите для выбора
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Поддерживаются форматы: .txt, .csv
              </p>
            </div>
          </div>
        </div>

        {/* Uploaded files */}
        {uploadedFiles.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Загруженные файлы:</p>
            {uploadedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{file.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                  data-testid={`button-remove-file-${index}`}
                >
                  ✕
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Text input */}
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Или введите отзывы вручную:
          </label>
          <Textarea
            placeholder="Введите отзывы клиентов (каждый с новой строки)..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="min-h-[120px] resize-none"
            data-testid="textarea-manual-input"
          />
        </div>

        {/* Analyze button */}
        <Button
          onClick={handleAnalyze}
          disabled={isAnalyzing || (!textInput.trim() && uploadedFiles.length === 0)}
          className="w-full"
          data-testid="button-analyze"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Анализируется...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Анализировать отзывы
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}