import UploadInterface from '../UploadInterface';

export default function UploadInterfaceExample() {
  const handleAnalyze = (reviews: string[]) => {
    console.log('Analyzing reviews:', reviews);
  };

  return (
    <div className="p-4">
      <UploadInterface onAnalyze={handleAnalyze} isAnalyzing={false} />
    </div>
  );
}