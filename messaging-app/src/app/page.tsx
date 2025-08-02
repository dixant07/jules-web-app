'use client'; // This will be a client component to manage state

import React, { useState } from 'react';
import ConversationSidebar from '@/components/ConversationSidebar';
import MessageView from '@/components/MessageView';
import MessageInput from '@/components/MessageInput';
import { mockConversations } from '@/data';
import type { Conversation } from '@/data';

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation>(conversations[0]);

  return (
    <div className="flex h-screen">
      <ConversationSidebar
        conversations={conversations}
        selectedConversation={selectedConversation}
        onSelectConversation={setSelectedConversation}
      />
      <div className="w-3/4 flex flex-col">
        <MessageView conversation={selectedConversation} />
        <MessageInput />
      </div>
    </div>
  );
}
