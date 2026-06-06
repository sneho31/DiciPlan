import { useState, useEffect } from "react";

export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  date: "Today" | "Yesterday" | "Older";
  category: "academic" | "teams" | "system";
  read: boolean;
  link?: string;
}

const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "CSE301 Web Engineering",
    description: "Project Proposal submission deadline is in 3 hours. Submit before 11:59 PM.",
    time: "2h ago",
    date: "Today",
    category: "academic",
    read: false,
    link: "/courses"
  },
  {
    id: "2",
    title: "Mentioned in Team Alpha",
    description: "Sarah: 'Hey, I uploaded the project draft. Let's review the mockups at 5 PM.'",
    time: "4h ago",
    date: "Today",
    category: "teams",
    read: false,
    link: "/teams"
  },
  {
    id: "3",
    title: "SWE402 Software Architecture",
    description: "Assignment 1 grades are published. Class average is 82%. Your grade: A-.",
    time: "6h ago",
    date: "Today",
    category: "academic",
    read: false,
    link: "/courses"
  },
  {
    id: "4",
    title: "Academic Strategy Agent",
    description: "Your weekly productivity and energy report is ready. Click to see study suggestions.",
    time: "1d ago",
    date: "Yesterday",
    category: "system",
    read: true,
    link: "/app"
  },
  {
    id: "5",
    title: "Team SyncUp: CSE311 Group",
    description: "Meeting scheduled for Friday at 3:00 PM: 'Final presentation prep'.",
    time: "1d ago",
    date: "Yesterday",
    category: "teams",
    read: true,
    link: "/teams"
  },
  {
    id: "6",
    title: "CSE311 Database Systems",
    description: "Quiz 2 announcement: The quiz will cover Chapters 4 & 5. Date: June 8.",
    time: "2d ago",
    date: "Older",
    category: "academic",
    read: true,
    link: "/courses"
  },
  {
    id: "7",
    title: "System Update",
    description: "Academic Compass updated to v1.2. Enjoy improved calendar integration and widgets.",
    time: "4d ago",
    date: "Older",
    category: "system",
    read: true
  }
];

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    if (typeof window === "undefined") return DEFAULT_NOTIFICATIONS;
    try {
      const stored = localStorage.getItem("academic_compass_notifications");
      return stored ? JSON.parse(stored) : DEFAULT_NOTIFICATIONS;
    } catch (e) {
      console.error("Failed to parse notifications from localStorage", e);
      return DEFAULT_NOTIFICATIONS;
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("academic_compass_notifications", JSON.stringify(notifications));
      } catch (e) {
        console.error("Failed to save notifications to localStorage", e);
      }
    }
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const toggleReadStatus = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const resetNotifications = () => {
    setNotifications(DEFAULT_NOTIFICATIONS);
  };

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    toggleReadStatus,
    clearAll,
    resetNotifications,
  };
}
