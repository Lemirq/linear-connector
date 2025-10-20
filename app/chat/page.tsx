"use client";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Action, Actions } from "@/components/ai-elements/actions";
import { Fragment, useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { Response } from "@/components/ai-elements/response";
import {
  CopyIcon,
  RefreshCcwIcon,
  AlertCircle,
  Settings,
  ExternalLink,
  CheckCircle,
  Users,
  MessageSquare,
  Calendar,
  FileText,
  Tag,
  Folder,
  User,
  BookOpen,
  Clock,
  Archive,
} from "lucide-react";
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/sources";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import { Loader } from "@/components/ai-elements/loader";
import { DefaultChatTransport } from "ai";
import {
  Tool,
  ToolHeader,
  ToolContent,
  ToolInput,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { checkLinearConnection } from "@/app/actions";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Helper function to format tool names
function formatToolName(toolName: string): string {
  return toolName
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Helper function to render MCP tool outputs with custom UI
function renderMCPToolOutput(toolName: string, part: any, callId: string) {
  const output = part.output;

  // Handle errors
  if (output?.error || output?.isError) {
    return (
      <Tool key={callId}>
        <ToolHeader
          title={formatToolName(toolName)}
          type={part.type}
          state={part.state}
        />
        <ToolContent>
          <ToolInput input={part.input} />
          <div className="p-4">
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              {output.error || output.content?.[0]?.text || "An error occurred"}
            </div>
          </div>
        </ToolContent>
      </Tool>
    );
  }

  // Extract content from MCP response format
  const content = output?.content?.[0];
  let data = null;

  if (content?.type === "text" && content.text) {
    try {
      data = JSON.parse(content.text);
    } catch {
      // If not JSON, treat as plain text
      data = { text: content.text };
    }
  }

  // Route to specific renderer based on tool name
  switch (toolName) {
    case "list_issues":
      return renderListIssues(data, part, callId);
    case "get_issue":
      return renderGetIssue(data, part, callId);
    case "create_issue":
      return renderCreateIssue(data, part, callId);
    case "update_issue":
      return renderUpdateIssue(data, part, callId);
    case "list_comments":
      return renderListComments(data, part, callId);
    case "create_comment":
      return renderCreateComment(data, part, callId);
    case "list_cycles":
      return renderListCycles(data, part, callId);
    case "get_document":
    case "list_documents":
      return renderDocuments(toolName, data, part, callId);
    case "list_issue_statuses":
    case "get_issue_status":
      return renderIssueStatuses(toolName, data, part, callId);
    case "list_issue_labels":
    case "create_issue_label":
      return renderIssueLabels(toolName, data, part, callId);
    case "list_projects":
    case "get_project":
    case "create_project":
    case "update_project":
      return renderProjects(toolName, data, part, callId);
    case "list_project_labels":
      return renderProjectLabels(data, part, callId);
    case "list_teams":
    case "get_team":
      return renderTeams(toolName, data, part, callId);
    case "list_users":
    case "get_user":
      return renderUsers(toolName, data, part, callId);
    case "search_documentation":
      return renderSearchDocumentation(data, part, callId);
    default:
      // Generic fallback renderer
      return renderGenericTool(toolName, output, part, callId);
  }
}

// Renderer for list_issues
function renderListIssues(data: any, part: any, callId: string) {
  const issues = data?.issues || data?.nodes || [];

  return (
    <Tool key={callId}>
      <ToolHeader title="List Issues" type={part.type} state={part.state} />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              Found {issues.length} issue{issues.length !== 1 ? "s" : ""}
            </h4>
          </div>
          {issues.length > 0 ? (
            <div className="space-y-2">
              {issues.map((issue: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border hover:bg-muted/70 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-semibold text-blue-600">
                          {issue.identifier}
                        </span>
                        {issue.state?.name && (
                          <span className="text-xs px-2 py-0.5 bg-gray-200 rounded-full">
                            {issue.state.name}
                          </span>
                        )}
                        {issue.priority !== undefined && (
                          <span className="text-xs text-muted-foreground">
                            P{issue.priority}
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-medium mb-1">
                        {issue.title}
                      </div>
                      {issue.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                          {issue.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {issue.team?.name && (
                          <span>Team: {issue.team.name}</span>
                        )}
                        {issue.assignee?.name && (
                          <span>• {issue.assignee.name}</span>
                        )}
                        {issue.createdAt && (
                          <span>
                            • <Clock className="w-3 h-3 inline" />{" "}
                            {new Date(issue.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    {issue.url && (
                      <a
                        href={issue.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No issues found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

// Renderer for get_issue
function renderGetIssue(data: any, part: any, callId: string) {
  const issue = data?.issue || data;

  return (
    <Tool key={callId}>
      <ToolHeader title="Get Issue" type={part.type} state={part.state} />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          {issue ? (
            <div className="rounded-md bg-muted/50 p-4 border border-border space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-mono font-semibold text-blue-600">
                      {issue.identifier}
                    </span>
                    {issue.state?.name && (
                      <span className="text-xs px-2 py-1 bg-gray-200 rounded-full">
                        {issue.state.name}
                      </span>
                    )}
                    {issue.priority !== undefined && (
                      <span className="text-xs px-2 py-1 bg-orange-100 text-orange-800 rounded-full">
                        P{issue.priority}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold mb-2">
                    {issue.title}
                  </h3>
                  {issue.description && (
                    <p className="text-sm text-muted-foreground mb-3 whitespace-pre-wrap">
                      {issue.description}
                    </p>
                  )}
                </div>
                {issue.url && (
                  <a
                    href={issue.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {issue.team?.name && (
                  <div>
                    <span className="text-muted-foreground">Team:</span>{" "}
                    <span className="font-medium">{issue.team.name}</span>
                  </div>
                )}
                {issue.assignee?.name && (
                  <div>
                    <span className="text-muted-foreground">Assignee:</span>{" "}
                    <span className="font-medium">{issue.assignee.name}</span>
                  </div>
                )}
                {issue.creator?.name && (
                  <div>
                    <span className="text-muted-foreground">Creator:</span>{" "}
                    <span className="font-medium">{issue.creator.name}</span>
                  </div>
                )}
                {issue.createdAt && (
                  <div>
                    <span className="text-muted-foreground">Created:</span>{" "}
                    <span className="font-medium">
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
              {issue.labels && issue.labels.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {issue.labels.map((label: any, idx: number) => (
                    <span
                      key={idx}
                      className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full"
                    >
                      <Tag className="w-3 h-3 inline mr-1" />
                      {label.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              Issue not found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

// Renderer for create_issue
function renderCreateIssue(data: any, part: any, callId: string) {
  const issue = data?.issue || data;
  const success = data?.success !== false && issue;

  return (
    <Tool key={callId}>
      <ToolHeader title="Create Issue" type={part.type} state={part.state} />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          {success ? (
            <div className="rounded-md bg-green-50 p-4 border border-green-200">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-green-900 mb-1">
                    Issue Created Successfully!
                  </h4>
                  <div className="text-sm text-green-800 space-y-2">
                    <div>
                      <span className="font-mono font-semibold">
                        {issue.identifier}
                      </span>
                      {" - "}
                      {issue.title}
                    </div>
                    {issue.url && (
                      <a
                        href={issue.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View in Linear
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              Failed to create issue
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

// Renderer for update_issue
function renderUpdateIssue(data: any, part: any, callId: string) {
  const issue = data?.issue || data;
  const success = data?.success !== false && issue;

  return (
    <Tool key={callId}>
      <ToolHeader title="Update Issue" type={part.type} state={part.state} />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          {success ? (
            <div className="rounded-md bg-blue-50 p-4 border border-blue-200">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-blue-900 mb-1">
                    Issue Updated Successfully!
                  </h4>
                  <div className="text-sm text-blue-800">
                    {issue.identifier && (
                      <span className="font-mono font-semibold">
                        {issue.identifier}
                      </span>
                    )}
                    {issue.title && <span> - {issue.title}</span>}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              Failed to update issue
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

// Renderer for list_comments and create_comment
function renderListComments(data: any, part: any, callId: string) {
  const comments = data?.comments || data?.nodes || [];

  return (
    <Tool key={callId}>
      <ToolHeader title="List Comments" type={part.type} state={part.state} />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              {comments.length} Comment{comments.length !== 1 ? "s" : ""}
            </h4>
          </div>
          {comments.length > 0 ? (
            <div className="space-y-2">
              {comments.map((comment: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border"
                >
                  <div className="flex items-start gap-2 mb-2">
                    {comment.user?.name && (
                      <span className="text-xs font-medium text-blue-600">
                        {comment.user.name}
                      </span>
                    )}
                    {comment.createdAt && (
                      <span className="text-xs text-muted-foreground">
                        • {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{comment.body}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No comments found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderCreateComment(data: any, part: any, callId: string) {
  const success = data?.success !== false && (data?.comment || data);

  return (
    <Tool key={callId}>
      <ToolHeader title="Create Comment" type={part.type} state={part.state} />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4">
          {success ? (
            <div className="rounded-md bg-green-50 p-3 border border-green-200">
              <div className="flex items-center gap-2 text-green-900">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Comment added successfully
                </span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              Failed to create comment
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

// Renderer for list_cycles
function renderListCycles(data: any, part: any, callId: string) {
  const cycles = data?.cycles || data?.nodes || [];

  return (
    <Tool key={callId}>
      <ToolHeader title="List Cycles" type={part.type} state={part.state} />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              {cycles.length} Cycle{cycles.length !== 1 ? "s" : ""}
            </h4>
          </div>
          {cycles.length > 0 ? (
            <div className="space-y-2">
              {cycles.map((cycle: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">
                      {cycle.name || `Cycle ${cycle.number}`}
                    </span>
                    {cycle.completedAt && (
                      <span className="text-xs px-2 py-0.5 bg-green-100 text-green-800 rounded-full">
                        Completed
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {cycle.startsAt &&
                      `Starts: ${new Date(cycle.startsAt).toLocaleDateString()}`}
                    {cycle.endsAt &&
                      ` • Ends: ${new Date(cycle.endsAt).toLocaleDateString()}`}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No cycles found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

// Continue with more renderers...
function renderDocuments(
  toolName: string,
  data: any,
  part: any,
  callId: string
) {
  const documents =
    data?.documents || data?.nodes || (data?.document ? [data.document] : []);

  return (
    <Tool key={callId}>
      <ToolHeader
        title={formatToolName(toolName)}
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              {documents.length} Document{documents.length !== 1 ? "s" : ""}
            </h4>
          </div>
          {documents.length > 0 ? (
            <div className="space-y-2">
              {documents.map((doc: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border"
                >
                  <div className="text-sm font-medium mb-1">{doc.title}</div>
                  {doc.content && (
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {doc.content}
                    </p>
                  )}
                  {doc.url && (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 mt-2"
                    >
                      View Document <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No documents found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderIssueStatuses(
  toolName: string,
  data: any,
  part: any,
  callId: string
) {
  const statuses =
    data?.statuses || data?.nodes || (data?.status ? [data.status] : []);

  return (
    <Tool key={callId}>
      <ToolHeader
        title={formatToolName(toolName)}
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          {statuses.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {statuses.map((status: any, idx: number) => (
                <div
                  key={idx}
                  className="px-3 py-2 bg-muted/50 border border-border rounded-md text-sm"
                >
                  {status.name}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No statuses found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderIssueLabels(
  toolName: string,
  data: any,
  part: any,
  callId: string
) {
  const labels =
    data?.labels || data?.nodes || (data?.label ? [data.label] : []);
  const isCreate = toolName === "create_issue_label";

  return (
    <Tool key={callId}>
      <ToolHeader
        title={formatToolName(toolName)}
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          {isCreate && labels.length > 0 ? (
            <div className="rounded-md bg-green-50 p-3 border border-green-200">
              <div className="flex items-center gap-2 text-green-900">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Label created: {labels[0].name}
                </span>
              </div>
            </div>
          ) : labels.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {labels.map((label: any, idx: number) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                >
                  <Tag className="w-3 h-3" />
                  {label.name}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No labels found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderProjects(
  toolName: string,
  data: any,
  part: any,
  callId: string
) {
  const projects =
    data?.projects || data?.nodes || (data?.project ? [data.project] : []);
  const isCreate = toolName === "create_project";
  const isUpdate = toolName === "update_project";

  return (
    <Tool key={callId}>
      <ToolHeader
        title={formatToolName(toolName)}
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          {(isCreate || isUpdate) && projects.length > 0 ? (
            <div className="rounded-md bg-green-50 p-3 border border-green-200">
              <div className="flex items-center gap-2 text-green-900">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Project {isCreate ? "created" : "updated"}: {projects[0].name}
                </span>
              </div>
            </div>
          ) : projects.length > 0 ? (
            <div className="space-y-2">
              {projects.map((project: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Folder className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium">{project.name}</span>
                    {project.state && (
                      <span className="text-xs px-2 py-0.5 bg-gray-200 rounded-full">
                        {project.state}
                      </span>
                    )}
                  </div>
                  {project.description && (
                    <p className="text-xs text-muted-foreground">
                      {project.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No projects found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderProjectLabels(data: any, part: any, callId: string) {
  const labels = data?.labels || data?.nodes || [];

  return (
    <Tool key={callId}>
      <ToolHeader
        title="List Project Labels"
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          {labels.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {labels.map((label: any, idx: number) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs"
                >
                  <Tag className="w-3 h-3" />
                  {label.name}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No project labels found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderTeams(toolName: string, data: any, part: any, callId: string) {
  const teams = data?.teams || data?.nodes || (data?.team ? [data.team] : []);

  return (
    <Tool key={callId}>
      <ToolHeader
        title={formatToolName(toolName)}
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              {teams.length} Team{teams.length !== 1 ? "s" : ""}
            </h4>
          </div>
          {teams.length > 0 ? (
            <div className="space-y-2">
              {teams.map((team: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono font-semibold text-purple-600">
                      {team.key}
                    </span>
                    <span className="text-sm font-medium">{team.name}</span>
                  </div>
                  {team.description && (
                    <p className="text-xs text-muted-foreground">
                      {team.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No teams found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderUsers(toolName: string, data: any, part: any, callId: string) {
  const users = data?.users || data?.nodes || (data?.user ? [data.user] : []);

  return (
    <Tool key={callId}>
      <ToolHeader
        title={formatToolName(toolName)}
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              {users.length} User{users.length !== 1 ? "s" : ""}
            </h4>
          </div>
          {users.length > 0 ? (
            <div className="space-y-2">
              {users.map((user: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border flex items-center gap-3"
                >
                  {user.avatarUrl && (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-8 h-8 rounded-full"
                    />
                  )}
                  <div>
                    <div className="text-sm font-medium">
                      {user.name || user.displayName}
                    </div>
                    {user.email && (
                      <div className="text-xs text-muted-foreground">
                        {user.email}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No users found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

function renderSearchDocumentation(data: any, part: any, callId: string) {
  const results = data?.results || data?.nodes || [];

  return (
    <Tool key={callId}>
      <ToolHeader
        title="Search Documentation"
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-muted-foreground" />
            <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
              {results.length} Result{results.length !== 1 ? "s" : ""}
            </h4>
          </div>
          {results.length > 0 ? (
            <div className="space-y-2">
              {results.map((result: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md bg-muted/50 p-3 border border-border"
                >
                  <div className="text-sm font-medium mb-1">{result.title}</div>
                  {result.content && (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {result.content}
                    </p>
                  )}
                  {result.url && (
                    <a
                      href={result.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 mt-2"
                    >
                      View <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-4">
              No documentation found
            </div>
          )}
        </div>
      </ToolContent>
    </Tool>
  );
}

// Generic fallback renderer for any other tools
function renderGenericTool(
  toolName: string,
  output: any,
  part: any,
  callId: string
) {
  return (
    <Tool key={callId}>
      <ToolHeader
        title={formatToolName(toolName)}
        type={part.type}
        state={part.state}
      />
      <ToolContent>
        <ToolInput input={part.input} />
        <ToolOutput output={output} />
      </ToolContent>
    </Tool>
  );
}

const ChatBotDemo = () => {
  const [input, setInput] = useState("");
  const [isLinearConnected, setIsLinearConnected] = useState<boolean | null>(
    null
  );
  const { messages, sendMessage, status, regenerate } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  useEffect(() => {
    checkConnection();
  }, []);

  useEffect(() => {
    console.log(messages);
  }, [messages]);

  const checkConnection = async () => {
    const result = await checkLinearConnection();
    setIsLinearConnected(result.connected);
  };

  const handleSubmit = (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);

    if (!hasText) {
      return;
    }
    console.log(message.text);
    sendMessage({
      text: message.text || "",
    });
    setInput("");
  };

  return (
    <div className="max-w-4xl mx-auto p-6 relative size-full h-screen">
      <div className="flex flex-col h-full">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            Linear AI Assistant
          </h1>
          <div className="flex items-center gap-2">
            <Link href="/connections">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Connections
              </Button>
            </Link>
            <form action="/api/auth/signout" method="POST">
              <Button variant="ghost" size="sm" type="submit">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
        {isLinearConnected === false && (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900 text-sm">
                Linear Not Connected
              </h3>
              <p className="text-sm text-yellow-800 mt-1">
                Connect your Linear workspace to enable AI-powered issue
                management.
              </p>
            </div>
            <Link href="/connections">
              <Button
                size="sm"
                variant="outline"
                className="flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Connect
              </Button>
            </Link>
          </div>
        )}
        <Conversation className="h-full">
          <ConversationContent>
            {messages.map((message) => (
              <div key={message.id}>
                {message.role === "assistant" &&
                  message.parts.filter((part) => part.type === "source-url")
                    .length > 0 && (
                    <Sources>
                      <SourcesTrigger
                        count={
                          message.parts.filter(
                            (part) => part.type === "source-url"
                          ).length
                        }
                      />
                      {message.parts
                        .filter((part) => part.type === "source-url")
                        .map((part, i) => (
                          <SourcesContent key={`${message.id}-${i}`}>
                            <Source
                              key={`${message.id}-${i}`}
                              href={part.url}
                              title={part.url}
                            />
                          </SourcesContent>
                        ))}
                    </Sources>
                  )}
                {message.parts.map((part, i) => {
                  switch (part.type) {
                    case "text":
                      return (
                        <Fragment key={`${message.id}-${i}`}>
                          <Message from={message.role}>
                            <MessageContent>
                              <Response>{part.text}</Response>
                            </MessageContent>
                          </Message>
                          {message.role === "assistant" &&
                            i === messages.length - 1 && (
                              <Actions className="mt-2">
                                <Action
                                  onClick={() => regenerate()}
                                  label="Retry"
                                >
                                  <RefreshCcwIcon className="size-3" />
                                </Action>
                                <Action
                                  onClick={() =>
                                    navigator.clipboard.writeText(part.text)
                                  }
                                  label="Copy"
                                >
                                  <CopyIcon className="size-3" />
                                </Action>
                              </Actions>
                            )}
                        </Fragment>
                      );
                    case "reasoning":
                      return (
                        <Reasoning
                          key={`${message.id}-${i}`}
                          className="w-full"
                          isStreaming={
                            status === "streaming" &&
                            i === message.parts.length - 1 &&
                            message.id === messages.at(-1)?.id
                          }
                        >
                          <ReasoningTrigger />
                          <ReasoningContent>{part.text}</ReasoningContent>
                        </Reasoning>
                      );
                    // Specialized rendering for weather tool
                    case "tool-weather": {
                      const callId = part.toolCallId;
                      switch (part.state) {
                        case "input-streaming":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Weather"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <div className="p-4 text-sm text-muted-foreground">
                                  Preparing weather request...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        case "input-available": {
                          const input = part.input as { location: string };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Weather"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 text-sm text-muted-foreground">
                                  Getting weather for {input.location}...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-available": {
                          const output = part.output as {
                            location: string;
                            temperature: number;
                          };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Weather"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 space-y-2">
                                  <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
                                    Result
                                  </h4>
                                  <div className="rounded-md bg-muted/50 p-4">
                                    <div className="text-sm">
                                      <div className="font-medium">
                                        📍 {output.location}
                                      </div>
                                      <div className="text-2xl font-bold mt-2">
                                        🌡️ {output.temperature}°F
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-error":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Weather"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <ToolOutput
                                  output={part.output}
                                  errorText={part.errorText}
                                />
                              </ToolContent>
                            </Tool>
                          );
                      }
                      break;
                    }
                    // Linear: Search Issues
                    case "tool-searchLinearIssues": {
                      const callId = part.toolCallId;
                      switch (part.state) {
                        case "input-streaming":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Search Linear Issues"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <div className="p-4 text-sm text-muted-foreground">
                                  Preparing search...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        case "input-available": {
                          const input = part.input as {
                            query: string;
                            limit?: number;
                          };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Search Linear Issues"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 text-sm text-muted-foreground">
                                  Searching for &quot;{input.query}&quot;...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-available": {
                          const output = part.output as {
                            success?: boolean;
                            count?: number;
                            issues?: Array<{
                              identifier: string;
                              title: string;
                              state?: string;
                              assignee?: string;
                              team?: string;
                              url: string;
                              priority?: number;
                            }>;
                            error?: string;
                          };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Search Linear Issues"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 space-y-3">
                                  {output.error ? (
                                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                                      {output.error}
                                    </div>
                                  ) : (
                                    <>
                                      <div className="flex items-center justify-between">
                                        <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
                                          Found {output.count || 0} issue
                                          {output.count !== 1 ? "s" : ""}
                                        </h4>
                                      </div>
                                      {output.issues &&
                                      output.issues.length > 0 ? (
                                        <div className="space-y-2">
                                          {output.issues.map((issue, idx) => (
                                            <div
                                              key={idx}
                                              className="rounded-md bg-muted/50 p-3 border border-border hover:bg-muted/70 transition-colors"
                                            >
                                              <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1 min-w-0">
                                                  <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs font-mono font-semibold text-blue-600">
                                                      {issue.identifier}
                                                    </span>
                                                    {issue.state && (
                                                      <span className="text-xs px-2 py-0.5 bg-gray-200 rounded-full">
                                                        {issue.state}
                                                      </span>
                                                    )}
                                                  </div>
                                                  <div className="text-sm font-medium mb-1">
                                                    {issue.title}
                                                  </div>
                                                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                    {issue.team && (
                                                      <span>
                                                        Team: {issue.team}
                                                      </span>
                                                    )}
                                                    {issue.assignee && (
                                                      <span>
                                                        • {issue.assignee}
                                                      </span>
                                                    )}
                                                  </div>
                                                </div>
                                                <a
                                                  href={issue.url}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="text-blue-600 hover:text-blue-800"
                                                >
                                                  <ExternalLink className="w-4 h-4" />
                                                </a>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <div className="text-sm text-muted-foreground text-center py-4">
                                          No issues found
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-error":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Search Linear Issues"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <ToolOutput
                                  output={part.output}
                                  errorText={part.errorText}
                                />
                              </ToolContent>
                            </Tool>
                          );
                      }
                      break;
                    }
                    // Linear: Get Issue Details
                    case "tool-getLinearIssue": {
                      const callId = part.toolCallId;
                      switch (part.state) {
                        case "input-streaming":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Get Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <div className="p-4 text-sm text-muted-foreground">
                                  Loading issue...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        case "input-available": {
                          const input = part.input as { issueId: string };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Get Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 text-sm text-muted-foreground">
                                  Fetching issue {input.issueId}...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-available": {
                          const output = part.output as {
                            success?: boolean;
                            issue?: {
                              identifier: string;
                              title: string;
                              description?: string;
                              state?: string;
                              assignee?: string;
                              team?: string;
                              creator?: string;
                              priority?: number;
                              url: string;
                              labels?: string[];
                              commentCount?: number;
                              createdAt?: string;
                            };
                            error?: string;
                          };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Get Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 space-y-3">
                                  {output.error ? (
                                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                                      {output.error}
                                    </div>
                                  ) : output.issue ? (
                                    <div className="rounded-md bg-muted/50 p-4 border border-border space-y-3">
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2 mb-2">
                                            <span className="text-sm font-mono font-semibold text-blue-600">
                                              {output.issue.identifier}
                                            </span>
                                            {output.issue.state && (
                                              <span className="text-xs px-2 py-1 bg-gray-200 rounded-full">
                                                {output.issue.state}
                                              </span>
                                            )}
                                          </div>
                                          <h3 className="text-base font-semibold mb-2">
                                            {output.issue.title}
                                          </h3>
                                          {output.issue.description && (
                                            <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                                              {output.issue.description}
                                            </p>
                                          )}
                                        </div>
                                        <a
                                          href={output.issue.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:text-blue-800"
                                        >
                                          <ExternalLink className="w-5 h-5" />
                                        </a>
                                      </div>
                                      <div className="grid grid-cols-2 gap-2 text-sm">
                                        {output.issue.team && (
                                          <div>
                                            <span className="text-muted-foreground">
                                              Team:
                                            </span>{" "}
                                            <span className="font-medium">
                                              {output.issue.team}
                                            </span>
                                          </div>
                                        )}
                                        {output.issue.assignee && (
                                          <div>
                                            <span className="text-muted-foreground">
                                              Assignee:
                                            </span>{" "}
                                            <span className="font-medium">
                                              {output.issue.assignee}
                                            </span>
                                          </div>
                                        )}
                                        {output.issue.creator && (
                                          <div>
                                            <span className="text-muted-foreground">
                                              Creator:
                                            </span>{" "}
                                            <span className="font-medium">
                                              {output.issue.creator}
                                            </span>
                                          </div>
                                        )}
                                        {output.issue.commentCount !==
                                          undefined && (
                                          <div>
                                            <span className="text-muted-foreground">
                                              Comments:
                                            </span>{" "}
                                            <span className="font-medium">
                                              {output.issue.commentCount}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                      {output.issue.labels &&
                                        output.issue.labels.length > 0 && (
                                          <div className="flex flex-wrap gap-1">
                                            {output.issue.labels.map(
                                              (label, idx) => (
                                                <span
                                                  key={idx}
                                                  className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full"
                                                >
                                                  {label}
                                                </span>
                                              )
                                            )}
                                          </div>
                                        )}
                                    </div>
                                  ) : null}
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-error":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Get Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <ToolOutput
                                  output={part.output}
                                  errorText={part.errorText}
                                />
                              </ToolContent>
                            </Tool>
                          );
                      }
                      break;
                    }
                    // Linear: Create Issue
                    case "tool-createLinearIssue": {
                      const callId = part.toolCallId;
                      switch (part.state) {
                        case "input-streaming":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Create Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <div className="p-4 text-sm text-muted-foreground">
                                  Preparing to create issue...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        case "input-available":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Create Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 text-sm text-muted-foreground">
                                  Creating issue...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        case "output-available": {
                          const output = part.output as {
                            success?: boolean;
                            message?: string;
                            issue?: {
                              identifier: string;
                              title: string;
                              url: string;
                            };
                            error?: string;
                          };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Create Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <div className="p-4 space-y-3">
                                  {output.error ? (
                                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                                      {output.error}
                                    </div>
                                  ) : output.success && output.issue ? (
                                    <div className="rounded-md bg-green-50 p-4 border border-green-200">
                                      <div className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                                        <div className="flex-1">
                                          <h4 className="font-medium text-green-900 mb-1">
                                            Issue Created Successfully!
                                          </h4>
                                          <div className="text-sm text-green-800 space-y-2">
                                            <div>
                                              <span className="font-mono font-semibold">
                                                {output.issue.identifier}
                                              </span>
                                              {" - "}
                                              {output.issue.title}
                                            </div>
                                            <a
                                              href={output.issue.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium"
                                            >
                                              View in Linear
                                              <ExternalLink className="w-3 h-3" />
                                            </a>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-error":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="Create Linear Issue"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolInput input={part.input} />
                                <ToolOutput
                                  output={part.output}
                                  errorText={part.errorText}
                                />
                              </ToolContent>
                            </Tool>
                          );
                      }
                      break;
                    }
                    // Linear: List Teams
                    case "tool-listLinearTeams": {
                      const callId = part.toolCallId;
                      switch (part.state) {
                        case "input-streaming":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="List Linear Teams"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <div className="p-4 text-sm text-muted-foreground">
                                  Loading teams...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        case "input-available":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="List Linear Teams"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <div className="p-4 text-sm text-muted-foreground">
                                  Fetching teams...
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        case "output-available": {
                          const output = part.output as {
                            success?: boolean;
                            count?: number;
                            teams?: Array<{
                              id: string;
                              name: string;
                              key: string;
                              description?: string;
                            }>;
                            error?: string;
                          };
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="List Linear Teams"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <div className="p-4 space-y-3">
                                  {output.error ? (
                                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                                      {output.error}
                                    </div>
                                  ) : (
                                    <>
                                      <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4 text-muted-foreground" />
                                        <h4 className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
                                          {output.count || 0} Team
                                          {output.count !== 1 ? "s" : ""}
                                        </h4>
                                      </div>
                                      {output.teams &&
                                      output.teams.length > 0 ? (
                                        <div className="space-y-2">
                                          {output.teams.map((team, idx) => (
                                            <div
                                              key={idx}
                                              className="rounded-md bg-muted/50 p-3 border border-border"
                                            >
                                              <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-mono font-semibold text-purple-600">
                                                  {team.key}
                                                </span>
                                                <span className="text-sm font-medium">
                                                  {team.name}
                                                </span>
                                              </div>
                                              {team.description && (
                                                <p className="text-xs text-muted-foreground">
                                                  {team.description}
                                                </p>
                                              )}
                                              <p className="text-xs text-muted-foreground mt-1 font-mono">
                                                ID: {team.id}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <div className="text-sm text-muted-foreground text-center py-4">
                                          No teams found
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              </ToolContent>
                            </Tool>
                          );
                        }
                        case "output-error":
                          return (
                            <Tool key={callId}>
                              <ToolHeader
                                title="List Linear Teams"
                                type={part.type}
                                state={part.state}
                              />
                              <ToolContent>
                                <ToolOutput
                                  output={part.output}
                                  errorText={part.errorText}
                                />
                              </ToolContent>
                            </Tool>
                          );
                      }
                      break;
                    }
                    case "tool-result":
                      // Tool results are typically shown within the tool-call
                      // but we can render them separately if needed
                      return null;

                    // Handle all MCP tool types generically with custom rendering
                    default: {
                      // Check if this is an MCP tool (starts with "tool-")
                      if (part.type.startsWith("tool-")) {
                        const toolName = part.type.replace("tool-", "");
                        const callId = part.toolCallId;

                        // Render based on state
                        switch (part.state) {
                          case "input-streaming":
                            return (
                              <Tool key={callId}>
                                <ToolHeader
                                  title={formatToolName(toolName)}
                                  type={part.type}
                                  state={part.state}
                                />
                                <ToolContent>
                                  <div className="p-4 text-sm text-muted-foreground">
                                    Preparing request...
                                  </div>
                                </ToolContent>
                              </Tool>
                            );

                          case "input-available":
                            return (
                              <Tool key={callId}>
                                <ToolHeader
                                  title={formatToolName(toolName)}
                                  type={part.type}
                                  state={part.state}
                                />
                                <ToolContent>
                                  <ToolInput input={part.input} />
                                  <div className="p-4 text-sm text-muted-foreground">
                                    Executing {toolName}...
                                  </div>
                                </ToolContent>
                              </Tool>
                            );

                          case "output-available":
                            return renderMCPToolOutput(toolName, part, callId);

                          case "output-error":
                            return (
                              <Tool key={callId}>
                                <ToolHeader
                                  title={formatToolName(toolName)}
                                  type={part.type}
                                  state={part.state}
                                />
                                <ToolContent>
                                  <ToolInput input={part.input} />
                                  <ToolOutput
                                    output={part.output}
                                    errorText={part.errorText}
                                  />
                                </ToolContent>
                              </Tool>
                            );
                        }
                      }
                      return null;
                    }
                  }
                })}
              </div>
            ))}
            {status === "submitted" && <Loader />}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <PromptInput
          onSubmit={handleSubmit}
          className="mt-4"
          globalDrop
          multiple
        >
          <PromptInputBody>
            <PromptInputAttachments>
              {(attachment) => <PromptInputAttachment data={attachment} />}
            </PromptInputAttachments>
            <PromptInputTextarea
              onChange={(e) => setInput(e.target.value)}
              value={input}
            />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger />
                <PromptInputActionMenuContent>
                  <PromptInputActionAddAttachments />
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
            </PromptInputTools>
            <PromptInputSubmit disabled={!input && !status} status={status} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
};

export default ChatBotDemo;
