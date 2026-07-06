import React, { useRef, useEffect } from "react";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  className,
  error,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef(value);

  // Synchronize incoming value changes (e.g. form resets)
  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || "";
      lastHtmlRef.current = value;
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      if (html !== lastHtmlRef.current) {
        lastHtmlRef.current = html;
        // Avoid returning empty paragraph structures if empty
        onChange(html === "<br>" || html === "" ? "" : html);
      }
    }
  };

  const execCommand = (command: string, val: string = "") => {
    document.execCommand(command, false, val);
    handleInput();
  };

  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border border-border/60 overflow-hidden bg-background focus-within:ring-1 focus-within:ring-primary focus-within:border-primary/80 transition-all",
        error && "border-destructive! focus-within:ring-destructive!",
        className
      )}
    >
      {/* Editor Toolbar */}
      <div className="flex items-center gap-1 bg-muted/20 px-2 py-1.5 border-b border-border/50 shrink-0 select-none">
        <button
          type="button"
          onClick={() => execCommand("bold")}
          className="h-7 w-7 rounded-lg hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          title="Bold"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCommand("italic")}
          className="h-7 w-7 rounded-lg hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          title="Italic"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <div className="w-[1px] h-4 bg-border/80 mx-1" />
        <button
          type="button"
          onClick={() => execCommand("insertUnorderedList")}
          className="h-7 w-7 rounded-lg hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          title="Bullet List"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => execCommand("insertOrderedList")}
          className="h-7 w-7 rounded-lg hover:bg-muted/80 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
          title="Numbered List"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Editor Area with Sleek Custom Scrollbar */}
      <ScrollArea className="max-h-[200px] w-full">
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          className="p-3.5 min-h-[120px] outline-hidden text-xs text-foreground leading-relaxed prose dark:prose-invert focus:outline-hidden"
          data-placeholder={placeholder}
        />
      </ScrollArea>
    </div>
  );
}
