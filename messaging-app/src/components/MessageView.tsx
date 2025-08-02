import React from 'react';
import Message from './Message';
import { Conversation, currentUser } from '@/data';

type MessageViewProps = {
  conversation: Conversation;
};

const MessageView = ({ conversation }: MessageViewProps) => {
  return (
    <div className="flex-1 p-4 bg-gray-100 overflow-y-auto flex flex-col gap-2">
      {conversation.messages.map((msg) => (
        <Message
          key={msg.id}
          text={msg.text}
          isSender={msg.sender.id === currentUser.id}
        />
      ))}
    </div>
  );
};

export default MessageView;
