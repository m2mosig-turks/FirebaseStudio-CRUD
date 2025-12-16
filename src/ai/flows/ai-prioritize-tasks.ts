'use server';

/**
 * @fileOverview AI-powered task prioritization flow.
 *
 * This file defines a Genkit flow that uses AI to suggest a priority score for each task,
 * allowing users to quickly focus on the most urgent issues. The flow takes into account
 * labels, deadlines, dependencies, and content to estimate an urgency score.
 *
 * - prioritizeTasks - A function that handles the task prioritization process.
 * - PrioritizeTasksInput - The input type for the prioritizeTasks function.
 * - PrioritizeTasksOutput - The return type for the prioritizeTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema
const PrioritizeTasksInputSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string().describe('Unique identifier for the task.'),
      title: z.string().describe('Title of the task.'),
      description: z.string().describe('Detailed description of the task.'),
      labels: z.array(z.string()).describe('Labels associated with the task.'),
      deadline: z.string().optional().describe('Deadline for the task (ISO format).'),
      dependencies: z.array(z.string()).describe('List of task IDs that this task depends on.'),
    })
  ).describe('List of tasks to prioritize.'),
});
export type PrioritizeTasksInput = z.infer<typeof PrioritizeTasksInputSchema>;

// Define the output schema
const PrioritizeTasksOutputSchema = z.array(
  z.object({
    taskId: z.string().describe('The ID of the task.'),
    priorityScore: z.number().describe('AI suggested priority score for the task (0-100).'),
    reason: z.string().describe('Explanation for the assigned priority score.'),
  })
);
export type PrioritizeTasksOutput = z.infer<typeof PrioritizeTasksOutputSchema>;

// Define the tool (can incorporate or ignore dependency info)
const estimateTaskUrgency = ai.defineTool(
  {
    name: 'estimateTaskUrgency',
    description: 'Estimates the urgency score of a given task based on its title, description, labels, and deadline. The tool can incorporate, or ignore, the dependency information to provide an estimated urgency score for each task.',
    inputSchema: z.object({
      taskId: z.string().describe('The ID of the task to estimate urgency for.'),
      title: z.string().describe('Title of the task.'),
      description: z.string().describe('Detailed description of the task.'),
      labels: z.array(z.string()).describe('Labels associated with the task.'),
      deadline: z.string().optional().describe('Deadline for the task (ISO format).'),
      dependencies: z.array(z.string()).describe('List of task IDs that this task depends on.'),
    }),
    outputSchema: z.object({
      priorityScore: z.number().describe('The estimated urgency score (0-100).'),
      reason: z.string().describe('The reason for the assigned urgency score.'),
    }),
  },
  async input => {
    // Placeholder implementation for the tool
    //In a real implementation, this would use an external API or internal logic to determine the urgency score
    return {
      priorityScore: Math.floor(Math.random() * 101),
      reason: `Simulated urgency estimation for task ${input.taskId}.`,
    };
  }
);

// Define the prompt
const prioritizeTasksPrompt = ai.definePrompt({
  name: 'prioritizeTasksPrompt',
  tools: [estimateTaskUrgency],
  input: {schema: PrioritizeTasksInputSchema},
  output: {schema: PrioritizeTasksOutputSchema},
  prompt: `You are an AI task prioritization expert. Your role is to analyze a list of tasks and assign a priority score (0-100) to each task based on its characteristics.

Given the following tasks:

{{#each tasks}}
Task ID: {{this.id}}
Title: {{this.title}}
Description: {{this.description}}
Labels: {{this.labels}}
Deadline: {{this.deadline}}
Dependencies: {{this.dependencies}}
---
{{/each}}

For each task, use the 'estimateTaskUrgency' tool to get an urgency score. Return the task ID, the urgency score, and the reason for the score in the format:

[{
  "taskId": "task1",
  "priorityScore": 75,
  "reason": "The task is high priority because ..."
},
{
  "taskId": "task2",
  "priorityScore": 25,
  "reason": "The task is low priority because ..."
}]
`,
});

// Define the flow
const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: PrioritizeTasksInputSchema,
    outputSchema: PrioritizeTasksOutputSchema,
  },
  async input => {
    const {output} = await prioritizeTasksPrompt(input);
    return output!;
  }
);

/**
 * Prioritizes a list of tasks using AI to suggest a priority score for each task.
 * @param input - The input containing the list of tasks to prioritize.
 * @returns A promise that resolves to an array of tasks with their AI suggested priority scores and reasons.
 */
export async function prioritizeTasks(input: PrioritizeTasksInput): Promise<PrioritizeTasksOutput> {
  return prioritizeTasksFlow(input);
}

export type {PrioritizeTasksInputSchema, PrioritizeTasksOutputSchema};
