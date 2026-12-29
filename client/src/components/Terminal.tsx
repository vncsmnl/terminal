import React, { useReducer, useRef, useEffect, useCallback } from "react";
import { getCommandOutput, registerSecret } from "@/lib/commands";
import { TerminalOutput } from "./TerminalOutput";
import type { FormattedOutput } from "@/lib/formatting";

// Typing animation speed in milliseconds per character
const TYPING_SPEED_MS = 0.5;
const USER_INFO = "guest@user";

const INITIAL_LINES: TerminalLine[] = [
  {
    id: "1",
    type: "welcome",
    content: "Welcome to Terminal Portfolio, the friendly interactive shell",
    displayedContent:
      "Welcome to Terminal Portfolio, the friendly interactive shell",
    isComplete: true,
  },
  {
    id: "2",
    type: "welcome",
    content: "Type help for instructions on how to use this terminal",
    displayedContent: "Type help for instructions on how to use this terminal",
    isComplete: true,
  },
];

interface TerminalLine {
  id: string;
  type: "command" | "output" | "error" | "info" | "welcome" | "secret";
  content: string | FormattedOutput;
  command?: string;
  displayedContent?: string | FormattedOutput;
  isComplete?: boolean;
}

interface TerminalState {
  lines: TerminalLine[];
  input: string;
  history: string[];
  historyIndex: number;
  isProcessing: boolean;
}

type TerminalAction =
  | { type: "SET_INPUT"; payload: string }
  | { type: "SET_PROCESSING"; payload: boolean }
  | { type: "ADD_COMMAND"; command: string; commandLine: TerminalLine }
  | { type: "ADD_OUTPUT_LINE"; outputLine: TerminalLine }
  | {
      type: "UPDATE_LINE_CONTENT";
      lineId: string;
      displayedContent: string | FormattedOutput;
    }
  | { type: "COMPLETE_LINE"; lineId: string }
  | { type: "CLEAR" }
  | { type: "HISTORY_NAVIGATE"; newIndex: number; newInput: string }
  | { type: "HISTORY_RESET"; newInput: string };

function terminalReducer(
  state: TerminalState,
  action: TerminalAction
): TerminalState {
  switch (action.type) {
    case "SET_INPUT":
      return { ...state, input: action.payload };

    case "SET_PROCESSING":
      return { ...state, isProcessing: action.payload };

    case "ADD_COMMAND":
      return {
        ...state,
        lines: [...state.lines, action.commandLine],
        history: [...state.history, action.command],
        historyIndex: -1,
        input: "",
        isProcessing: true,
      };

    case "ADD_OUTPUT_LINE":
      return {
        ...state,
        lines: [...state.lines, action.outputLine],
      };

    case "UPDATE_LINE_CONTENT":
      return {
        ...state,
        lines: state.lines.map(line =>
          line.id === action.lineId
            ? { ...line, displayedContent: action.displayedContent }
            : line
        ),
      };

    case "COMPLETE_LINE":
      return {
        ...state,
        lines: state.lines.map(line =>
          line.id === action.lineId ? { ...line, isComplete: true } : line
        ),
      };

    case "CLEAR":
      return {
        ...state,
        lines: [...INITIAL_LINES],
        history: [],
        historyIndex: -1,
      };

    case "HISTORY_NAVIGATE":
      return {
        ...state,
        historyIndex: action.newIndex,
        input: action.newInput,
      };

    case "HISTORY_RESET":
      return {
        ...state,
        historyIndex: -1,
        input: action.newInput,
      };

    default:
      return state;
  }
}

const initialState: TerminalState = {
  lines: INITIAL_LINES,
  input: "",
  history: [],
  historyIndex: -1,
  isProcessing: false,
};

/**
 * Terminal Component - Main interactive terminal interface
 *
 * Design Philosophy (Hyper Theme):
 * - Authentic terminal emulation with character-by-character rendering
 * - Smooth animations and transitions
 * - Command history navigation
 * - Real-time output streaming
 */
