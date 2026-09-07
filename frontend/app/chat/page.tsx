"use client";

import { ChatArea } from "@/components/ui/ChatArea";
import { DashboardShell } from "@/components/layout/dashboard-shell";

const Chat = () => {
  return (
    <DashboardShell className="h-full overflow-hidden">
      <main className="h-full bg-background">
        <ChatArea />
      </main>
    </DashboardShell>
  );
};

export default Chat;
