import React from 'react';

const MessageInput = () => {
  return (
    <div className="p-4 bg-gray-200 border-t border-gray-300">
      <input
        type="text"
        placeholder="Type a message"
        className="w-full p-2 border rounded"
      />
    </div>
  );
};

export default MessageInput;
