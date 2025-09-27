import React, { useState, useEffect, useRef } from 'react';
// Removed Heroicons imports to fix icons issue

// Import Prism.js for syntax highlighting
let Prism = null;
let prismComponents = null;

// Try to load Prism.js
try {
  const prismModule = require('prismjs');
  
  // Load core
  Prism = prismModule;
  
  // Load additional components and languages
  require('prismjs/components/prism-javascript');
  require('prismjs/components/prism-typescript');
  require('prismjs/components/prism-python');
  require('prismjs/components/prism-java');
  require('prismjs/components/prism-cpp');
  require('prismjs/components/prism-csharp');
  require('prismjs/components/prism-php');
  require('prismjs/components/prism-ruby');
  require('prismjs/components/prism-go');
  require('prismjs/components/prism-rust');
  require('prismjs/components/prism-kotlin');
  require('prismjs/components/prism-swift');
  require('prismjs/components/prism-sql');
  require('prismjs/components/prism-bash');
  require('prismjs/components/prism-powershell');
  require('prismjs/components/prism-json');
  require('prismjs/components/prism-yaml');
  require('prismjs/components/prism-xml');
  require('prismjs/components/prism-css');
  require('prismjs/components/prism-scss');
  require('prismjs/components/prism-less');
  require('prismjs/components/prism-markdown');
  require('prismjs/components/prism-docker');
  require('prismjs/components/prism-jsx');
  require('prismjs/components/prism-tsx');
  
  prismComponents = true;
} catch (error) {
  console.log('Prism.js not available, falling back to basic highlighting:', error);
}

const LANGUAGE_MAP = {
  'js': 'javascript',
  'jsx': 'jsx',
  'ts': 'typescript',
  'tsx': 'tsx',
  'py': 'python',
  'rb': 'ruby',
  'php': 'php',
  'java': 'java',
  'c': 'c',
  'cpp': 'cpp',
  'c++': 'cpp',
  'cs': 'csharp',
  'csharp': 'csharp',
  'go': 'go',
  'rs': 'rust',
  'rust': 'rust',
  'kt': 'kotlin',
  'swift': 'swift',
  'sql': 'sql',
  'bash': 'bash',
  'sh': 'bash',
  'powershell': 'powershell',
  'ps1': 'powershell',
  'json': 'json',
  'yml': 'yaml',
  'yaml': 'yaml',
  'xml': 'xml',
  'html': 'markup',
  'css': 'css',
  'scss': 'scss',
  'less': 'less',
  'md': 'markdown',
  'dockerfile': 'docker',
  'text': 'none'
};

const LANGUAGE_ICONS = {
  'javascript': '🟨',
  'typescript': '🔷',
  'python': '🐍',
  'java': '☕',
  'cpp': '⚙️',
  'csharp': '💜',
  'php': '🐘',
  'ruby': '💎',
  'go': '🐹',
  'rust': '🦀',
  'kotlin': '🎯',
  'swift': '🍎',
  'sql': '🗄️',
  'bash': '🖥️',
  'powershell': '💻',
  'json': '📋',
  'yaml': '📝',
  'xml': '📄',
  'css': '🎨',
  'scss': '🎨',
  'markdown': '📖',
  'docker': '🐳',
  'jsx': '⚛️',
  'tsx': '⚛️'
};

