import type { AppData } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const users = [
  { id: "user-1", name: "Alex Johnson", avatarUrl: PlaceHolderImages.find(img => img.id === 'user1')?.imageUrl ?? '' },
  { id: "user-2", name: "Maria Garcia", avatarUrl: PlaceHolderImages.find(img => img.id === 'user2')?.imageUrl ?? '' },
  { id: "user-3", name: "Chen Wei", avatarUrl: PlaceHolderImages.find(img => img.id === 'user3')?.imageUrl ?? '' },
  { id: "user-4", name: "Fatima Al-Fassi", avatarUrl: PlaceHolderImages.find(img => img.id === 'user4')?.imageUrl ?? '' },
];

export const appData: AppData = {
  users: users,
  labels: [
    { id: "label-1", name: "bug", color: "bg-red-500" },
    { id: "label-2", name: "feature", color: "bg-blue-500" },
    { id: "label-3", name: "enhancement", color: "bg-green-500" },
    { id: "label-4", name: "documentation", color: "bg-yellow-500" },
    { id: "label-5", name: "ui", color: "bg-purple-500" },
  ],
  milestones: [
    {
      id: "milestone-1",
      title: "Q3 Product Launch",
      description: "Finalize all features and marketing materials for the big Q3 launch.",
      dueDate: "2024-09-30",
      authorId: "user-1",
    },
    {
      id: "milestone-2",
      title: "Q4 Planning",
      description: "Prepare roadmap and allocate resources for the final quarter of the year.",
      dueDate: "2024-10-15",
      authorId: "user-2",
    },
  ],
  issues: [
    {
      id: "issue-1",
      title: "Implement user authentication",
      description: "Set up secure login and registration using OAuth 2.0.",
      status: "in-progress",
      labels: ["feature", "ui"],
      milestoneId: "milestone-1",
      authorId: "user-2",
      assigneeId: "user-1",
      deadline: "2024-08-15",
      dependencies: []
    },
    {
      id: "issue-2",
      title: "Fix responsive layout on mobile",
      description: "The main dashboard breaks on screen widths smaller than 480px.",
      status: "todo",
      labels: ["bug", "ui"],
      milestoneId: "milestone-1",
      authorId: "user-3",
      assigneeId: "user-4",
      deadline: "2024-08-10",
      dependencies: []
    },
    {
      id: "issue-3",
      title: "Update API documentation for v2",
      description: "Add new endpoints and update examples in the developer portal.",
      status: "done",
      labels: ["documentation"],
      milestoneId: "milestone-1",
      authorId: "user-1",
      assigneeId: "user-3",
      deadline: "2024-07-30",
      dependencies: []
    },
    {
      id: "issue-4",
      title: "Add sub-task support",
      description: "Enable creating and viewing nested tasks.",
      status: "todo",
      labels: ["feature"],
      milestoneId: "milestone-1",
      authorId: "user-2",
      assigneeId: "user-1",
      deadline: "2024-08-25",
      dependencies: ["issue-1"]
    },
    {
      id: "issue-5",
      title: "Refine button styles",
      description: "The primary button style needs more contrast.",
      status: "todo",
      labels: ["ui"],
      milestoneId: "milestone-1",
      authorId: "user-3",
      parentId: "issue-2",
      deadline: "2024-08-12",
      dependencies: []
    },
    {
      id: "issue-6",
      title: "Draft Q4 budget proposal",
      description: "Outline projected costs for new hires and infrastructure.",
      status: "todo",
      labels: [],
      milestoneId: "milestone-2",
      authorId: "user-2",
      assigneeId: "user-2",
      deadline: "2024-09-20",
      dependencies: []
    },
  ],
  currentUser: users[0],
};
