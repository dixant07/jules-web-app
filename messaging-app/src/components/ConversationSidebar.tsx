import React from 'react';
import { Conversation, currentUser } from '@/data';

type ConversationSidebarProps = {
  conversations: Conversation[];
  selectedConversation: Conversation;
  onSelectConversation: (conversation: Conversation) => void;
};

const ConversationSidebar = ({ conversations, selectedConversation, onSelectConversation }: ConversationSidebarProps) => {
  return (
    <div className="w-1/4 bg-gray-200 p-4 border-r border-gray-300">
      <h1 className="text-xl font-bold mb-4">Conversations</h1>
      <ul>
        {conversations.map((convo) => (
          <li
            key={convo.id}
            className={`p-2 hover:bg-gray-300 cursor-pointer rounded ${selectedConversation.id === convo.id ? 'bg-gray-300' : ''}`}
            onClick={() => onSelectConversation(convo)}
          >
            {convo.participants.find(p => p.id !== currentUser.id)?.name}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ConversationSidebar;