const EnhancedCodeBlock = ({ code, language, filename, isDark, showLineNumbers = true, isExecutable = false }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [highlightedCode, setHighlightedCode] = useState('');
  const codeRef = useRef(null);

  const normalizedLanguage = LANGUAGE_MAP[language?.toLowerCase()] || language?.toLowerCase() || 'text';
  const languageIcon = LANGUAGE_ICONS[normalizedLanguage] || '📄';

  useEffect(() => {
    if (Prism && normalizedLanguage !== 'text' && normalizedLanguage !== 'none') {
      try {
        const grammar = Prism.languages[normalizedLanguage];
        if (grammar) {
          const highlighted = Prism.highlight(code, grammar, normalizedLanguage);
          setHighlightedCode(highlighted);
        } else {
          setHighlightedCode(code);
        }
      } catch (error) {
        console.log('Syntax highlighting failed:', error);
        setHighlightedCode(code);
      }
    } else {
      setHighlightedCode(code);
    }
  }, [code, normalizedLanguage]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `code.${normalizedLanguage}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const executeCode = () => {
    // This would be implemented for executable code
    console.log('Execute code:', code);
  };

  const shouldTruncate = code.split('\n').length > 20;
  const displayCode = isExpanded || !shouldTruncate ? code : code.split('\n').slice(0, 20).join('\n');

  return (
    <div className={`my-4 rounded-lg border overflow-hidden transition-all duration-200 shadow-sm ${
      isDark 
        ? 'bg-gray-900 border-gray-700 shadow-gray-900/50' 
        : 'bg-white border-gray-200 shadow-gray-100'
    }`}>
      {/* Code Header */}
      <div className={`flex items-center justify-between px-4 py-3 border-b ${
        isDark 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <div className="flex items-center gap-3">
          <span className="text-lg">{languageIcon}</span>
          <div>
            <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
              {language || 'text'}
            </span>
            {filename && (
              <span className={`text-xs ml-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {filename}
              </span>
            )}
          </div>
          {code.split('\n').length > 1 && (
            <span className={`text-xs px-2 py-1 rounded-full ${
              isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'
            }`}>
              {code.split('\n').length} lines
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {isExecutable && (
            <button
              onClick={executeCode}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded transition-all duration-200 ${
                isDark 
                  ? 'bg-green-700 hover:bg-green-600 text-white' 
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              <span className="text-xs">▶️</span>
              Run
            </button>
          )}
          
          <button
            onClick={downloadCode}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded transition-all duration-200 ${
              isDark 
                ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' 
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            <span className="text-xs">⬇️</span>
            Download
          </button>
          
          <button
            onClick={copyToClipboard}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded transition-all duration-200 ${
              isDark 
                ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' 
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
          >
            {copied ? (
              <>
                <span className="text-xs text-green-500">✅</span>
                Copied!
              </>
            ) : (
              <>
                <span className="text-xs">📋</span>
                Copy
              </>
            )}
          </button>
          
          {shouldTruncate && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs rounded transition-all duration-200 ${
                isDark 
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' 
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              {isExpanded ? (
                <>
                  <span className="text-xs">⬇️</span>
                  Collapse
                </>
              ) : (
                <>
                  <span className="text-xs">⬆️</span>
                  Expand
                </>
              )}
            </button>
          )}
        </div>
      </div>
      
      {/* Code Content */}
      <div className="relative">
        <div 
          ref={codeRef}
          className={`p-4 overflow-x-auto ${
            isDark ? 'bg-gray-900' : 'bg-gray-50'
          }`}
        >
          <pre className={`text-sm font-mono leading-relaxed ${
            isDark ? 'text-gray-100' : 'text-gray-800'
          }`}>
            {showLineNumbers && (
              <div className={`absolute left-0 top-0 px-3 py-4 select-none ${
                isDark ? 'text-gray-500' : 'text-gray-400'
              }`}>
                {displayCode.split('\n').map((_, index) => (
                  <div key={index} className="text-xs">
                    {index + 1}
                  </div>
                ))}
              </div>
            )}
            <code 
              className={`block ${showLineNumbers ? 'pl-12' : 'pl-0'}`}
              dangerouslySetInnerHTML={{ 
                __html: highlightedCode || displayCode 
              }}
            />
          </pre>
        </div>
        
        {shouldTruncate && !isExpanded && (
          <div className={`absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t ${
            isDark 
              ? 'from-gray-900 to-transparent' 
              : 'from-gray-50 to-transparent'
          }`} />
        )}
      </div>
    </div>
  );
};

export default EnhancedCodeBlock;
