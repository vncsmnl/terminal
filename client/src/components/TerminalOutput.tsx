import React from "react";
import type {
  FormattedOutput,
  TerminalColor,
  TextSegment,
} from "@/lib/formatting";

interface TerminalLine {
  id: string;
  type: "command" | "output" | "error" | "info" | "welcome" | "secret";
  content: string | FormattedOutput;
  command?: string;
  displayedContent?: string | FormattedOutput;
  isComplete?: boolean;
}

interface TerminalOutputProps {
  line: TerminalLine;
}

type OutputType = Exclude<TerminalLine["type"], "command">;

const OUTPUT_CLASSES: Record<OutputType, string> = {
  output: "terminal-output",
  error: "terminal-output text-terminal-red",
  info: "terminal-output text-terminal-cyan",
  welcome: "text-terminal-cyan",
  secret: "terminal-output terminal-secret",
};

const OUTPUT_ATTRIBUTES: Record<
  OutputType,
  { role?: "status"; "aria-live"?: "polite" }
> = {
  output: {},
  error: {},
  info: {},
  welcome: {},
  secret: { role: "status", "aria-live": "polite" },
};

const INHERIT_TEXT_COLOR: Record<OutputType, boolean> = {
  output: false,
  error: false,
  info: false,
  welcome: false,
  secret: true,
};

/**
 * Get CSS class for terminal color
 */
function getColorClass(color?: TerminalColor): string {
  switch (color) {
    case "primary":
      return "text-terminal-cyan";
    case "secondary":
      return "text-terminal-magenta";
    case "accent":
      return "text-terminal-green";
    case "warning":
      return "text-terminal-yellow";
    case "error":
      return "text-terminal-red";
    case "muted":
      return "text-terminal-gray";
    case "default":
    default:
      return "text-terminal-white";
  }
}

/**
 * Render plain string content
 */
function renderPlainContent(content: string) {
  return <span className="text-terminal-white">{content}</span>;
}

function renderContent(
  content: string | FormattedOutput,
  lineId: string,
  inheritTextColor: boolean
) {
  if (typeof content !== "string") {
    return renderFormattedOutput(content, lineId);
  }
  return inheritTextColor ? content : renderPlainContent(content);
}

/**
 * Render formatted output (array of TextSegments)
 */
function renderFormattedOutput(content: FormattedOutput, lineId: string) {
  let segCount = 0;
  return content.map((segment: TextSegment) => {
    segCount += 1;
    const className = `${getColorClass(segment.color)} ${segment.bold ? "font-bold" : ""}`;
    const key = `${lineId}-segment-${segCount}-${segment.color ?? "default"}`;

    // Render as a clickable link if URL is present
    if (segment.url) {
      return (
        <a
          key={key}
          href={segment.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${className} hover:underline cursor-pointer`}
        >
          {segment.text}
        </a>
      );
    }

    // Otherwise render as a span
    return (
      <span key={key} className={className}>
        {segment.text}
      </span>
    );
  });
}

/**
 * TerminalOutput Component - Renders terminal lines with Hyper theme colors
 *
 * Design Philosophy (Hyper Theme):
 * - Vibrant, eye-catching colors
 * - Clean rendering with proper color support
 * - Character-by-character animation
 * - Bold text support
 */
export function TerminalOutput({ line }: TerminalOutputProps) {
  const displayedContent = line.displayedContent ?? line.content;

  if (line.type === "command") {
    return (
      <div className="terminal-line">
        <span className="terminal-prompt text-terminal-cyan font-bold">$</span>
        <span className="terminal-command text-terminal-white ml-2">
          {typeof displayedContent === "string"
            ? displayedContent
            : displayedContent.map(s => s.text).join("")}
        </span>
      </div>
    );
  }

  return (
    <div className="terminal-line">
      <div
        className={OUTPUT_CLASSES[line.type]}
        {...OUTPUT_ATTRIBUTES[line.type]}
      >
        {renderContent(
          displayedContent,
          line.id,
          INHERIT_TEXT_COLOR[line.type]
        )}
      </div>
    </div>
  );
}
