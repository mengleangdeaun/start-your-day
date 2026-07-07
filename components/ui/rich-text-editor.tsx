import React, { useMemo, useEffect, useState, useRef, useCallback } from 'react';
import 'quill/dist/quill.snow.css';
// import '@/app/assets/css/quill.css';

interface CustomQuillEditorProps {
  label?: string;
  error?: string;
  required?: boolean;
  minHeight?: number;
  maxHeight?: number;
  variant?: 'default' | 'compact' | 'minimal' | 'seamless' | 'minimal-border';
  showToolbar?: boolean;
  className?: string;
  insideCard?: boolean;
  wrapperClassName?: string;
  toolbarSize?: 'small' | 'medium' | 'large';
  showCharacterCount?: boolean;
  maxCharacters?: number;
  value?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
}

const CustomQuillEditor = React.forwardRef<any, CustomQuillEditorProps>(
  ({ 
    label, 
    error, 
    required, 
    minHeight = 0,
    maxHeight,
    variant = 'default',
    showToolbar = true,
    insideCard = false,
    toolbarSize = 'medium',
    showCharacterCount = true,
    maxCharacters,
    className,
    wrapperClassName,
    value = '',
    placeholder,
    onChange,
    onBlur,
    ...props 
  }, ref) => {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [charCount, setCharCount] = useState(0);
    
    const editorRef = useRef<HTMLDivElement>(null);
    const quillInstanceRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    
    // Calculate character count
    useEffect(() => {
      if (!value) {
        setCharCount(0);
        return;
      }
      
      // Strip HTML tags and calculate length
      const text = String(value)
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/&nbsp;/g, ' ') // Replace non-breaking spaces
        .replace(/\s+/g, ' ') // Collapse multiple spaces
        .trim();
      
      setCharCount(text.length);
    }, [value]);
    
    // Dark mode detection
    useEffect(() => {
      setIsMounted(true);
      
      const checkDarkMode = () => {
        if (document.documentElement.classList.contains('dark')) {
          setIsDarkMode(true);
          return;
        }
        
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setIsDarkMode(prefersDark);
      };
      
      checkDarkMode();
      
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => checkDarkMode();
      
      mediaQuery.addEventListener('change', handleChange);
      
      const observer = new MutationObserver(checkDarkMode);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      });
      
      return () => {
        mediaQuery.removeEventListener('change', handleChange);
        observer.disconnect();
      };
    }, []);
    
    // Enhanced modules configuration
    const modules = useMemo(() => ({
      toolbar: showToolbar ? {
        container: [
          [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
          [{ 'script': 'sub'}, { 'script': 'super' }],
          [{ 'indent': '-1'}, { 'indent': '+1' }],
          [{ 'direction': 'rtl' }],
          [{ 'color': [] }, { 'background': [] }],
          [{ 'align': [] }],
          ['blockquote', 'code-block'],
          ['link', 'image', 'video'],
          ['clean']
        ],
        handlers: {
          image: () => {
            const input = document.createElement('input');
            input.setAttribute('type', 'file');
            input.setAttribute('accept', 'image/*');
            input.click();
            
            input.onchange = async () => {
              if (input.files && input.files[0]) {
                const file = input.files[0];
                const editor = quillInstanceRef.current;
                if (editor) {
                  const range = editor.getSelection();
                  editor.insertEmbed(range?.index || 0, 'image', 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
                }
              }
            };
          }
        }
      } : false,
      clipboard: {
        matchVisual: false,
      },
      history: {
        delay: 1000,
        maxStack: 100,
        userOnly: true
      },
      keyboard: {
        bindings: {
          tab: {
            key: 9,
            handler: function() {
              return true; // Allow tab to work normally
            }
          }
        }
      }
    }), [showToolbar]);

    const formats = [
      'header', 'font', 'size',
      'bold', 'italic', 'underline', 'strike',
      'list', 'bullet', 'indent',
      'script', 'direction',
      'color', 'background', 'align',
      'link', 'image', 'video',
      'blockquote', 'code-block'
    ];

    // Initialize Quill client-side
    useEffect(() => {
      if (!isMounted || typeof window === 'undefined') return;

      const initQuill = async () => {
        const { default: Quill } = await import('quill');
        
        if (!editorRef.current || quillInstanceRef.current) return;

        const quill = new Quill(editorRef.current, {
          theme: 'snow',
          placeholder: placeholder || 'Details about responsibilities, company mission, and vacancy specifications...',
          modules: modules,
          formats: formats,
        });

        quillInstanceRef.current = quill;

        // Force enable editor
        quill.enable(true);

        // Set initial value
        if (value) {
          quill.root.innerHTML = value;
        }

        // Setup change handler
        quill.on('text-change', () => {
          const html = quill.root.innerHTML;
          if (onChange) {
            onChange(html === '<p><br></p>' ? '' : html);
          }
        });

        // Setup focus / blur handlers
        quill.on('selection-change', (range: any) => {
          if (range) {
            setIsFocused(true);
          } else {
            setIsFocused(false);
            if (onBlur) {
              onBlur();
            }
          }
        });

        // Expose helper methods to ref
        const handleExposedRef = {
          getEditor: () => quill,
          focus: () => quill.focus(),
        };

        if (ref) {
          if (typeof ref === 'function') {
            ref(handleExposedRef);
          } else {
            (ref as any).current = handleExposedRef;
          }
        }
      };

      initQuill();
    }, [isMounted]);

    // Sync value change from props (only if it differs from local state)
    useEffect(() => {
      const quill = quillInstanceRef.current;
      if (!quill) return;

      const currentHtml = quill.root.innerHTML;
      if (value !== currentHtml && value !== '<p><br></p>') {
        const selection = quill.getSelection();
        quill.root.innerHTML = value || '';
        if (selection) {
          quill.setSelection(selection);
        }
      }
    }, [value]);

    // Enhanced variant classes
    const getVariantClasses = () => {
      const baseClasses = ['custom-quill-editor'];
      
      if (insideCard) {
        baseClasses.push('inside-card');
      }
      
      switch (variant) {
        case 'compact':
          baseClasses.push('ql-compact');
          break;
        case 'minimal':
          baseClasses.push('ql-minimal');
          break;
        case 'seamless':
          baseClasses.push('seamless');
          break;
        case 'minimal-border':
          baseClasses.push('minimal-border');
          break;
        default:
          break;
      }
      
      if (error) {
        baseClasses.push('ql-error');
      }
      
      if (isFocused) {
        baseClasses.push('ql-focused');
      }
      
      switch (toolbarSize) {
        case 'large':
          baseClasses.push('ql-toolbar-large');
          break;
        case 'small':
          baseClasses.push('ql-toolbar-small');
          break;
        default:
          break;
      }
      
      return baseClasses.join(' ');
    };

    const getContainerClasses = () => {
      const classes = ['relative transition-all duration-200'];
      
      if (variant === 'seamless' || insideCard) {
        classes.push('seamless-container');
      } else if (variant === 'minimal') {
        classes.push('rounded-none border border-input/50 bg-transparent');
      } else if (variant === 'minimal-border') {
        classes.push('rounded-none border border-input/30 bg-transparent');
      } else {
        // default
        classes.push('rounded-none border border-input bg-background hover:border-input/80');
      }
      
      if (error) {
        classes.push('border-destructive');
      }
      
      return classes.join(' ');
    };

    // Character count color based on limit
    const getCharacterCountColor = () => {
      if (!maxCharacters) return 'text-muted-foreground';
      if (charCount > maxCharacters) return 'text-destructive font-semibold';
      if (charCount > maxCharacters * 0.9) return 'text-amber-600';
      return 'text-muted-foreground';
    };

    if (!isMounted) {
      return (
        <div className={`space-y-2 ${wrapperClassName || ''}`}>
          {label && (
            <label className="text-sm font-medium leading-none">
              {label}
              {required && <span className="text-destructive ml-1">*</span>}
            </label>
          )}
          <div 
            className={`rounded-none border border-input bg-background ${className || ''}`}
            style={{ 
              minHeight: `${Math.max(minHeight, 100)}px`,
              ...(maxHeight && { maxHeight: `${maxHeight}px` })
            }}
          >
            <div className="flex items-center justify-center h-full p-4 text-muted-foreground text-sm">
              <div className="animate-pulse" style={{ animationDuration: '3s' }}>Loading editor...</div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`space-y-2 w-full ${wrapperClassName || ''}`}>
        {label && (
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1">
              {label}
              {required && <span className="text-destructive">*</span>}
            </label>
            {showCharacterCount && value && maxCharacters && (
              <div className={`text-xs ${getCharacterCountColor()}`}>
                {charCount} / {maxCharacters}
              </div>
            )}
          </div>
        )}
        
        <div 
          ref={containerRef}
          className={`${getContainerClasses()} ${className || ''}`}
          data-theme={isDarkMode ? 'dark' : 'light'}
          data-variant={variant}
        >
          {/* Native Quill container */}
          <div 
            ref={editorRef} 
            className={getVariantClasses()}
            style={{ 
              minHeight: `${Math.max(minHeight, 100)}px`,
              ...(maxHeight && { maxHeight: `${maxHeight}px` }),
              width: '100%',
            }}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {error ? (
              <div className="flex items-center gap-2 text-sm font-medium text-destructive animate-in fade-in-50">
                <svg 
                  className="h-4 w-4 shrink-0" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                  />
                </svg>
                <span>{error}</span>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground opacity-60">
                Supports rich text formatting with images and links
              </div>
            )}
          </div>
          
          {showCharacterCount && value && !maxCharacters && (
            <div className={`text-xs ${getCharacterCountColor()} opacity-70`}>
              {charCount} characters
            </div>
          )}
        </div>
      </div>
    );
  }
);

CustomQuillEditor.displayName = 'CustomQuillEditor';

export { CustomQuillEditor };