import Editor from '@monaco-editor/react';
import { useState } from 'react';
import {
  CODE_EXAMPLES,
  DEFAULT_EXAMPLE,
  getExampleById,
  getDifficultyLabel,
} from '../../data/examples';
import { GameButton } from '../UI/GameButton';

interface CodeEditorProps {
  onRunCode: (code: string) => void;
  onCancelExecution?: () => void;
  isLoading?: boolean;
  isRunning?: boolean;
}

export function CodeEditor({
  onRunCode,
  onCancelExecution,
  isLoading,
  isRunning,
}: CodeEditorProps) {
  const [code, setCode] = useState(DEFAULT_EXAMPLE.code);
  const [selectedExampleId, setSelectedExampleId] = useState<string>(DEFAULT_EXAMPLE.id);

  const handleExampleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const exampleId = event.target.value;
    const example = getExampleById(exampleId);
    if (example) {
      setSelectedExampleId(exampleId);
      setCode(example.code);
    }
  };

  const handleResetCode = () => {
    const example = getExampleById(selectedExampleId);
    if (example) {
      setCode(example.code);
    }
  };

  const handleRunCode = () => {
    onRunCode(code);
  };

  const selectedExample = getExampleById(selectedExampleId);

  const beginnerExamples = CODE_EXAMPLES.filter((ex) => ex.difficulty === 'beginner');
  const intermediateExamples = CODE_EXAMPLES.filter((ex) => ex.difficulty === 'intermediate');
  const advancedExamples = CODE_EXAMPLES.filter((ex) => ex.difficulty === 'advanced');

  return (
    <div className="game-card h-full flex flex-col">
      {/* 헤더 */}
      <div className="game-card-header justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">💻</span>
          <span>Python 코드</span>
        </div>

        <div className="flex gap-2 items-center">
          {/* 예제 드롭다운 */}
          <select
            value={selectedExampleId}
            onChange={handleExampleChange}
            className="px-2 py-1 text-xs border-2 border-game-wood rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500 max-w-[140px]"
          >
            <optgroup label="🌱 기초">
              {beginnerExamples.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </optgroup>
            <optgroup label="🌿 중급">
              {intermediateExamples.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </optgroup>
            <optgroup label="🌳 고급">
              {advancedExamples.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </optgroup>
          </select>

          {/* 초기화 버튼 */}
          <button
            onClick={handleResetCode}
            className="px-2 py-1 text-xs bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            초기화
          </button>

          {/* 실행/중단 버튼 */}
          {isRunning ? (
            <GameButton variant="danger" size="sm" onClick={onCancelExecution}>
              ⏹ 중단
            </GameButton>
          ) : (
            <GameButton variant="success" size="sm" onClick={handleRunCode} disabled={isLoading}>
              {isLoading ? '⏳ 로딩...' : '▶ 실행'}
            </GameButton>
          )}
        </div>
      </div>

      {/* 예제 설명 */}
      {selectedExample && (
        <div className="px-4 py-2 bg-blue-50 border-b-2 border-amber-300 text-xs flex items-center gap-2">
          <span
            className={`font-bold px-2 py-0.5 rounded ${
              selectedExample.difficulty === 'beginner'
                ? 'bg-green-100 text-green-700'
                : selectedExample.difficulty === 'intermediate'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
            }`}
          >
            {getDifficultyLabel(selectedExample.difficulty)}
          </span>
          <span className="text-gray-600">{selectedExample.description}</span>
        </div>
      )}

      {/* 에디터 */}
      <div className="flex-1 min-h-0 border-t-2 border-amber-200">
        <Editor
          height="100%"
          defaultLanguage="python"
          value={code}
          onChange={(value) => setCode(value || '')}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
            padding: { top: 8 },
          }}
        />
      </div>
    </div>
  );
}
