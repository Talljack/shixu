"use client";

import { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  GitBranch,
  Network,
  Compass,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import type { AgentAction } from "@/app/api/agent/route";
import { LinkedHistoryText, EntityLinkTarget } from "./LinkedHistoryText";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  action?: AgentAction;
  actionDone?: boolean;
  suggestions?: string[];
}

interface HistoryAgentWidgetProps {
  currentContext: string;
  onExecuteAction: (action: AgentAction) => Promise<void>;
  onNavigateEntity: (target: EntityLinkTarget) => void;
}

const STARTER_PROMPTS = [
  "帮我做个《显微镜下的大明》防剧透伴读包",
  "把杨修加进三国人物图谱并连好关系",
  "帮我往通史长卷补充「玄武门之变」详情",
  "为什么东汉州牧和唐朝节度使结局这么像？",
];

export function HistoryAgentWidget({
  currentContext,
  onExecuteAction,
  onNavigateEntity,
}: HistoryAgentWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [executingIdx, setExecutingIdx] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "你好，我是史绪伴读 Agent（DeepSeek 驱动）。你可以直接问我任何历史疑问，也可以吩咐我往【通史长卷】补事件、往【人物图谱】加名人并连线、或为任意历史剧/书生成【防剧透伴读包】。",
      suggestions: STARTER_PROMPTS.slice(0, 3),
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          currentContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.error || "抱歉，我暂时没连上 DeepSeek，请稍后再试。",
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          action: data.action,
          suggestions: data.suggestions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "网络异常，请检查本地服务是否正常。" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRunAction = async (idx: number, action: AgentAction) => {
    if (executingIdx !== null) return;
    setExecutingIdx(idx);
    try {
      await onExecuteAction(action);
      setMessages((prev) =>
        prev.map((m, i) => (i === idx ? { ...m, actionDone: true } : m))
      );
    } finally {
      setExecutingIdx(null);
    }
  };

  const actionIcon = (type: AgentAction["type"]) => {
    if (type === "add_event") return <GitBranch className="h-3.5 w-3.5" />;
    if (type === "add_person") return <Network className="h-3.5 w-3.5" />;
    if (type === "add_companion") return <Compass className="h-3.5 w-3.5" />;
    return <Sparkles className="h-3.5 w-3.5" />;
  };

  return (
    <>
      {/* Floating Bottom-Right Agent Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "关闭史绪 AI 伴读 Agent" : "打开史绪 AI 伴读 Agent"}
        title="史绪 AI 历史伴读 Agent（可问答、加人物、加事件、做伴读包）"
        className="fixed bottom-4 right-4 z-50 flex h-11 w-11 items-center justify-center gap-2 rounded-full bg-cinnabar text-paper shadow-lg transition hover:scale-[1.03] hover:opacity-95 sm:bottom-6 sm:right-6 sm:h-12 sm:w-auto sm:px-4"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span className="hidden text-xs font-semibold tracking-wide sm:inline">
              伴读 Agent
            </span>
          </>
        )}
      </button>

      {/* Floating Agent Drawer Panel */}
      {open && (
        <div className="fixed inset-x-3 bottom-18 z-50 flex h-[min(78dvh,540px)] flex-col overflow-hidden rounded-2xl border border-border-warm bg-card shadow-2xl sm:inset-x-auto sm:bottom-20 sm:right-6 sm:w-[400px]">
          {/* Panel Header */}
          <div className="flex items-center justify-between border-b border-border-warm bg-paper/90 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cinnabar text-paper">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div>
                <div className="font-serif-cn text-sm font-bold text-ink">
                  史绪 · AI 伴读 Agent
                </div>
                <div className="text-[10px] text-ink-muted">
                  DeepSeek 驱动 · 支持问答与一键入库
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="清空对话"
                title="清空对话"
                onClick={() =>
                  setMessages([
                    {
                      role: "assistant",
                      content:
                        "已开启新对话。你可以问我任何历史疑问，或让我往通史长卷、人物图谱、剧书伴读里添加新内容。",
                      suggestions: STARTER_PROMPTS.slice(0, 3),
                    },
                  ])
                }
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="关闭窗口"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Current Page Context Indicator */}
          <div className="border-b border-border-warm bg-subtle/40 px-4 py-1.5 text-[11px] text-ink-muted truncate">
            当前语境：{currentContext}
          </div>

          {/* Chat Messages */}
          <div
            ref={listRef}
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-[1.75] ${
                    msg.role === "user"
                      ? "bg-ink text-paper"
                      : "border border-border-warm bg-paper text-ink"
                  }`}
                >
                  <div className="whitespace-pre-line">
                    {msg.role === "assistant" ? (
                      <LinkedHistoryText
                        text={msg.content}
                        onNavigateEntity={(target) => {
                          onNavigateEntity(target);
                        }}
                      />
                    ) : (
                      msg.content
                    )}
                  </div>

                  {/* Executable Agent Action Button */}
                  {msg.action &&
                    msg.action.type !== "none" &&
                    msg.action.target && (
                      <div className="mt-2.5 border-t border-border-warm pt-2.5">
                        <button
                          type="button"
                          disabled={executingIdx !== null || msg.actionDone}
                          onClick={() => handleRunAction(idx, msg.action!)}
                          className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                            msg.actionDone
                              ? "bg-jade-soft text-jade"
                              : "bg-cinnabar text-paper hover:opacity-90 disabled:opacity-50"
                          }`}
                        >
                          {executingIdx === idx ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>正在生成并存入共享库…</span>
                            </>
                          ) : msg.actionDone ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>已收录并跳转</span>
                            </>
                          ) : (
                            <>
                              {actionIcon(msg.action.type)}
                              <span>
                                {msg.action.label ||
                                  `执行：${msg.action.target}`}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                </div>

                {/* Follow-up Suggestion Chips */}
                {msg.role === "assistant" &&
                  msg.suggestions &&
                  msg.suggestions.length > 0 &&
                  idx === messages.length - 1 &&
                  !loading && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.suggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => void sendMessage(sug)}
                          className="rounded-lg border border-border-warm bg-card px-2.5 py-1 text-[11px] text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-cinnabar" />
                <span>史绪 Agent 正在查阅史料思考中…</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-border-warm bg-paper/90 px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="问历史、加人物、补事件或生成伴读包…"
              className="flex-1 rounded-xl border border-border-warm bg-card px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="发送消息"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cinnabar text-paper transition hover:opacity-90 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
