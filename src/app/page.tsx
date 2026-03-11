"use client";

import { useEffect, useLayoutEffect, useRef, useState, useCallback, KeyboardEvent, ChangeEvent } from "react";
import {
  Plus,
  Settings,
  Paperclip,
  ArrowUp,
  Code as CodeIcon,
  Copy,
  Edit2,
  RotateCw,
  PanelLeftClose,
  PanelLeft,
  Loader2,
  X,
  FileText,
  Film,
  Music,
  Image as ImageIcon,
  File as FileIcon,
} from "lucide-react";
import dynamic from "next/dynamic";

const SandpackPreviewPanel = dynamic(
  () => import("./SandpackPreviewPanel"),
  { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-gray-400">Loading preview...</div> }
);

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ArtifactTab = "spec" | "preview" | "schema";
type MessageRole = "user" | "system";

type Attachment = {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
};

type Message = {
  id: number;
  role: MessageRole;
  content: string;
  isThinking?: boolean;
  attachments?: Attachment[];
};

type Artifacts = {
  markdown: string;
  code: string;
  schema: string;
};

/* ------------------------------------------------------------------ */
/*  Dummy artifact generators                                          */
/* ------------------------------------------------------------------ */

function generateMarkdown(feature: string): string {
  return `# ${feature} — Product Requirements Document

## Overview
This document outlines the requirements for the **${feature}** feature. The goal is to deliver a polished, production-ready implementation that follows modern best practices.

## User Stories
- As a user, I want to access the ${feature} so I can interact with the application seamlessly.
- As a user, I want clear visual feedback and error states throughout the ${feature} flow.
- As an admin, I want to monitor usage analytics for the ${feature}.

## Functional Requirements
1. The ${feature} must be fully responsive across desktop, tablet, and mobile.
2. All form inputs must include client-side validation with clear error messages.
3. Loading states must be shown during asynchronous operations.
4. Success and error toasts must appear after key actions.

## Non-Functional Requirements
- **Performance:** Initial render under 200ms.
- **Accessibility:** WCAG 2.1 AA compliant.
- **Security:** All data transmitted over HTTPS; inputs sanitized.

## Acceptance Criteria
- [ ] Feature renders without errors on latest Chrome, Firefox, Safari, and Edge.
- [ ] All interactive elements have visible focus states.
- [ ] Unit test coverage ≥ 80%.
`;
}

function generateCode(feature: string): string {
  const componentName = feature
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");

  return `import React, { useState } from "react";

export default function ${componentName}() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert("Welcome! You are now signed in.");
    }, 1500);
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
      fontFamily: "'Inter', system-ui, sans-serif",
      padding: "20px",
    }}>
      <div style={{
        width: "100%",
        maxWidth: 420,
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(20px)",
        borderRadius: 24,
        border: "1px solid rgba(255,255,255,0.1)",
        padding: "40px 32px",
        boxShadow: "0 25px 60px rgba(0,0,0,0.4)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            marginBottom: 16, fontSize: 20, color: "#fff", fontWeight: 700,
          }}>P</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f8fafc", margin: "0 0 6px" }}>
            ${feature}
          </h1>
          <p style={{ fontSize: 14, color: "#94a3b8", margin: 0 }}>
            Sign in to access your workspace
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "#94a3b8", marginBottom: 6 }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              style={{
                width: "100%", padding: "10px 14px", borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.05)", color: "#f1f5f9",
                fontSize: 14, outline: "none", boxSizing: "border-box",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "#6366f1"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "#94a3b8", marginBottom: 6 }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: "100%", padding: "10px 14px", borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.05)", color: "#f1f5f9",
                fontSize: 14, outline: "none", boxSizing: "border-box",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "#6366f1"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          <div style={{ textAlign: "right", marginBottom: 20 }}>
            <a href="#" style={{ fontSize: 12, color: "#818cf8", textDecoration: "none" }}>
              Forgot password?
            </a>
          </div>

          {error && (
            <div style={{
              padding: "10px 14px", borderRadius: 10, marginBottom: 16,
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
              color: "#fca5a5", fontSize: 13,
            }}>{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "12px", borderRadius: 12, border: "none",
              background: loading
                ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
                : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "#fff", fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.2s", opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div style={{
          display: "flex", alignItems: "center", gap: 12, margin: "24px 0",
        }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
          <span style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 }}>or</span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
        </div>

        <button style={{
          width: "100%", padding: "10px", borderRadius: 12,
          border: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(255,255,255,0.05)", color: "#e2e8f0",
          fontSize: 14, fontWeight: 500, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Continue with Google
        </button>

        <p style={{ textAlign: "center", fontSize: 12, color: "#64748b", marginTop: 24 }}>
          Don't have an account?{" "}
          <a href="#" style={{ color: "#818cf8", textDecoration: "none", fontWeight: 500 }}>
            Create one
          </a>
        </p>
      </div>
    </div>
  );
}
`;
}

function generateSchema(feature: string): string {
  return JSON.stringify(
    {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: feature,
      description: `Data schema for the ${feature} feature`,
      type: "object",
      properties: {
        id: { type: "string", format: "uuid", description: "Unique identifier" },
        email: { type: "string", format: "email", description: "User email address" },
        name: { type: "string", minLength: 1, description: "User display name" },
        passwordHash: { type: "string", description: "Bcrypt-hashed password" },
        provider: {
          type: "string",
          enum: ["credentials", "google", "github"],
          description: "Authentication provider",
        },
        lastLoginAt: { type: "string", format: "date-time" },
        createdAt: { type: "string", format: "date-time" },
        metadata: {
          type: "object",
          properties: {
            ipAddress: { type: "string" },
            userAgent: { type: "string" },
            loginCount: { type: "integer", minimum: 0 },
          },
        },
      },
      required: ["id", "email", "passwordHash", "provider", "createdAt"],
    },
    null,
    2
  );
}

function generateAIResponse(feature: string): string {
  return `I've analyzed your request and generated a complete **${feature}** implementation.\n\nHere's what I created:\n\n• **Spec** — A full PRD with user stories, functional requirements, and acceptance criteria.\n• **Preview** — A live, interactive React component with form validation, loading states, and a polished glassmorphism UI.\n• **Data Schema** — A JSON schema defining the data structures.\n\nSwitch to the **Preview** tab to see the live component. You can interact with it directly.`;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function Home() {
  const [activeTab, setActiveTab] = useState<ArtifactTab>("spec");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inputValue, setInputValue] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const tabContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<ArtifactTab, HTMLButtonElement | null>>({
    spec: null,
    preview: null,
    schema: null,
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nextId = useRef(3);

  // --- Chat history state ---
  const [chatHistory, setChatHistory] = useState<Message[]>([
    {
      id: 1,
      role: "user",
      content: "Create a login screen with Google Auth.",
    },
    {
      id: 2,
      role: "system",
      content:
        "I've drafted the requirements and created a secure login wireframe.",
    },
  ]);

  // --- Artifacts state ---
  const [artifacts, setArtifacts] = useState<Artifacts>({
    markdown: generateMarkdown("Login Screen"),
    code: generateCode("Login Page"),
    schema: generateSchema("Login Screen"),
  });

  // --- File attachment helpers ---
  const ACCEPTED_TYPES = [
    "application/pdf",
    "image/*",
    "video/*",
    "audio/*",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain",
    "text/csv",
  ].join(",");

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <ImageIcon className="h-4 w-4" />;
    if (type.startsWith("video/")) return <Film className="h-4 w-4" />;
    if (type.startsWith("audio/")) return <Music className="h-4 w-4" />;
    if (type === "application/pdf") return <FileText className="h-4 w-4" />;
    return <FileIcon className="h-4 w-4" />;
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = Array.from(files).map((file) => {
      const att: Attachment = {
        id: crypto.randomUUID(),
        file,
        name: file.name,
        size: file.size,
        type: file.type,
      };
      // Generate preview URL for images and videos
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        att.previewUrl = URL.createObjectURL(file);
      }
      return att;
    });

    setAttachments((prev) => [...prev, ...newAttachments]);
    // Reset input so the same file can be re-selected
    e.target.value = "";
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const att = prev.find((a) => a.id === id);
      if (att?.previewUrl) URL.revokeObjectURL(att.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  };

  // --- Measure tab indicator position ---
  const updateIndicator = useCallback(() => {
    const btn = tabRefs.current[activeTab];
    const container = tabContainerRef.current;
    if (btn && container) {
      const containerRect = container.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      setIndicatorStyle({
        left: btnRect.left - containerRect.left,
        width: btnRect.width,
      });
    }
  }, [activeTab]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  // --- Scroll to bottom when chat updates ---
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [chatHistory]);

  // --- Handle send ---
  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed && attachments.length === 0) return;

    const userMsg: Message = {
      id: nextId.current++,
      role: "user",
      content: trimmed,
      attachments: attachments.length > 0 ? [...attachments] : undefined,
    };

    const thinkingMsg: Message = {
      id: nextId.current++,
      role: "system",
      content: "Thinking...",
      isThinking: true,
    };

    setChatHistory((prev) => [...prev, userMsg, thinkingMsg]);
    setInputValue("");
    setAttachments([]);

    // After 1.5s, replace "Thinking..." with AI response & update artifacts
    const feature = trimmed || "Uploaded Files";
    setTimeout(() => {
      const aiResponse: Message = {
        id: nextId.current++,
        role: "system",
        content: generateAIResponse(feature),
      };

      setChatHistory((prev) => {
        const withoutThinking = prev.filter((m) => !m.isThinking);
        return [...withoutThinking, aiResponse];
      });

      setArtifacts({
        markdown: generateMarkdown(feature),
        code: generateCode(feature),
        schema: generateSchema(feature),
      });

      // Auto-switch to preview
      setActiveTab("preview");
    }, 1500);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const projectItems = [
    { id: 1, name: "Mobile Login Flow", active: true },
    { id: 2, name: "Q3 Analytics", active: false },
    { id: 3, name: "User Settings", active: false },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white text-slate-900">
      <aside
        className={`hidden h-full flex-col border-r border-gray-200 bg-gray-50/50 transition-all duration-300 ease-in-out md:flex ${sidebarOpen
          ? "w-64 opacity-100"
          : "w-0 overflow-hidden opacity-0 border-r-0"
          }`}
      >
        <div className="border-b border-gray-200 px-4 py-4">
          <div className="text-xl font-bold tracking-tight">Propel</div>
          <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-black px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800">
            <Plus className="h-4 w-4" />
            <span>New Project</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
            Your Projects
          </div>
          <div className="space-y-1">
            {projectItems.map((project) => (
              <button
                key={project.id}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm ${project.active
                  ? "bg-gray-200/60 font-medium text-slate-900"
                  : "text-slate-700 hover:bg-gray-100"
                  }`}
              >
                <span className="truncate">{project.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-slate-800">
              AP
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-slate-900">
                Alex Product
              </span>
              <span className="text-xs text-gray-500">alex@company.com</span>
            </div>
          </div>
          <button className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-black">
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-14 w-full items-center justify-between border-b border-gray-200 bg-white px-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="mr-1 hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-black transition-colors duration-200"
              title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-[18px] w-[18px]" />
              ) : (
                <PanelLeft className="h-[18px] w-[18px]" />
              )}
            </button>
            <span className="font-medium text-slate-900">Propel</span>
            <span className="text-gray-400">/</span>
            <span className="font-medium text-slate-900">
              Mobile Login Flow
            </span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-500">V1</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-gray-50">
              Share
            </button>
            <button className="inline-flex items-center gap-2 rounded-md bg-black px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800">
              <CodeIcon className="h-4 w-4" />
              <span>Export</span>
            </button>
          </div>
        </header>

        <main className="flex flex-1 h-[calc(100vh-56px)] flex-col overflow-hidden md:flex-row">
          {/* ---- Chat Panel ---- */}
          <section className="flex flex-1 flex-col bg-white md:flex-[0_0_40%] md:border-r md:border-gray-200">
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="flex flex-col space-y-4 pb-5">
                {chatHistory.map((message) => {
                  const isUser = message.role === "user";
                  return (
                    <div
                      key={message.id}
                      className={`group relative flex min-w-[70%] max-w-full rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser
                        ? "chat-message-user self-end md:min-w-[40%]"
                        : "chat-message-system self-start md:min-w-[40%]"
                        }`}
                    >
                      {message.isThinking ? (
                        <div className="flex items-center gap-2 text-gray-500">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Thinking...</span>
                        </div>
                      ) : (
                        <>
                          {message.attachments && message.attachments.length > 0 && (
                            <div className="mb-2 flex flex-wrap gap-2">
                              {message.attachments.map((att) => (
                                <div
                                  key={att.id}
                                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs"
                                >
                                  {att.previewUrl && att.type.startsWith("image/") ? (
                                    <img
                                      src={att.previewUrl}
                                      alt={att.name}
                                      className="h-8 w-8 rounded object-cover"
                                    />
                                  ) : (
                                    <span className="text-gray-500">{getFileIcon(att.type)}</span>
                                  )}
                                  <div className="flex flex-col">
                                    <span className="font-medium text-slate-700 max-w-[120px] truncate">{att.name}</span>
                                    <span className="text-gray-400">{formatFileSize(att.size)}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          {message.content && <p className="whitespace-pre-wrap">{message.content}</p>}
                        </>
                      )}
                      {isUser && !message.isThinking && (
                        <div className="pointer-events-none absolute right-2 top-2 flex items-center gap-2 rounded-md bg-black/60 px-2 py-1 text-[10px] text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          <div className="pointer-events-auto flex items-center gap-2">
                            <button className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-white/5">
                              <Copy className="h-3 w-3" />
                            </button>
                            <button className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-white/5">
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-white/5">
                              <RotateCw className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} className="h-5" />
              </div>
            </div>

            {/* ---- Input Box ---- */}
            <div className="border-t border-gray-200 bg-white p-4">
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPTED_TYPES}
                className="hidden"
                onChange={handleFileSelect}
              />

              {/* Attachment preview chips */}
              {attachments.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="group/att flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 py-1.5 pl-2.5 pr-1.5 text-xs shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md"
                    >
                      {att.previewUrl && att.type.startsWith("image/") ? (
                        <img
                          src={att.previewUrl}
                          alt={att.name}
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                      ) : att.previewUrl && att.type.startsWith("video/") ? (
                        <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800">
                          <Film className="h-4 w-4 text-white" />
                        </div>
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                          {getFileIcon(att.type)}
                        </div>
                      )}
                      <div className="flex flex-col leading-tight">
                        <span className="max-w-[100px] truncate font-medium text-slate-700">
                          {att.name}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {formatFileSize(att.size)}
                        </span>
                      </div>
                      <button
                        onClick={() => removeAttachment(att.id)}
                        className="ml-1 flex h-5 w-5 flex-none items-center justify-center rounded-full text-gray-400 transition-colors duration-150 hover:bg-red-50 hover:text-red-500"
                        title="Remove"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-3 rounded-full border border-gray-200 bg-white px-3 py-2 shadow-md focus-within:border-2 focus-within:border-gray-900">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-full text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-black"
                  title="Attach files (PDF, images, videos, docs...)"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <textarea
                  ref={textareaRef}
                  rows={1}
                  className="max-h-24 flex-1 resize-none bg-transparent text-sm text-slate-900 placeholder:text-gray-400 focus:outline-none"
                  placeholder="Describe your feature..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button className="flex h-7 flex-none items-center justify-center rounded-full border border-gray-200 px-3 text-xs font-medium text-gray-600 hover:bg-gray-50">
                  MODEL
                </button>
                <button
                  onClick={handleSend}
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-black text-white hover:bg-gray-800"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {/* ---- Artifact Panel ---- */}
          <section className="flex flex-1 flex-col border-t border-gray-200 bg-white md:flex-[0_0_60%] md:border-t-0 md:border-l">
            <div
              ref={tabContainerRef}
              className="relative flex h-12 items-center gap-1 border-b border-gray-200 bg-gray-50/30 px-3 text-sm"
            >
              {/* Sliding glass indicator */}
              <div
                className="absolute top-1/2 -translate-y-1/2 rounded-lg transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]"
                style={{
                  left: indicatorStyle.left,
                  width: indicatorStyle.width,
                  height: 32,
                  background: "rgba(0, 0, 0, 0.06)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(0, 0, 0, 0.08)",
                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.6)",
                  pointerEvents: "none",
                }}
              />
              <button
                ref={(el) => { tabRefs.current.spec = el; }}
                className={`relative z-10 rounded-lg px-3 py-1.5 transition-colors duration-200 ${activeTab === "spec"
                    ? "font-semibold text-slate-900"
                    : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("spec")}
              >
                Spec
              </button>
              <button
                ref={(el) => { tabRefs.current.preview = el; }}
                className={`relative z-10 rounded-lg px-3 py-1.5 transition-colors duration-200 ${activeTab === "preview"
                    ? "font-semibold text-slate-900"
                    : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("preview")}
              >
                Preview
              </button>
              <button
                ref={(el) => { tabRefs.current.schema = el; }}
                className={`relative z-10 rounded-lg px-3 py-1.5 transition-colors duration-200 ${activeTab === "schema"
                    ? "font-semibold text-slate-900"
                    : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setActiveTab("schema")}
              >
                Data Schema
              </button>
            </div>

            <div className="flex-1 overflow-hidden bg-white">
              {/* ---- Spec Tab ---- */}
              {activeTab === "spec" && (
                <article className="prose max-w-none p-8 h-full overflow-y-auto">
                  <div
                    className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800"
                    dangerouslySetInnerHTML={{
                      __html: artifacts.markdown
                        .replace(
                          /^# (.+)$/gm,
                          '<h1 class="mb-4 text-2xl font-bold text-slate-900">$1</h1>'
                        )
                        .replace(
                          /^## (.+)$/gm,
                          '<h2 class="mt-6 mb-2 text-lg font-semibold text-slate-900">$1</h2>'
                        )
                        .replace(
                          /\*\*(.+?)\*\*/g,
                          '<strong class="font-semibold">$1</strong>'
                        )
                        .replace(
                          /^- (.+)$/gm,
                          '<li class="ml-4 list-disc">$1</li>'
                        )
                        .replace(
                          /^\d+\. (.+)$/gm,
                          '<li class="ml-4 list-decimal">$1</li>'
                        )
                        .replace(
                          /^- \[[ x]\] (.+)$/gm,
                          '<li class="ml-4 list-disc text-gray-600">☐ $1</li>'
                        ),
                    }}
                  />
                </article>
              )}

              {/* ---- Preview Tab (Sandpack) ---- */}
              {activeTab === "preview" && (
                <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
                  <SandpackPreviewPanel code={artifacts.code} />
                </div>
              )}

              {/* ---- Schema Tab ---- */}
              {activeTab === "schema" && (
                <div className="space-y-4 p-8 text-sm text-slate-800 h-full overflow-y-auto">
                  <h2 className="text-lg font-semibold">Data Schema</h2>
                  <p className="text-gray-600">
                    JSON Schema defining the data structures for this feature.
                  </p>
                  <pre className="overflow-x-auto rounded-xl bg-gray-50 p-4 text-xs leading-relaxed text-slate-900 border border-gray-200">
                    {artifacts.schema}
                  </pre>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
