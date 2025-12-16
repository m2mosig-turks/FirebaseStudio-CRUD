"use server";

import { prioritizeTasks, type PrioritizeTasksInput } from "@/ai/flows/ai-prioritize-tasks";
import type { Issue } from "./types";

export async function prioritizeIssuesAction(issues: Issue[]) {
  try {
    const input: PrioritizeTasksInput = {
      tasks: issues.map(issue => ({
        id: issue.id,
        title: issue.title,
        description: issue.description,
        labels: issue.labels,
        deadline: issue.deadline,
        dependencies: issue.dependencies ?? [],
      })),
    };

    const result = await prioritizeTasks(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error prioritizing tasks:", error);
    return { success: false, error: "Failed to prioritize tasks." };
  }
}
