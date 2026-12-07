"use client";

import { useState, useCallback, useMemo } from "react";
import { ToolLayout } from "@/components/tools";
import { CodeEditor } from "@/components/editor";
import { Button } from "@/components/ui/Button";
import { useCopy } from "@/components/ui/useCopy";
import { CopyIcon, CheckIcon, TrashIcon } from "@/components/ui/icons";
import {
  computeDiff,
  formatDiffResult,
  diffModes,
  DiffMode,
} from "@/lib/tools/diff";

export default function DiffPage() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [mode, setMode] = useState<DiffMode>("line");
  const { copied, copy } = useCopy();

  const result = useMemo(() => {
    if (!original && !modified) return null;
    return computeDiff(original, modified, mode);
  }, [original, modified, mode]);

  const output = useMemo(() => {
    if (!result) return "";
    return formatDiffResult(result, mode);
  }, [result, mode]);

  const handleCopy = useCallback(() => {
    copy(output);
  }, [copy, output]);

  const handleClear = useCallback(() => {
    setOriginal("");
    setModified("");
  }, []);

  const handleSwap = useCallback(() => {
    setOriginal(modified);
    setModified(original);
  }, [original, modified]);

  return (
    <ToolLayout
      inputLength={original.length + modified.length}
      outputLength={output.length}
      options={
        <>
          <div className="flex items-center gap-1 bg-bg-surface rounded p-0.5">
            {diffModes.map((m) => (
              <Button
                key={m.value}
                variant={mode === m.value ? "primary" : "ghost"}
                size="sm"
                onClick={() => setMode(m.value)}
                title={m.description}
              >
                {m.label}
              </Button>
            ))}
          </div>

          <Button variant="secondary" size="sm" onClick={handleSwap}>
            Swap
          </Button>

          <Button variant="ghost" size="sm" onClick={handleClear}>
            <TrashIcon size={14} />
            <span className="ml-1">Clear All</span>
          </Button>
        </>
      }
    >
      {/* Main content area - 3 columns on desktop */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          {/* Original text panel */}
          <div className="flex-1 flex flex-col min-h-0 lg:border-r border-border">
            <div className="flex items-center justify-between px-3 py-1.5 bg-bg-surface border-b border-border">
              <span className="text-xs font-medium text-text-muted">Original</span>
            </div>
            <div className="flex-1 min-h-0">
              <CodeEditor
                value={original}
                onChange={setOriginal}
                placeholder="Paste original text"
              />
            </div>
          </div>

          {/* Modified text panel */}
          <div className="flex-1 flex flex-col min-h-0 border-t lg:border-t-0 lg:border-r border-border">
            <div className="flex items-center justify-between px-3 py-1.5 bg-bg-surface border-b border-border">
              <span className="text-xs font-medium text-text-muted">Modified</span>
            </div>
            <div className="flex-1 min-h-0">
              <CodeEditor
                value={modified}
                onChange={setModified}
                placeholder="Paste modified text"
              />
            </div>
          </div>

          {/* Diff output panel */}
          <div className="flex-1 flex flex-col min-h-0 border-t lg:border-t-0 border-border">
            <div className="flex items-center justify-between px-3 py-1.5 bg-bg-surface border-b border-border">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-text-muted">Diff</span>
                {result && (
                  <span className="text-xs text-text-muted">
                    <span className="text-success">+{result.stats.additions}</span>
                    {" / "}
                    <span className="text-error">-{result.stats.deletions}</span>
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                disabled={!output}
              >
                {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                <span className="ml-1">{copied ? "Copied!" : "Copy"}</span>
              </Button>
            </div>
            <div className="flex-1 min-h-0">
              <CodeEditor
                value={output}
                readOnly
                placeholder={`→ ${mode === "line" ? "Line" : mode === "word" ? "Word" : "Char"} diff: +added -removed`}
              />
            </div>
          </div>
      </div>
    </ToolLayout>
  );
}
