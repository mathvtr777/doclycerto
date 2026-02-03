import { Link } from 'react-router-dom';
import { DocumentType } from '@/lib/documentTypes';
import { ArrowUpRight } from 'lucide-react';

interface DocumentCardProps {
  document: DocumentType;
  index: number;
}

const DocumentCard = ({ document, index }: DocumentCardProps) => {
  return (
    <Link
      to={`/document/${document.id}`}
      className="group relative block border border-border/50 bg-card p-7 transition-all duration-300 hover:border-foreground hover:shadow-[8px_8px_0px_0px_hsl(var(--foreground))] hover:-translate-x-1 hover:-translate-y-1"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold mb-3 text-foreground group-hover:underline underline-offset-4 decoration-2">
            {document.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {document.description}
          </p>
        </div>
        <div className="flex-shrink-0 w-12 h-12 border border-border flex items-center justify-center bg-secondary/50 group-hover:bg-foreground group-hover:text-background transition-all duration-300 group-hover:rotate-45">
          <ArrowUpRight className="w-5 h-5" />
        </div>
      </div>
      
      <div className="mt-5 flex items-center gap-3">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em] bg-secondary/50 px-2.5 py-1 border border-border/30">
          {document.fields.length} campos
        </span>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em] bg-secondary/50 px-2.5 py-1 border border-border/30">
          ~30 seg
        </span>
      </div>
    </Link>
  );
};

export default DocumentCard;