export default function Terminal() {
  const [state, dispatch] = useReducer(terminalReducer, initialState);
  const inputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Auto-scroll to bottom when new lines are added
  useEffect(() => {
    if (contentRef.current) {
      const timer = setTimeout(() => {
        contentRef.current?.scrollTo(0, contentRef.current.scrollHeight);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [state.lines]);

  // Render output character by character
  const renderOutputLine = useCallback(
    async (
      lineId: string,
      content: string | FormattedOutput,
      revealBySegment = false
    ) => {
      if (Array.isArray(content) && revealBySegment) {
        for (let shown = 1; shown <= content.length; shown++) {
          dispatch({
            type: "UPDATE_LINE_CONTENT",
            lineId,
            displayedContent: content.slice(0, shown),
          });
          await new Promise(resolve => setTimeout(resolve, TYPING_SPEED_MS));
        }

        dispatch({ type: "COMPLETE_LINE", lineId });
        return;
      }

      if (Array.isArray(content)) {
        const displayedSegments: FormattedOutput = [];
        let currentSegmentIndex = 0;
        let currentCharIndex = 0;

        while (currentSegmentIndex < content.length) {
          const currentSegment = content[currentSegmentIndex];
          const segmentText = currentSegment.text;

          if (currentCharIndex === 0) {
            displayedSegments.push({
              ...currentSegment,
              text: "",
            });
          }

          if (currentCharIndex < segmentText.length) {
            displayedSegments[displayedSegments.length - 1] = {
              ...displayedSegments[displayedSegments.length - 1],
              text:
                displayedSegments[displayedSegments.length - 1].text +
                segmentText[currentCharIndex],
            };
            currentCharIndex++;

            dispatch({
              type: "UPDATE_LINE_CONTENT",
              lineId,
              displayedContent: [...displayedSegments],
            });

            await new Promise(resolve => setTimeout(resolve, TYPING_SPEED_MS));
          }

          if (currentCharIndex >= segmentText.length) {
            currentSegmentIndex++;
            currentCharIndex = 0;
          }
        }

        dispatch({ type: "COMPLETE_LINE", lineId });
        return;
      }

      let displayedContent = "";
      const contentStr = content as string;

      for (let i = 0; i < contentStr.length; i++) {
        displayedContent += contentStr[i];

        dispatch({
          type: "UPDATE_LINE_CONTENT",
          lineId,
          displayedContent,
        });

        await new Promise(resolve => setTimeout(resolve, TYPING_SPEED_MS));
      }

      dispatch({ type: "COMPLETE_LINE", lineId });
    },
    []
  );

  const handleCommand = useCallback(
    async (command: string) => {
      if (!command.trim() || state.isProcessing) return;

      const commandId = Date.now().toString();
      const commandLine: TerminalLine = {
        id: commandId,
        type: "command",
        content: command,
        displayedContent: command,
        isComplete: true,
      };

      dispatch({ type: "ADD_COMMAND", command, commandLine });

      try {
        const result = await getCommandOutput(command);
        const discovery = result.secretId
          ? registerSecret(result.secretId)
          : undefined;

        if (result.content === "CLEAR") {
          dispatch({ type: "CLEAR" });
        } else if (result.content === "RELOAD") {
          window.location.reload();
        } else {
          const outputId = `output-${Date.now()}`;
          const outputType = result.error ? "error" : "output";

          dispatch({
            type: "ADD_OUTPUT_LINE",
            outputLine: {
              id: outputId,
              type: outputType,
              content: result.content,
              displayedContent: "",
              isComplete: false,
            },
          });

          await renderOutputLine(
            outputId,
            result.content,
            result.revealBySegment
          );

          if (discovery?.newlyFound) {
            const notice = discovery.complete
              ? "ALL TRACES RECOVERED — ACHIEVEMENT UNLOCKED: CARTOGRAPHER"
              : `NEW TRACE RECOVERED [${discovery.count}/4]`;
            const noticeId = `secret-${Date.now()}`;
            dispatch({
              type: "ADD_OUTPUT_LINE",
              outputLine: {
                id: noticeId,
                type: "secret",
                content: notice,
                displayedContent: "",
                isComplete: false,
              },
            });
            await renderOutputLine(noticeId, notice);
          }
        }
      } catch (error) {
        console.error("Command error:", error);
        dispatch({
          type: "ADD_OUTPUT_LINE",
          outputLine: {
            id: `error-${Date.now()}`,
            type: "error",
            content: "An error occurred while executing the command.",
            displayedContent: "An error occurred while executing the command.",
            isComplete: true,
          },
        });
      } finally {
        dispatch({ type: "SET_PROCESSING", payload: false });
        inputRef.current?.focus();
      }
    },
    [state.isProcessing, renderOutputLine]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCommand(state.input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (state.historyIndex < state.history.length - 1) {
        const newIndex = state.historyIndex + 1;
        const newInput = state.history[state.history.length - 1 - newIndex];
        dispatch({ type: "HISTORY_NAVIGATE", newIndex, newInput });
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        const newInput = state.history[state.history.length - 1 - newIndex];
        dispatch({ type: "HISTORY_NAVIGATE", newIndex, newInput });
      } else if (state.historyIndex === 0) {
        dispatch({ type: "HISTORY_RESET", newInput: "" });
      }
    }
  };

  return (
    <div className="terminal-container">
      {/* Content area */}
      <div className="terminal-content" ref={contentRef}>
        {state.lines.map(line => (
          <TerminalOutput key={line.id} line={line} />
        ))}

        {/* Input area */}
        <div className="terminal-input-wrapper">
          <span className="terminal-prompt">
            {USER_INFO} ~{">"}{" "}
          </span>
          <input
            ref={inputRef}
            type="text"
            className="terminal-input"
            aria-label="Terminal command input"
            value={state.input}
            onChange={e =>
              dispatch({ type: "SET_INPUT", payload: e.target.value })
            }
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>
    </div>
  );
}
